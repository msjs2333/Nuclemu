"""Portable SQLite experiments and explicit, independently named saved products.

The capture boundary reads round metadata and manually cached snapshots only.
Neither saving a package nor opening one samples a model or settles a gate.
"""

from contextlib import closing
from collections.abc import Mapping
from copy import deepcopy
from dataclasses import dataclass, replace
from decimal import Decimal
import csv
from io import BytesIO, StringIO
from hashlib import sha256
from itertools import chain
import json
from math import isclose, isfinite
from pathlib import Path
import sqlite3
from tempfile import NamedTemporaryFile
from threading import Lock
from types import MappingProxyType
from typing import TYPE_CHECKING
from uuid import UUID, uuid4, uuid5
from zipfile import BadZipFile, ZIP_DEFLATED, ZipFile

from .acquisition import _window_deadline
from .axes import Axis
from .catalog import describe
from .core import SignalBinding, _validate_random_stream, _validate_round_random_streams
from .download_names import calibration_label, download_prefix, measurement_label
from .responses import is_response_id
from .results import (MEASUREMENT_FORMAT, PHYSICAL_COLUMNS, Calibration, _check_snapshot_product_binding,
                      configuration_document, physical_row, round_document, snapshot_product)

if TYPE_CHECKING:
    from .acquisition import Snapshot


FORMAT = "nuclemu.experiment/2"
ITEM_FORMAT = "nuclemu.item/2"
PACKAGE_FORMAT = "nuclemu.package/2"
PACKAGE_VERSION = 2
_csv_field_limit_lock = Lock()


def _json(value):
    return json.dumps(value, ensure_ascii=False, allow_nan=False, separators=(",", ":"))


def _copy(value):
    return json.loads(_json(value))


def _native_item(item, container):
    return item["source"]["package"] == container and item["source"]["item"] == item["id"]


def _response_context(definition, device):
    signal_input = next(d["input"] for d in definition["devices"] if d["id"] == device)
    output = next(o for o in definition["outputs"] if o["id"] == signal_input)
    return dict(input=signal_input, response=output["response"])


def capture_session(session, previous=None, *, definition=None, device=None, analysis=None, additional_snapshots=()):
    """Refresh metadata and include explicit snapshots; preserve prior item identities.

    Pass the previous document again after further sampling or reopening. Import
    and calibration items stay in that document. Analysis references are item
    UUIDs, never live product indices.
    """
    return validate_document(_capture_session(session, previous, definition=definition, device=device,
                                              analysis=analysis, additional_snapshots=additional_snapshots))


def _capture_session(session, previous, *, definition, device, additional_snapshots, analysis=None):
    """Assemble a draft; validate once after resolving any Web analysis references."""
    current = describe(session.experiment)
    if previous is not None:
        _check_experiment_format(previous)
        _validate_random_stream(previous.get("seed"), previous.get("random_stream"))
        _check_session_binding(previous["definition"], current)
        doc = dict(previous, items=list(previous["items"]))
    else:
        doc = dict(format=FORMAT, id=str(uuid4()), items=[], analysis={})
    saved_definition = _copy(definition if definition is not None else current)
    if definition is not None:
        _check_session_binding(saved_definition, current)
    # Action targets come from the registered apparatus when the file is opened.
    saved_definition.pop("bindings", None)
    doc.update(definition=saved_definition,
               seed=session.seed, random_stream=session.random_stream, configuration=configuration_document(session),
               rounds=[round_document(r) for r in session.rounds],
               device=device or doc.get("device", session.experiment.devices[0].id),
               instruments={})
    for d in session.experiment.devices:
        state = session.instrument(d.id)
        doc["instruments"][d.id] = {key: getattr(state, key) for key in (
            "running", "acquisition", "exposure_s", "remaining_s", "cycle", "count_limit",
            "duration_s", "window_s", "next_window_s", "stop_reason", "clearing")}
    if analysis is not None:
        doc["analysis"] = _copy(analysis)
    known = {item["id"] for item in doc["items"]}
    for snapshot, additional in chain(((s, False) for s in session.snapshots),
                                      ((s, True) for s in additional_snapshots)):
        identity = native_snapshot_id(doc, snapshot)
        if identity in known:
            if additional:
                _check_snapshot_product_binding(session.experiment, snapshot)
            continue
        product = snapshot_product(session.experiment, snapshot, session.seed)
        context = dict(input=snapshot.segments[0].signal.input, response=snapshot.response)
        doc["items"].append(dict(id=identity, kind="measurement",
            title=default_record_name(doc["definition"]),
            source=dict(package=doc["id"], item=identity), response_context=context,
            document=product))
        known.add(identity)
    return doc


def cache_calibration(doc, calibration, *, title=None):
    """Explicitly append one saved calibration; return its stable item UUID."""
    validate_document(doc)
    devices = {d["id"]: d for d in doc["definition"]["devices"]}
    d = devices.get(calibration.device)
    _check_calibration_device(calibration, doc["definition"]["id"], d)
    identity = str(uuid4())
    item = dict(id=identity, kind="calibration", title=validate_record_name(title) if title is not None else default_record_name(doc["definition"]),
                source=dict(package=doc["id"], item=identity), document=calibration.document())
    doc["items"].append(item)
    return identity


def _item(doc, identity):
    found = next((i for i in doc["items"] if i["id"] == identity), None)
    if found is None:
        raise ValueError(f"Unknown saved item: {identity}")
    return found


def rename_record(doc, identity, title):
    """Rename by stable item identity; equal names never redirect references."""
    _check_experiment_format(doc)
    title = validate_record_name(title)
    for item in _record_items(doc, identity):
        item["title"] = title
    return identity


def default_record_name(definition):
    return download_prefix(definition)


def native_snapshot_id(doc, snapshot):
    return str(uuid5(UUID(doc["id"]), f"snapshot:{snapshot.id}"))


def link_measurements(doc, identities, title=None, *, members=None):
    """Mark one whole-instrument save on its first existing measurement item."""
    ids = list(identities)
    if not ids or len(set(ids)) != len(ids):
        raise ValueError("Select distinct saved measurements")
    selected = [_item(doc, key) for key in ids]
    if any(i["kind"] != "measurement" for i in selected):
        raise ValueError("Only measurements can be saved together")
    scope = list(members) if members is not None else [i["document"]["snapshot"]["device"] for i in selected]
    name = validate_record_name(title if title is not None else default_record_name(doc["definition"]))
    primary = dict(selected[0], group=dict(items=ids, members=scope), title=name)
    replacements = {i["id"]: dict(i, title=name) for i in selected}
    replacements[ids[0]] = primary
    candidate = dict(doc, items=[replacements.get(i["id"], i) for i in doc["items"]])
    validate_document(candidate)
    doc["items"] = candidate["items"]
    return ids[0]


def validate_record_name(title):
    if not isinstance(title, str) or not title.strip():
        raise ValueError("A saved record name must not be empty")
    return title.strip()


def _record_items(doc, identity):
    item = _item(doc, identity)
    return [_item(doc, key) for key in item["group"]["items"]] if "group" in item else [item]


def bind_calibration(doc, measurement_id, calibration_id):
    _check_experiment_format(doc)
    measurement, calibration = _item(doc, measurement_id), _item(doc, calibration_id)
    if measurement["kind"] != "measurement" or calibration["kind"] != "calibration":
        raise ValueError("Bind a measurement item to a calibration item")
    _check_calibration(measurement, calibration)
    measurement["calibration_id"] = calibration_id


def _check_calibration(measurement, calibration):
    if measurement["kind"] != "measurement" or calibration["kind"] != "calibration":
        raise ValueError("Bind a measurement item to a calibration item")
    product = measurement["document"]
    cal = Calibration.from_document(calibration["document"])
    device = product["snapshot"]["device"]
    _check_calibration_device(cal, product["experiment"], dict(product["devices"][device], id=device))
    if any(not cal.applies_to(s["settings"]) for s in product["segments"]):
        raise ValueError("Saved calibration does not apply to the measurement settings")


def _check_calibration_device(calibration, experiment, device):
    if device is None or device["kind"] != "spectrum":
        raise ValueError("Saved calibration belongs to an unknown spectrum instrument")
    calibration.check(experiment, device["id"], device["channels"],
                      device.get("calibration_parameters", ()), device["axis"])


def _number(value, label, *, positive=False):
    if type(value) not in (int, float) or not isfinite(value) or value < 0 or (positive and value == 0):
        raise ValueError(f"Invalid {label}")


def _named(rows, label):
    result = {row["id"]: row for row in rows}
    if not result or len(result) != len(rows) or any(not isinstance(key, str) or not key for key in result):
        raise ValueError(f"Saved {label} must have distinct nonempty identifiers")
    return result


def _device_contract(device):
    kind, channels, axis = device["kind"], device["channels"], device["axis"]
    if type(channels) is not int or channels < 1:
        raise ValueError("Instrument channels must be positive integers")
    if kind == "counter" and (axis is not None or channels != 1):
        raise ValueError("Invalid saved instrument binding, axis or channel count")
    if kind == "spectrum" or axis is not None:
        axis = Axis.from_document(axis)
    parameters = device.get("calibration_parameters", ())
    if (not isinstance(parameters, (list, tuple))
            or any(not isinstance(key, str) or not key for key in parameters)
            or len(set(parameters)) != len(parameters)):
        raise ValueError("Invalid saved calibration parameters")
    return kind, channels, axis, frozenset(parameters)


def _output_contract(output):
    channels, unit, time_unit, response = (output[k] for k in ("channels", "unit", "time_unit", "response"))
    if (type(channels) is not int or channels < 1 or unit != "count"
            or time_unit != "s" or not is_response_id(response)):
        raise ValueError("Invalid saved signal output contract")
    return channels, unit, time_unit, response


def _definition_bindings(definition):
    devices = _named(definition["devices"], "instruments")
    outputs = _named(definition["outputs"], "signal outputs")
    contracts = {key: _output_contract(output) for key, output in outputs.items()}
    device_contracts = {}
    for key, device in devices.items():
        contract = _device_contract(device)
        signal_input = device["input"]
        if signal_input not in contracts or contract[1] != contracts[signal_input][0]:
            raise ValueError("Saved instrument binding does not match a declared output")
        device_contracts[key] = (*contract, signal_input)
    return device_contracts, contracts


def _check_session_binding(saved, current):
    if saved["id"] != current["id"]:
        raise ValueError("Saved definition belongs to a different experiment")
    saved_devices, saved_outputs = _definition_bindings(saved)
    current_devices, current_outputs = _definition_bindings(current)
    if saved_outputs != current_outputs:
        raise ValueError("The current course does not match the archived signal output bindings")
    if saved_devices != current_devices:
        raise ValueError("The current course does not match the archived instrument binding or axis")


def _settings_document(settings):
    if not isinstance(settings, dict) or any(
        not isinstance(key, str) or not key or type(value) not in (int, float) or not isfinite(value)
        for key, value in settings.items()
    ):
        raise ValueError("Saved measurement settings must contain finite named values")


def _window_exposure(window):
    # A short final interval can have two identical rounded cumulative readings.
    elapsed = window["end_exposure_s"] - window["start_exposure_s"]
    return elapsed or sum(p["end_s"] - p["start_s"] for p in window["parts"])


def _channel_totals(parts, device):
    rows = [part["readings"][device] for part in parts]
    return rows[0] if len(rows) == 1 else list(map(sum, zip(*rows)))


def _check_product(product, signal_input, native_signal=None):
    if not isinstance(product, dict) or product.get("format") != MEASUREMENT_FORMAT:
        raise ValueError("Unsupported Nuclemu measurement format")
    devices = product["devices"]
    if not devices or not product["segments"]:
        raise ValueError("A saved measurement requires actual exposure")
    for device in devices.values():
        _device_contract(device)
        if device["unit"] != "count" or device["time_unit"] != "s":
            raise ValueError("Saved instrument readings require counts and seconds")
    exposure, previous_end = 0, {}
    for segment in product["segments"]:
        if not isinstance(segment.get("signal"), dict):
            raise ValueError("Saved measurement requires signal input provenance")
        signal = SignalBinding(**segment["signal"])
        if (signal.input != signal_input or not segment["readings"].keys() <= set(signal.consumers)
                or (native_signal is not None and segment.get("origin") is None and signal != native_signal)):
            raise ValueError("Saved signal provenance does not match the instrument input")
        _settings_document(segment["settings"])
        if segment.get("origin") is not None and (not isinstance(segment["origin"], str) or not segment["origin"]):
            raise ValueError("Invalid measurement origin")
        start, end = segment["start_s"], segment["end_s"]
        _number(start, "measurement start")
        _number(end, "measurement end")
        if end <= start or not segment["readings"]:
            raise ValueError("A saved measurement requires positive exposure")
        origin = segment.get("origin")
        if start < previous_end.get(origin, 0):
            raise ValueError("Measurement segments overlap within one source timeline")
        previous_end[origin] = end
        for key, counts in segment["readings"].items():
            if key not in devices or len(counts) != devices[key]["channels"]:
                raise ValueError("Measurement channels do not match the instrument")
            if any(type(c) is not int or c < 0 for c in counts):
                raise ValueError("Measurement counts must be nonnegative integers")
        exposure += end - start
    snapshot = product["snapshot"]
    if not isinstance(snapshot, dict):
        raise ValueError("Saved measurement requires a snapshot")
    device = snapshot["device"]
    if any(type(snapshot[key]) is not int or snapshot[key] < 1 for key in ("id", "acquisition")):
        raise ValueError("Invalid snapshot identity")
    if snapshot.get("source") is not None and (not isinstance(snapshot["source"], str) or not snapshot["source"]):
        raise ValueError("Invalid snapshot source identity")
    _number(snapshot["exposure_s"], "snapshot exposure", positive=True)
    _number(snapshot["time_s"], "snapshot time")
    if (set(devices) != {device}
            or any(set(s["readings"]) != {device} for s in product["segments"])
            or any(type(s["acquisition"]) is not int or s["acquisition"] != snapshot["acquisition"]
                   for s in product["segments"])
            or not isclose(exposure, snapshot["exposure_s"], rel_tol=1e-10, abs_tol=1e-10)
            or any(s["end_s"] > snapshot["time_s"] for s in product["segments"] if s.get("origin") is None)):
        raise ValueError("Snapshot cutoff exposure does not match its saved data")
    windows = product.get("windows", [])
    prefix = product.get("window_prefix", {"exposure_s": 0, "counts": []})
    _number(prefix["exposure_s"], "window prefix exposure")
    prefix_counts = prefix["counts"]
    if not prefix["exposure_s"] and prefix_counts:
        raise ValueError("A zero window prefix cannot carry counts")
    if prefix["exposure_s"]:
        if (len(prefix_counts) != devices[device]["channels"]
                or any(type(c) is not int or c < 0 for c in prefix_counts)
                or prefix["exposure_s"] > snapshot["exposure_s"]):
            raise ValueError("Invalid unknown window prefix")
    if windows:
        end_exposure = prefix["exposure_s"]
        deadline = Decimal(str(end_exposure))
        totals = list(prefix_counts) if end_exposure else [0] * devices[snapshot["device"]]["channels"]
        for number, window in enumerate(windows, 1):
            _number(window["start_exposure_s"], "window start exposure")
            _number(window["end_exposure_s"], "window end exposure", positive=True)
            deadline = _window_deadline(deadline, window["end_exposure_s"], window.get("window_s"), window["complete"])
            if (window["device"] != snapshot["device"] or window["number"] != number
                    or type(window["number"]) is not int or type(window["acquisition"]) is not int
                    or window["acquisition"] != snapshot["acquisition"]
                    or not isclose(window["start_exposure_s"], end_exposure, abs_tol=1e-10)
                    or any(type(count) is not int for count in window["counts"])
                    or (not window["complete"] and number != len(windows))):
                raise ValueError("Invalid instrument window sequence")
            end_exposure = window["end_exposure_s"]
            part_product = dict(product, segments=window["parts"])
            part_product.pop("windows", None)
            part_product.pop("window_prefix", None)
            part_product["snapshot"] = dict(snapshot, exposure_s=_window_exposure(window))
            _check_product(part_product, signal_input, native_signal)
            counts = _channel_totals(window["parts"], device)
            if counts != window["counts"]:
                raise ValueError("Window totals disagree with measured parts")
            totals = [a+b for a,b in zip(totals, counts)]
        expected = _channel_totals(product["segments"], device)
        if totals != expected or not isclose(end_exposure, snapshot["exposure_s"], abs_tol=1e-10):
            raise ValueError("Instrument windows disagree with saved measurement")
        remaining, suffix = prefix["exposure_s"], []
        prefix_total = [0] * len(totals)
        for segment in product["segments"]:
            if remaining > 1e-10:
                remaining -= segment["end_s"]-segment["start_s"]
                prefix_total = [a+b for a,b in zip(prefix_total, segment["readings"][snapshot["device"]])]
            else:
                suffix.append(segment)
        if (abs(remaining) > 1e-10 or (prefix["exposure_s"] and prefix_total != prefix_counts)
                or _coalesce([p for w in windows for p in w["parts"]]) != _coalesce(suffix)):
            raise ValueError("Window conditions disagree with saved measurement")
    elif prefix["exposure_s"] and (not isclose(prefix["exposure_s"], snapshot["exposure_s"], abs_tol=1e-10)
            or prefix_counts != [sum(s["readings"][snapshot["device"]][i] for s in product["segments"])
                                 for i in range(len(prefix_counts))]):
        raise ValueError("Unknown window prefix disagrees with saved measurement")


def _check_measurement_item(item, definition, devices, container):
    product = item["document"]
    if not isinstance(product, dict) or product.get("format") != MEASUREMENT_FORMAT:
        raise ValueError("Unsupported Nuclemu measurement format")
    context = item.get("response_context")
    if (not isinstance(context, dict) or set(context) != {"input", "response"}
            or not isinstance(context["input"], str) or not context["input"]
            or not is_response_id(context["response"])):
        raise ValueError("Saved measurement requires an explicit input and response contract")
    if product["experiment"] != definition["id"]:
        raise ValueError("Saved measurement belongs to a different experiment")
    device = product["snapshot"]["device"]
    if (device not in devices or set(product["devices"]) != {device}
            or _device_contract(product["devices"][device]) != _device_contract(devices[device])):
        raise ValueError("Saved measurement does not match the archived instrument binding or axis")
    native_signal = None
    if _native_item(item, container):
        if context != _response_context(definition, device):
            raise ValueError("Saved measurement response does not match the archived output")
        native_signal = SignalBinding(context["input"], tuple(
            key for key, spec in devices.items() if spec["input"] == context["input"]))
    _check_product(product, context["input"], native_signal)
    conditions = set(devices[device].get("calibration_parameters", ()))
    if any(not conditions <= segment["settings"].keys() for segment in product["segments"]):
        raise ValueError("Saved measurement settings omit calibration conditions")


def _coalesce(rows):
    """Compare the two saved views without merging different source timelines."""
    merged = []
    for row in rows:
        # Merging replaces complete count arrays; the original arrays stay read-only.
        row = dict(row, readings=dict(row["readings"]))
        if row.get("origin") is None:
            row.pop("origin", None)
        previous = merged[-1] if merged else None
        if (previous is not None and previous["end_s"] == row["start_s"]
                and all(previous.get(k) == row.get(k) for k in ("settings", "acquisition", "origin", "signal"))
                and previous["readings"].keys() == row["readings"].keys()):
            previous["end_s"] = row["end_s"]
            for key, values in row["readings"].items():
                previous["readings"][key] = [a+b for a,b in zip(previous["readings"][key], values)]
        else:
            merged.append(row)
    return merged


def _check_experiment_format(doc):
    if not isinstance(doc, dict) or doc.get("format") != FORMAT:
        raise ValueError("Unsupported Nuclemu experiment format")
    if "legacy" in doc:
        raise ValueError("Historical experiment archives are unsupported")


def _check_analysis(doc, devices):
    references = {"selected", "reference", "background"}
    fields = references | {"roi", "physical_axis", "rate_axis", "unresolved"}
    analysis = doc.get("analysis", {})
    if not isinstance(analysis, dict):
        raise ValueError("Analysis must map instruments to their saved selections")
    for device, selection in analysis.items():
        if device not in devices:
            raise ValueError("Analysis belongs to an unknown instrument")
        if not isinstance(selection, dict) or not selection.keys() <= fields:
            raise ValueError("Unknown or invalid analysis fields")
        for key in ("physical_axis", "rate_axis"):
            if key in selection and type(selection[key]) is not bool:
                raise ValueError(f"Analysis {key} must be boolean")
        if "roi" in selection:
            roi = selection["roi"]
            if (not isinstance(roi, list) or len(roi) != 2
                    or any(type(channel) is not int for channel in roi)
                    or not 0 <= roi[0] <= roi[1] < devices[device]["channels"]):
                raise ValueError("Analysis ROI must be an ordered pair of instrument channels")
        for key in references:
            identity = selection.get(key)
            if identity is not None:
                item = _item(doc, identity)
                if item["kind"] != "measurement" or device not in item["document"]["devices"]:
                    raise ValueError("Analysis must refer to a saved measurement from this instrument")
        unresolved = selection.get("unresolved", {})
        if not isinstance(unresolved, dict) or not unresolved.keys() <= references:
            raise ValueError("Invalid unresolved analysis references")
        for key, value in unresolved.items():
            identity = selection.get(key)
            if identity is None:
                valid = type(value) is int and value >= 0
            else:
                valid = isinstance(value, str) and value == identity
            if not valid:
                raise ValueError("Invalid unresolved analysis reference")


def validate_document(doc):
    """Check the file boundary, preserving archived parameter values verbatim."""
    return _validate_document(doc, bundle_probe=False)


def _validate_document(doc, *, bundle_probe):
    _check_experiment_format(doc)
    try:
        UUID(doc["id"])
        if not bundle_probe:
            stream = doc.get("random_stream")
            _validate_random_stream(doc.get("seed"), stream)
            _validate_round_random_streams(stream, ((r["device"], r["acquisition"], r.get("random_stream"))
                                                    for r in doc["rounds"]))
        info = doc["definition"]
        _definition_bindings(info)
        devices = _named(info["devices"], "instruments")
        if doc["device"] not in devices:
            raise ValueError("The selected instrument is not defined")
        _number(doc["configuration"]["time_s"], "laboratory time")
        _settings_document(doc["configuration"]["settings"])
        identifiers = set()
        for item in doc["items"]:
            UUID(item["id"])
            UUID(item["source"]["package"])
            UUID(item["source"]["item"])
            if item["id"] in identifiers:
                raise ValueError("Duplicate saved item identity or invalid title")
            validate_record_name(item["title"])
            identifiers.add(item["id"])
            if item["kind"] == "measurement":
                _check_measurement_item(item, info, devices, doc["id"])
            elif item["kind"] == "calibration":
                cal = Calibration.from_document(item["document"])
                _check_calibration_device(cal, info["id"], devices.get(cal.device))
            else:
                raise ValueError("Unknown saved item kind")
        grouped = set()
        for item in doc["items"]:
            if "group" in item:
                group = item["group"]
                ids, members = group["items"], group["members"]
                if (item["kind"] != "measurement" or not isinstance(ids, list) or not ids
                        or ids[0] != item["id"] or len(set(ids)) != len(ids)
                        or not isinstance(members, list) or not members
                        or len(set(members)) != len(members) or not set(members) <= devices.keys()
                        or grouped.intersection(ids)):
                    raise ValueError("Invalid saved measurement group")
                actual = []
                for identity in ids:
                    member = _item(doc, identity)
                    if member["kind"] != "measurement" or (identity != item["id"] and "group" in member):
                        raise ValueError("Invalid saved measurement group member")
                    actual.append(member["document"]["snapshot"]["device"])
                if len(set(actual)) != len(actual) or not set(actual) <= set(members):
                    raise ValueError("Saved group does not match its instruments")
                grouped.update(ids)
        for item in doc["items"]:
            if item.get("calibration_id"):
                _check_calibration(item, _item(doc, item["calibration_id"]))
        live_calibrations = doc.get('live_calibrations', {})
        if not isinstance(live_calibrations, dict):
            raise ValueError('Live calibrations must map spectrum instruments to saved item identities')
        for device, identity in live_calibrations.items():
            if device not in devices or devices[device]['kind'] != 'spectrum':
                raise ValueError('Live calibration belongs to an unknown spectrum instrument')
            if identity is not None:
                item = _item(doc, identity)
                if item['kind'] != 'calibration' or item['document']['device'] != device:
                    raise ValueError('Live calibration must refer to a saved calibration from this instrument')
        _check_analysis(doc, devices)
        for row in doc["rounds"]:
            if row["device"] not in devices or any(key in row for key in ("counts", "readings", "segments")):
                raise ValueError("Round metadata must not contain unsaved measurements")
            _number(row["exposure_s"], "round exposure")
        for state in doc.get("instruments", {}).values():
            if any(key in state for key in ("counts", "readings", "segments")):
                raise ValueError("Instrument metadata must not contain unsaved measurements")
        _json(doc)  # Reject nonfinite values and objects that SQLite cannot faithfully exchange.
    except (KeyError, TypeError, AttributeError, OverflowError) as error:
        raise ValueError("Incomplete or invalid portable experiment") from error
    return doc


def package_bytes(doc):
    """Build a .nuclemu ZIP containing a versioned manifest and SQLite database."""
    data = _sqlite_bytes(doc)
    manifest = dict(format=PACKAGE_FORMAT, version=PACKAGE_VERSION, schema=FORMAT,
                    id=doc["id"], experiment=doc["definition"]["id"],
                    database="experiment.sqlite3", sha256=sha256(data).hexdigest())
    output = BytesIO()
    with ZipFile(output, "w", compression=ZIP_DEFLATED) as archive:
        archive.writestr("manifest.json", _json(manifest) + "\n")
        archive.writestr("experiment.sqlite3", data)
    return output.getvalue()


def _sqlite_bytes(doc):
    validate_document(doc)
    with closing(sqlite3.connect(":memory:")) as db, db:
        db.executescript("""
            CREATE TABLE manifest (data TEXT NOT NULL);
            CREATE TABLE rounds (idx INTEGER PRIMARY KEY, data TEXT NOT NULL);
            CREATE TABLE items (id TEXT PRIMARY KEY, data TEXT NOT NULL);
            CREATE TABLE segments (item TEXT NOT NULL, idx INTEGER NOT NULL, data TEXT NOT NULL,
                                   PRIMARY KEY(item, idx));
        """)
        db.execute(f"PRAGMA user_version={PACKAGE_VERSION}")
        db.execute("INSERT INTO manifest VALUES(?)", (_json({k: v for k, v in doc.items() if k not in ("items", "rounds")}),))
        db.executemany("INSERT INTO rounds VALUES(?,?)", ((i, _json(row)) for i, row in enumerate(doc["rounds"])))
        for item in doc["items"]:
            header = dict(item, document=dict(item["document"]))
            segments = header["document"].pop("segments", ())
            db.execute("INSERT INTO items VALUES(?,?)", (item["id"], _json(header)))
            db.executemany("INSERT INTO segments VALUES(?,?,?)",
                           ((item["id"], i, _json(row)) for i, row in enumerate(segments)))
        return db.serialize()


def save_package(path, doc):
    """Publish atomically; failed validation or writing leaves an existing file intact."""
    _save_bytes(path, package_bytes(doc))


def _save_bytes(path, data):
    destination = Path(path).resolve()
    stream = NamedTemporaryFile(dir=destination.parent, delete=False, suffix=".tmp")
    staged = Path(stream.name)
    try:
        with stream:
            stream.write(data)
        staged.replace(destination)
    finally:
        staged.unlink(missing_ok=True)


def load_package(source):
    """Open bytes or a path without a live experiment, catalogue, model or local store."""
    data = source if isinstance(source, bytes) else Path(source).read_bytes()
    if data.startswith(b"SQLite format 3\0"):
        raise ValueError("A bare SQLite database is unsupported. The package requires a ZIP manifest")
    try:
        with ZipFile(BytesIO(data)) as archive:
            if sorted(archive.namelist()) != ["experiment.sqlite3", "manifest.json"]:
                raise ValueError("Experiment package must contain one manifest and one SQLite database")
            manifest = json.loads(archive.read("manifest.json"))
            if (manifest.get("format") != PACKAGE_FORMAT or type(manifest.get("version")) is not int
                    or manifest["version"] != PACKAGE_VERSION
                    or manifest.get("schema") != FORMAT or manifest.get("database") != "experiment.sqlite3"):
                raise ValueError("Unsupported experiment package manifest")
            data = archive.read("experiment.sqlite3")
            if sha256(data).hexdigest() != manifest.get("sha256"):
                raise ValueError("Experiment database does not match its manifest")
    except (BadZipFile, KeyError, TypeError, AttributeError, json.JSONDecodeError) as error:
        raise ValueError("Invalid .nuclemu experiment package") from error
    try:
        with closing(sqlite3.connect(":memory:")) as db:
            db.deserialize(data)
            db.execute("PRAGMA query_only=ON")
            if db.execute("PRAGMA user_version").fetchone()[0] != PACKAGE_VERSION:
                raise ValueError("Unsupported experiment database version")
            sqlite_manifest, = db.execute("SELECT data FROM manifest").fetchall()
            doc = json.loads(sqlite_manifest[0])
            doc["rounds"] = [json.loads(row[0]) for row in db.execute("SELECT data FROM rounds ORDER BY idx")]
            doc["items"] = []
            for identity, header in db.execute("SELECT id,data FROM items ORDER BY rowid"):
                item = json.loads(header)
                if item["id"] != identity:
                    raise ValueError("Saved item identity does not match its database row")
                rows = list(db.execute("SELECT idx,data FROM segments WHERE item=? ORDER BY idx", (identity,)))
                if [row[0] for row in rows] != list(range(len(rows))):
                    raise ValueError("Saved measurement is missing data segments")
                if item["kind"] == "measurement":
                    item["document"]["segments"] = [json.loads(row[1]) for row in rows]
                doc["items"].append(item)
    except (sqlite3.Error, json.JSONDecodeError, KeyError, TypeError) as error:
        raise ValueError("Invalid portable SQLite experiment") from error
    validate_document(doc)
    if manifest.get("id") != doc["id"] or manifest.get("experiment") != doc["definition"]["id"]:
        raise ValueError("Manifest identity does not match the experiment database")
    return doc


def _snapshot(item):
    from .acquisition import InstrumentWindow, Snapshot
    from .core import Measurement

    product = item["document"]

    def parts(rows):
        return tuple(Measurement(s["start_s"], s["end_s"], MappingProxyType(dict(s["settings"])),
            MappingProxyType({key: tuple(counts) for key, counts in s["readings"].items()}), s["acquisition"], s.get("origin"),
            SignalBinding(**s["signal"]))
            for s in rows)
    metadata = product["snapshot"]
    device = metadata["device"]
    spec = product["devices"][device]
    segments = parts(product["segments"])
    counts = tuple(sum(s.readings[device][i] for s in segments)
                   for i in range(spec["channels"]))
    windows = tuple(InstrumentWindow(w["device"], w["number"], w["acquisition"],
        w["start_exposure_s"], w["end_exposure_s"], tuple(w["counts"]), parts(w["parts"]), w["complete"], w["window_s"])
        for w in product.get("windows", ()))
    prefix = product.get("window_prefix", {"exposure_s": 0, "counts": []})
    return Snapshot(metadata["id"], device, metadata["acquisition"], metadata["time_s"],
                    metadata["exposure_s"], counts, segments, windows, metadata.get("source"),
                    prefix["exposure_s"], tuple(prefix["counts"]),
                    axis=None if spec["axis"] is None else Axis.from_document(spec["axis"]),
                    response=item["response_context"]["response"])


@dataclass(frozen=True)
class DecodedMeasurement:
    snapshot: "Snapshot"
    calibration: Calibration | None
    source: Mapping[str, str]
    item_id: str
    title: str


def _measurement_source(source):
    if not isinstance(source, dict):
        raw = source if isinstance(source, bytes) else Path(source).read_bytes()
        return load_package(raw) if raw.startswith((b"PK", b"SQLite format 3")) else load_item(raw)
    if source.get("format") == FORMAT:
        return validate_document(source)
    if source.get("format") == ITEM_FORMAT:
        return _validate_bundle(source)
    raise ValueError("Unsupported Nuclemu experiment or saved item format")


def _check_measurement_target(product, current, device):
    target = next((d for d in current["devices"] if d["id"] == device), None)
    saved = product["devices"].get(device)
    if (product["experiment"] != current["id"] or target is None or saved is None
            or _device_contract(saved) != _device_contract(target)):
        raise ValueError("Measurement does not match the target experiment, instrument or axis")


def _check_purpose(purpose):
    if purpose not in ("continuation", "record"):
        raise ValueError("Measurement purpose must be 'continuation' or 'record'")


def decode_measurement(source, experiment, device, item_id=None, *, purpose="continuation"):
    """Decode a saved item for replacement, continuation or independent analysis."""
    _check_purpose(purpose)
    bundle = _measurement_source(source)
    candidates = [i for i in bundle["items"] if i["kind"] == "measurement"]
    if item_id is None:
        if len(candidates) != 1:
            raise ValueError("Select one measurement item explicitly")
        item = candidates[0]
    else:
        item = next((i for i in candidates if i["id"] == item_id), None)
        if item is None:
            raise ValueError("Selected measurement is not in the source")
    return _decode_measurement(bundle, describe(experiment), device, item, purpose)


def _decode_measurement(bundle, current, device, item, purpose):
    product = item["document"]
    _check_measurement_target(product, current, device)
    if purpose == "continuation" and item["response_context"] != _response_context(current, device):
        raise ValueError("Saved measurement input or response does not match the current instrument")
    cal = (Calibration.from_document(_item(bundle, item["calibration_id"])["document"])
           if item.get("calibration_id") else None)
    snapshot = replace(_snapshot(item), source=f"{item['source']['package']}:{item['source']['item']}")
    return DecodedMeasurement(snapshot, cal, MappingProxyType(dict(item["source"])),
                              item["id"], item["title"])


def decode_measurements(source, experiment, devices, record_id=None, *, purpose="continuation"):
    """Validate every saved instrument in a record before a group can be changed."""
    _check_purpose(purpose)
    return _decode_measurements(_measurement_source(source), describe(experiment), devices, record_id, purpose)


def _decode_measurements(source, current, devices, record_id, purpose):
    """Decode a group from an already validated exchange document."""
    if record_id is None:
        choices = [i for i in list_records(source) if i["kind"] == "measurement"]
        if len(choices) != 1:
            raise ValueError("Select one saved measurement explicitly")
        record_id = choices[0]["id"]
    primary = _item(source, record_id)
    if primary["kind"] != "measurement":
        raise ValueError("Selected record is not a measurement")
    targets = tuple(devices) if not isinstance(devices, str) else ()
    if not targets or len(set(targets)) != len(targets):
        raise ValueError("Select distinct target instruments")
    if "group" in primary and set(primary["group"]["members"]) != set(targets):
        raise ValueError("Saved instrument group does not match the target")
    if "group" not in primary and targets != (primary["document"]["snapshot"]["device"],):
        raise ValueError("A single saved measurement requires exactly its own instrument")
    current_devices = _named(current["devices"], "instruments")
    archived_devices = _named(source["definition"]["devices"], "instruments")
    if any(d not in current_devices or d not in archived_devices
           or _device_contract(current_devices[d]) != _device_contract(archived_devices[d]) for d in targets):
        raise ValueError("Saved instrument group does not match the target instrument binding or axis")
    result = []
    for item in _record_items(source, record_id):
        device = item["document"]["snapshot"]["device"]
        if device not in targets:
            raise ValueError("Saved measurement does not match the target instruments")
        result.append(_decode_measurement(source, current, device, item, purpose))
    return tuple(result)


def reopen_session(doc, experiment, *, seed=None):
    """Create a fresh idle live session with archived metadata and saved snapshots.

    A new derived random stream starts. Unsaved readings are left out.
    """
    from .acquisition import ConfigurationChange, RoundInfo, SettingChange, TargetChange, WindowChange
    from .core import Session

    validate_document(doc)
    _check_session_binding(doc["definition"], describe(experiment))
    rounds = []
    for row in doc["rounds"]:
        values = dict(row)
        for key in ("changes", "output_changes"):
            values[key] = tuple(SettingChange(**v) for v in row.get(key, ()))
        values["target_changes"] = tuple(TargetChange(**v) for v in row.get("target_changes", ()))
        values["window_changes"] = tuple(WindowChange(**v) for v in row.get("window_changes", ()))
        rounds.append(RoundInfo(**values))
    snapshots = []
    for item in doc["items"]:
        if item["kind"] != "measurement" or not _native_item(item, doc["id"]):
            continue
        snapshots.append(_snapshot(item))
    configuration = doc["configuration"]
    history = tuple(ConfigurationChange(**change) for change in configuration.get("history", ()))
    session = Session.reopen(experiment, doc["seed"],
                          settings=configuration["settings"], time_s=configuration["time_s"],
                          rounds=rounds, snapshots=snapshots, configuration_history=history,
                          random_stream=doc["random_stream"],
                          acquisition_settings={key: dict(duration_s=value["duration_s"],
                              count_limit=value["count_limit"],
                              window_s=value.get("next_window_s") if value.get("next_window_s") is not None else value["window_s"])
                              for key, value in doc.get("instruments", {}).items()})
    # Validate the archived generation against its original seed before reseeding the fresh one.
    if seed is not None:
        session._derive_random_stream(seed, session.random_stream["generation"])
    return session


def list_items(doc):
    return [dict(id=i["id"], kind=i["kind"], title=i["title"], source=i["source"],
                 device=i["document"].get("snapshot", {}).get("device", i["document"].get("device")),
                 exposure_s=i["document"].get("snapshot", {}).get("exposure_s")) for i in doc["items"]]


def list_records(doc):
    """Project saved items into student rows, keeping the first member's UUID."""
    by_id = {item["id"]: item for item in doc["items"]}
    companions = {key for i in doc["items"] for key in i.get("group", {}).get("items", [])[1:]}
    result = []
    for item, row in zip(doc["items"], list_items(doc)):
        if row["id"] in companions:
            continue
        if "group" in item:
            row["group"] = deepcopy(item["group"])
            row["measurements"] = [dict(id=i["id"], device=i["document"]["snapshot"]["device"],
                exposure_s=i["document"]["snapshot"]["exposure_s"])
                for i in (by_id[key] for key in item["group"]["items"])]
        result.append(row)
    return result


def _bundle(doc, identity):
    items = list(_record_items(doc, identity))
    for item in tuple(items):
        if item.get("calibration_id") and all(i["id"] != item["calibration_id"] for i in items):
            items.append(_item(doc, item["calibration_id"]))
    container = doc.get("id", doc.get("package"))
    return dict(format=ITEM_FORMAT, package=container, definition=doc["definition"],
                items=deepcopy(items),
                rounds=deepcopy(doc.get("rounds", [])))


def _export_record(doc, identity):
    """Export a saved instrument together even when selected by a member UUID."""
    selected = _item(doc, identity)
    if "group" in selected:
        return selected
    return next((item for item in doc["items"]
                 if identity in item.get("group", {}).get("items", ())[1:]), selected)


def export_item(doc, identity, format="json"):
    """JSON includes the selected item and dependencies; CSV has one metadata line."""
    doc = _measurement_source(doc)
    bundle = _bundle(doc, _export_record(doc, identity)["id"])
    if format == "json":
        return (_json(bundle) + "\n").encode("utf-8")
    if format != "csv" or bundle["items"][0]["kind"] != "measurement":
        raise ValueError("Measurements support CSV/JSON; calibrations support JSON")
    return _export_csv(bundle)


_WINDOW_COLUMNS = ("experiment", "device", "window", "channel", *PHYSICAL_COLUMNS, "counts", "exposure_s", "parts")
_SEGMENT_COLUMNS = ("experiment", "device", "start_s", "end_s", "exposure_s", "settings",
                    "channel", *PHYSICAL_COLUMNS, "counts", "acquisition")


def _measurement_rows(product, calibration=None):
    if product.get("windows"):
        for window in product["windows"]:
            parts = _json(window["parts"])
            exposure = _window_exposure(window)
            axis = product["devices"][window["device"]]["axis"]
            for channel, count in enumerate(window["counts"]):
                yield dict(experiment=product["experiment"], device=window["device"],
                    window=window["number"], channel=channel, counts=count,
                    exposure_s=exposure,
                    parts=parts if channel == 0 else "", **physical_row(axis, calibration, channel))
    else:
        for segment in product["segments"]:
            settings = json.dumps(segment["settings"], sort_keys=True)
            applicable = calibration if calibration is not None and calibration.applies_to(segment["settings"]) else None
            common = dict(experiment=product["experiment"], start_s=segment["start_s"],
                end_s=segment["end_s"], exposure_s=segment["end_s"]-segment["start_s"],
                settings=settings, acquisition=segment["acquisition"])
            if segment.get("origin") is not None:
                common["origin"] = segment["origin"]
            if segment.get("signal") is not None:
                common["signal"] = _json(segment["signal"])
            for device, counts in segment["readings"].items():
                axis = product["devices"][device]["axis"]
                for channel, count in enumerate(counts):
                    yield dict(common, device=device, channel=channel, counts=count,
                               **physical_row(axis, applicable, channel))


def _export_csv(bundle):
    measurements = [i for i in bundle["items"] if i["kind"] == "measurement"]
    grouped = len(measurements) > 1
    fields = ["item"] if grouped else []
    headers = []
    for item in bundle["items"]:
        product = item["document"]
        header = dict(item, document=dict(product))
        if item["kind"] == "measurement":
            columns = list(_WINDOW_COLUMNS if product.get("windows") else _SEGMENT_COLUMNS)
            if product.get("windows"):
                header["document"]["windows"] = [{k: v for k, v in w.items() if k not in ("counts", "parts")}
                                                   for w in product["windows"]]
            else:
                del header["document"]["segments"]
                columns.extend(key for key in ("origin", "signal") if any(p.get(key) is not None for p in product["segments"]))
            fields.extend(key for key in columns if key not in fields)
        headers.append(header)
    output = StringIO(newline="")
    output.write("# " + _json(dict(bundle, items=headers)) + "\n")
    writer = csv.DictWriter(output, fieldnames=fields)
    writer.writeheader()
    for item in measurements:
        calibration = Calibration.from_document(_item(bundle, item["calibration_id"])["document"]) if item.get("calibration_id") else None
        for row in _measurement_rows(item["document"], calibration):
            if grouped:
                row["item"] = item["id"]
            writer.writerow(row)
    return output.getvalue().encode("utf-8")


def load_item(source):
    """Load one exported item bundle, preserving source identity and calibration."""
    try:
        return _load_item(source)
    except (KeyError, TypeError, AttributeError, UnicodeError, csv.Error) as error:
        raise ValueError("Invalid saved item file") from error


class _MeasurementCSVReader:
    """Rebuild one instrument from its dispatched rows, then validate the bundle."""

    def __init__(self, product, calibration):
        self.product, self.windowed = product, bool(product.get("windows"))
        self.calibration = calibration
        self.seen, self.groups, self.segments = set(), {}, []
        if self.windowed:
            for window in product["windows"]:
                window["counts"] = [None] * product["devices"][window["device"]]["channels"]

    def _check_axis(self, row, device, channel):
        expected = physical_row(self.product["devices"][device]["axis"], self.calibration, channel)
        if any(row[key] != expected[key] for key in ("quantity", "unit")):
            raise ValueError("CSV axis disagrees with its saved metadata")
        coordinate = row["coordinate"]
        if coordinate != expected["coordinate"] and (
                expected["coordinate"] == "" or not coordinate or float(coordinate) != expected["coordinate"]):
            raise ValueError("CSV coordinate disagrees with its saved calibration")

    def read(self, row):
        product = self.product
        if row["experiment"] != product["experiment"]:
            raise ValueError("CSV experiment disagrees with its saved metadata")
        device, channel = row["device"], int(row["channel"])
        if self.windowed:
            number = int(row["window"])
            if not 1 <= number <= len(product["windows"]):
                raise ValueError("CSV has an invalid window")
            window = product["windows"][number-1]
            if (device != window["device"] or not 0 <= channel < len(window["counts"])
                    or (number, channel) in self.seen
                    or not isclose(float(row["exposure_s"]),
                        window["end_exposure_s"]-window["start_exposure_s"], abs_tol=1e-10)):
                raise ValueError("CSV window disagrees with its metadata")
            self._check_axis(row, device, channel)
            self.seen.add((number, channel))
            window["counts"][channel] = int(row["counts"])
            if channel == 0:
                window["parts"] = json.loads(row["parts"])
            elif row["parts"]:
                raise ValueError("CSV window parts must occur once")
            return
        key = (device, float(row["start_s"]), float(row["end_s"]), row["settings"], int(row["acquisition"]),
               row.get("origin") or None, row.get("signal") or None)
        counts = self.groups.get(key)
        if counts is None:
            counts = [None] * product["devices"][device]["channels"]
            self.groups[key] = counts
            segment = dict(start_s=key[1], end_s=key[2], settings=json.loads(key[3]),
                           acquisition=key[4], readings={device: counts})
            if key[5] is not None:
                segment["origin"] = key[5]
            if key[6] is not None:
                segment["signal"] = json.loads(key[6])
            self.segments.append(segment)
        if not 0 <= channel < len(counts) or (key, channel) in self.seen:
            raise ValueError("CSV has duplicate or invalid instrument channels")
        if not isclose(float(row["exposure_s"]), key[2]-key[1], rel_tol=1e-10):
            raise ValueError("CSV exposure disagrees with its time bounds")
        self._check_axis(row, device, channel)
        self.seen.add((key, channel))
        counts[channel] = int(row["counts"])

    def finish(self):
        arrays = ([w["counts"] for w in self.product["windows"]] if self.windowed else self.groups.values())
        if not self.seen or any(any(c is None for c in counts) for counts in arrays):
            raise ValueError("CSV does not contain every instrument channel")
        if not self.windowed:
            self.product["segments"] = self.segments


def _load_item(source):
    raw = source if isinstance(source, bytes) else Path(source).read_bytes()
    text = raw.decode("utf-8-sig")
    if text.startswith("# "):
        metadata, body = text.split("\n", 1)
        bundle = json.loads(metadata[2:])
        _check_bundle_format(bundle)
        # Read each CSV row once, dispatching by existing item UUID when grouped.
        with _csv_field_limit_lock:
            if len(body) > csv.field_size_limit():
                csv.field_size_limit(len(body))
        reader = csv.DictReader(StringIO(body))
        columns = reader.fieldnames or []
        if not set(PHYSICAL_COLUMNS) <= set(columns) or len(columns) != len(set(columns)):
            raise ValueError("Unsupported saved measurement CSV columns")
        grouped = "item" in columns
        measurements = [i for i in bundle["items"] if i["kind"] == "measurement"]
        if not grouped and len(measurements) != 1:
            raise ValueError("CSV must identify each saved measurement")
        readers = {}
        for item in measurements:
            product = item["document"]
            if product.get("format") != MEASUREMENT_FORMAT:
                raise ValueError("Unsupported Nuclemu measurement format")
            calibration = Calibration.from_document(_item(bundle, item["calibration_id"])["document"]) if item.get("calibration_id") else None
            readers[item["id"]] = _MeasurementCSVReader(product, calibration)
        expected = {"item"} if grouped else set()
        for state in readers.values():
            expected.update(_WINDOW_COLUMNS if state.windowed else _SEGMENT_COLUMNS)
        if not expected <= set(columns) or set(columns) - expected - {"origin", "signal"}:
            raise ValueError("CSV columns disagree with their saved metadata")
        for row in reader:
            identity = row.get("item") if grouped else measurements[0]["id"]
            if identity not in readers:
                raise ValueError("CSV refers to an unknown measurement")
            readers[identity].read(row)
        for state in readers.values():
            state.finish()
    else:
        bundle = json.loads(text)
    return _validate_bundle(bundle)


def _check_bundle_format(bundle):
    if (not isinstance(bundle, dict) or bundle.get("format") != ITEM_FORMAT
            or not isinstance(bundle.get("items"), list) or not bundle["items"] or "legacy" in bundle):
        raise ValueError("Unsupported Nuclemu saved item format")


def _validate_bundle(bundle):
    # Validate through the same exchange boundary as a complete package.
    _check_bundle_format(bundle)
    try:
        info = bundle["definition"]
        probe = dict(format=FORMAT, id=bundle["package"], definition=info,
                     device=info["devices"][0]["id"], configuration=dict(time_s=0, settings={}),
                     instruments={}, analysis={}, rounds=bundle.get("rounds", []), items=bundle["items"])
        _validate_document(probe, bundle_probe=True)
    except (KeyError, TypeError, IndexError) as error:
        raise ValueError("Incomplete or invalid Nuclemu saved item") from error
    return bundle


def import_item(target, source, identity):
    """Append an independent copy with new UUIDs. Equal titles never replace data."""
    validate_document(target)
    source = target if source is target else _measurement_source(source)
    if any(identity in item.get('group', {}).get('items', ())[1:] for item in source['items']):
        raise ValueError('Select the whole-instrument primary record, not a companion item')
    bundle = _bundle(source, identity)
    if bundle["definition"]["id"] != target["definition"]["id"]:
        raise ValueError("Reference belongs to a different experiment")
    copied = bundle["items"]
    remap = {item["id"]: str(uuid4()) for item in copied}
    for item in copied:
        if item["kind"] == "measurement":
            product = item["document"]
            _check_measurement_target(product, target["definition"], product["snapshot"]["device"])
        old = item["id"]
        item["id"] = remap[old]
        if item.get("calibration_id"):
            item["calibration_id"] = remap[item["calibration_id"]]
        if "group" in item:
            item["group"]["items"] = [remap[key] for key in item["group"]["items"]]
    candidate = dict(target, items=[*target["items"], *copied])
    validate_document(candidate)
    target["items"].extend(copied)
    return remap[identity]


def batch_download(doc, selections):
    """Return (filename, MIME type, bytes), sharing one selection contract with Web."""
    if not selections:
        raise ValueError("Select saved items to download")
    prefix = download_prefix(doc["definition"])
    files = []
    for choice in selections:
        identity, format = choice["id"], choice["format"]
        item = _export_record(doc, identity)
        device = item["document"].get("snapshot", {}).get("device", item["document"].get("device", "instrument"))
        label = (calibration_label(doc["definition"], device) if item["kind"] == "calibration"
                 else measurement_label(doc["definition"], device))
        if len(item.get("group", {}).get("members", ())) > 1:
            kinds = {d["id"]: d["kind"] for d in doc["definition"]["devices"]}
            label = "counts" if all(kinds[d] == "counter" for d in item["group"]["members"]) else "measurements"
        files.append((f"{prefix}_{label}.{format}", export_item(doc, item["id"], format)))
    if len(files) == 1:
        name, data = files[0]
        return name, "text/csv; charset=utf-8" if name.endswith(".csv") else "application/json", data
    output = BytesIO()
    with ZipFile(output, "w") as archive:
        for index, (name, data) in enumerate(files, 1):
            archive.writestr(f"{prefix}_{index:03d}_{name[len(prefix)+1:]}", data)
    return f"{prefix}_records.zip", "application/zip", output.getvalue()


def package_download(doc):
    """Return the full experiment download, independent of checkbox selections."""
    return f"{download_prefix(doc['definition'])}.nuclemu", "application/zip", package_bytes(doc)


def save_item(path, doc, identity, format=None):
    _save_bytes(path, export_item(doc, identity, format or Path(path).suffix.lower().lstrip(".")))
