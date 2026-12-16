"""Measurement products and linear physical calibration for local instruments."""

import csv
from contextlib import contextmanager
from dataclasses import dataclass, field
from fractions import Fraction
from itertools import chain
import json
from math import isfinite, sqrt
from pathlib import Path
from tempfile import NamedTemporaryFile

from .acquisition import _check_snapshot_binding
from .axes import Axis
from .core import SignalBinding
from .responses import response_id


MEASUREMENT_FORMAT = "nuclemu.measurement/2"
CALIBRATION_FORMAT = "nuclemu.calibration/3"
ANALYSIS_CSV_FORMAT = "nuclemu.analysis/1"
PHYSICAL_COLUMNS = ("quantity", "unit", "coordinate")


@contextmanager
def _export_stream(path, *, newline=None):
    """Publish one complete file, following a destination symlink if present."""
    destination = Path(path).resolve()
    if destination.exists() and not destination.is_file():
        raise OSError(f"Expected a regular file: {destination}")
    stream = NamedTemporaryFile(mode="w", encoding="utf-8", newline=newline,
                                dir=destination.parent, suffix=".tmp", delete=False)
    staged = Path(stream.name)
    try:
        with stream:
            yield stream
        staged.replace(destination)
    finally:
        staged.unlink(missing_ok=True)


def net_count_rate(sample_counts, sample_exposure_s, background_counts, background_exposure_s):
    """Net rate and estimated standard uncertainty for independent Poisson counts."""
    for count, exposure in ((sample_counts, sample_exposure_s),
                            (background_counts, background_exposure_s)):
        if type(count) is not int or count < 0 or not isfinite(exposure) or exposure <= 0:
            raise ValueError("Counts must be nonnegative integers and exposure must be positive.")
    net = sample_counts / sample_exposure_s - background_counts / background_exposure_s
    variance = sample_counts / sample_exposure_s**2 + background_counts / background_exposure_s**2
    return net, sqrt(variance)


def _finite_number(value):
    if type(value) not in (int, float):
        return False
    try:
        return isfinite(value)
    except OverflowError:
        return False


@dataclass(frozen=True)
class Calibration:
    experiment: str
    device: str
    channels: int
    channel1: float
    value1: float
    channel2: float
    value2: float
    quantity: str = field(kw_only=True)
    unit: str = field(kw_only=True)
    conditions: tuple[tuple[str, float], ...] = field(default=(), kw_only=True)

    def __post_init__(self):
        if not isinstance(self.experiment, str) or not self.experiment.strip():
            raise ValueError("Calibration requires an experiment id.")
        if not isinstance(self.device, str) or not self.device.strip():
            raise ValueError("Calibration requires a device id.")
        Axis(self.quantity, self.unit)
        if type(self.channels) is not int or self.channels < 2:
            raise ValueError("Calibration requires at least two channels.")
        if not all(_finite_number(value) for value in (self.channel1, self.value1,
                                                        self.channel2, self.value2)):
            raise ValueError("Calibration points must be finite numbers.")
        if not 0 <= self.channel1 < self.channel2 <= self.channels - 1:
            raise ValueError("Use two increasing channels within the instrument range.")
        if self.value1 == self.value2:
            raise ValueError("Calibration coordinates must be different.")

        try:
            pairs = tuple((key, value) for key, value in self.conditions)
        except (TypeError, ValueError) as exc:
            raise ValueError("Invalid calibration conditions.") from exc
        if (any(not isinstance(key, str) or not key.strip() or not _finite_number(value)
                for key, value in pairs) or len(dict(pairs)) != len(pairs)):
            raise ValueError("Invalid calibration conditions.")
        if ((self.experiment, self.device, self.quantity) == ("mossbauer", "mca", "velocity")
                and dict(pairs).get("drive_mode") == 1):
            raise ValueError("MOSS round-trip spectra require separate scan directions. "
                             "Apply a full-spectrum linear velocity calibration to a single-pass spectrum.")
        object.__setattr__(self, "conditions", tuple(sorted(pairs)))

    def coordinate(self, channel):
        """Interpolate or extrapolate within the full instrument channel range."""
        if not _finite_number(channel) or not 0 <= channel <= self.channels - 1:
            raise ValueError("Channel must be within the instrument range.")
        if channel == self.channel1:
            return float(self.value1)
        if channel == self.channel2:
            return float(self.value2)

        slope = (float(self.value2) - self.value1) / (self.channel2 - self.channel1)
        coordinate = self.value1 + (channel - self.channel1) * slope
        if slope != 0 and isfinite(coordinate):
            return coordinate

        # The intermediate slope can overflow or underflow even when the
        # requested coordinate is representable as a float.
        fraction = (Fraction(channel) - Fraction(self.channel1)) / (
            Fraction(self.channel2) - Fraction(self.channel1))
        coordinate = Fraction(self.value1) + fraction * (Fraction(self.value2) - Fraction(self.value1))
        try:
            return float(coordinate)
        except OverflowError as exc:
            raise ValueError("Calibration coordinate is outside the finite numeric range.") from exc

    def check(self, experiment, device, channels, parameters, axis):
        if (type(channels) is not int
                or (self.experiment, self.device, self.channels) != (experiment, device, channels)):
            raise ValueError("Calibration belongs to a different instrument configuration.")
        if isinstance(axis, dict):
            axis = Axis.from_document(axis)
        if not isinstance(axis, Axis) or (self.quantity, self.unit) != (axis.quantity, axis.unit):
            raise ValueError("Calibration quantity and unit must match the instrument axis.")
        if set(dict(self.conditions)) != set(parameters):
            raise ValueError("Calibration must bind the instrument's calibration parameters.")

    def applies_to(self, settings):
        return all(type(settings.get(key)) in (int, float) and settings[key] == value
                   for key, value in self.conditions)

    def document(self):
        return {
            "format": CALIBRATION_FORMAT,
            "mapping": "linear",
            "domain": [0, self.channels - 1],
            "experiment": self.experiment,
            "device": self.device,
            "channels": self.channels,
            "channel1": self.channel1,
            "value1": self.value1,
            "channel2": self.channel2,
            "value2": self.value2,
            "quantity": self.quantity,
            "unit": self.unit,
            "conditions": dict(self.conditions),
        }

    def save(self, path):
        with _export_stream(path) as stream:
            json.dump(self.document(), stream, indent=2, ensure_ascii=False)
            stream.write("\n")

    @classmethod
    def load(cls, path):
        return cls.from_document(json.loads(Path(path).read_text(encoding="utf-8-sig")))

    @classmethod
    def from_document(cls, document):
        if not isinstance(document, dict) or document.get("format") != CALIBRATION_FORMAT:
            raise ValueError("Expected a Nuclemu calibration in format " + CALIBRATION_FORMAT + ".")
        data = dict(document)
        del data["format"]
        mapping = data.pop("mapping", None)
        domain = data.pop("domain", None)
        if mapping != "linear" or type(domain) is not list or len(domain) != 2 or any(
                type(endpoint) is not int for endpoint in domain):
            raise ValueError("Calibration requires a linear mapping and an integer domain.")
        if not isinstance(data.get("conditions"), dict):
            raise ValueError("Calibration conditions must be an object.")
        data["conditions"] = tuple(data["conditions"].items())
        try:
            calibration = cls(**data)
        except TypeError as exc:
            raise ValueError("Invalid calibration fields.") from exc
        if domain != [0, calibration.channels - 1]:
            raise ValueError("Calibration domain must cover the full instrument range.")
        return calibration

def roi_centroid(counts, first, last):
    """Count-weighted channel over an inclusive ROI; None for an empty peak."""
    if not 0 <= first <= last < len(counts):
        raise ValueError("ROI must lie within the spectrum and have increasing channel bounds.")
    total = weighted = 0
    for channel in range(first, last + 1):
        count = counts[channel]
        total += count
        weighted += channel * count
    return weighted / total if total else None


def _add_windows(segments, records, tails=None):
    touched = []
    if tails is None:
        # One-shot consumers may append a preview to an existing product.
        # Live views retain their own index and do not scan past segments.
        tails = {tuple(s["readings"]): s for s in segments}
    for row in records:
        key = tuple(row.readings)
        previous = tails.get(key)
        if (previous is None or row.acquisition != previous["acquisition"]
                or row.origin != previous.get("origin")
                or (row.signal.document() if row.signal else None) != previous.get("signal")
                or row.settings != previous["settings"] or row.start_s != previous["end_s"]):
            segments.append({"acquisition": row.acquisition, "start_s": row.start_s,
                             "end_s": row.end_s, "settings": dict(row.settings),
                             "readings": {key: list(values) for key, values in row.readings.items()}})
            tails[key] = segments[-1]
            if row.origin is not None:
                segments[-1]["origin"] = row.origin
            if row.signal is not None:
                segments[-1]["signal"] = row.signal.document()
            touched.append(segments[-1])
        else:
            segment = previous
            touched.append(segment)
            segment["end_s"] = row.end_s
            for key, values in row.readings.items():
                for i, value in enumerate(values):
                    segment["readings"][key][i] += value
    return touched


def collect(experiment, records, seed):
    """Combine consecutive windows within one acquisition at unchanged settings."""
    segments = []
    _add_windows(segments, records, {})
    devices = {}
    for device in experiment.devices:
        info = {"kind": device.kind, "channels": device.channels,
                "axis": device.axis.document() if device.axis is not None else None,
                "unit": "count", "time_unit": "s"}
        if device.calibration_parameters:
            info["calibration_parameters"] = list(device.calibration_parameters)
        devices[device.id] = info
    return {"format": MEASUREMENT_FORMAT, "experiment": experiment.id, "seed": seed, "devices": devices,
            "segments": segments}


def _check_snapshot_product_binding(experiment, snapshot):
    device = next((d for d in experiment.devices if d.id == snapshot.device), None)
    if device is None:
        raise ValueError("Saved measurement belongs to another instrument")
    output = next(o for o in experiment.outputs if o.id == device.input)
    _check_snapshot_binding(snapshot, device, response=response_id(output.response))
    parts = chain(snapshot.segments, (part for window in snapshot.windows for part in window.parts))
    if any(not isinstance(row.signal, SignalBinding) or row.signal.input != device.input
           or device.id not in row.signal.consumers for row in parts):
        raise ValueError("Saved measurement signal input provenance does not match the instrument")


def snapshot_product(experiment, snapshot, seed):
    """Serialize one immutable instrument snapshot without sampling a model."""
    _check_snapshot_product_binding(experiment, snapshot)
    product = collect(experiment, snapshot.segments, seed)
    product["devices"] = {snapshot.device: product["devices"][snapshot.device]}
    product["snapshot"] = {"id": snapshot.id, "device": snapshot.device,
                           "acquisition": snapshot.acquisition,
                           "time_s": snapshot.time_s, "exposure_s": snapshot.exposure_s}
    if snapshot.source is not None:
        product["snapshot"]["source"] = snapshot.source
    if snapshot.window_prefix_exposure_s:
        product["window_prefix"] = dict(exposure_s=snapshot.window_prefix_exposure_s,
                                         counts=list(snapshot.window_prefix_counts))
    product["windows"] = [dict(device=w.device, number=w.number, acquisition=w.acquisition,
                               start_exposure_s=w.start_exposure_s, end_exposure_s=w.end_exposure_s,
                               counts=list(w.counts), complete=w.complete,
                               window_s=w.window_s,
                               parts=[dict(start_s=p.start_s, end_s=p.end_s, settings=dict(p.settings),
                                           readings={k:list(v) for k,v in p.readings.items()}, acquisition=p.acquisition,
                                           **({"origin": p.origin} if p.origin is not None else {}),
                                           **({"signal": p.signal.document()} if p.signal is not None else {}))
                                      for p in w.parts]) for w in snapshot.windows]
    return product


def round_document(info):
    """JSON-safe round metadata, deliberately without unsaved measurements."""
    def changes(items):
        return [dict(time_s=c.time_s, exposure_s=c.exposure_s, values=dict(c.values)) for c in items]
    return dict(device=info.device, acquisition=info.acquisition, start_s=info.start_s,
                end_s=info.end_s, exposure_s=info.exposure_s, status=info.status,
                initial_settings=dict(info.initial_settings), changes=changes(info.changes),
                random_stream=None if info.random_stream is None else dict(info.random_stream),
                loaded_exposure_s=info.loaded_exposure_s, loaded_source=info.loaded_source,
                initial_window_s=info.initial_window_s,
                window_changes=[dict(time_s=c.time_s, exposure_s=c.exposure_s, window_s=c.window_s,
                                     effective_exposure_s=c.effective_exposure_s) for c in info.window_changes],
                duration_s=info.duration_s, count_limit=info.count_limit, window_s=info.window_s,
                initial_outputs=dict(info.initial_outputs), output_changes=changes(info.output_changes),
                initial_duration_s=info.initial_duration_s, initial_count_limit=info.initial_count_limit,
                target_changes=[dict(time_s=c.time_s, exposure_s=c.exposure_s,
                                     duration_s=c.duration_s, count_limit=c.count_limit)
                                for c in info.target_changes])


def configuration_document(session):
    """Initial, effective and current configuration without sampling a model."""
    return dict(initial_settings={p.key: p.value(p.default) for p in session.experiment.parameters},
                initial_outputs={o.id: False for o in session.experiment.outputs},
                history=[dict(sequence=c.sequence, time_s=c.time_s, kind=c.kind, values=dict(c.values))
                         for c in session.configuration_history],
                settings=dict(session.settings), output_enabled=dict(session.output_enabled),
                time_s=session.time_s)


class MeasurementView:
    """A live product for one session. Callers treat its contents as read-only."""

    def __init__(self, session, seed=None):
        if seed is not None and seed != session.seed:
            raise ValueError("Measurement seed must match the session.")
        self._session = session
        self._next_record = 0
        self._tails = {}
        self._segment_indices = {}
        self._record_segments = []
        self.changed_start = 0
        self._product = collect(session.experiment, (), session.seed)

    def product(self):
        records = self._session.records
        if self._next_record < len(records):
            segments = self._product["segments"]
            old_length = len(segments)
            touched = _add_windows(segments, records[self._next_record:], self._tails)
            for i in range(old_length, len(segments)):
                self._segment_indices[id(segments[i])] = i
            self.changed_start = min(self._segment_indices[id(s)] for s in touched)
            self._record_segments.extend(self._segment_indices[id(s)] for s in touched)
            self._next_record = len(records)
        return self._product

    def changed_start_since(self, record_count):
        """Earliest segment touched after one client's completed-record cursor.

        Work scales with records new to that client, including updates consumed
        earlier by another client. The small index stores one integer per row.
        """
        self.product()
        if type(record_count) is not int or not 0 <= record_count <= self._next_record:
            raise ValueError("Measurement record cursor is outside this session")
        return min(self._record_segments[record_count:], default=len(self._product["segments"]))


def save_product(path, product, device=None, calibration=None):
    with _export_stream(path, newline="") as stream:
        write_product(stream, Path(path).suffix.lower().removeprefix("."), product, device, calibration)


def physical_row(axis, calibration, channel):
    """CSV fields for an axis document and a calibration applicable to this row."""
    return {
        "quantity": axis["quantity"] if axis is not None else "",
        "unit": axis["unit"] if axis is not None else "",
        "coordinate": calibration.coordinate(channel) if calibration is not None else "",
    }


def write_product(stream, format, product, device=None, calibration=None):
    """Write the same analysis product to a download or a local UTF-8 file."""
    if product.get("format") != MEASUREMENT_FORMAT:
        raise ValueError("Expected a Nuclemu measurement in format " + MEASUREMENT_FORMAT + ".")
    devices = product["devices"]
    if device is not None and device not in devices:
        raise ValueError(f"Unknown instrument: {device}")
    segments = product["segments"]
    if device is not None:
        segments = [dict(segment, readings={device: segment["readings"][device]})
                    for segment in segments if device in segment["readings"]]
    if not segments:
        raise ValueError("There is no completed exposure.")
    if calibration is not None:
        key = calibration.device
        if key not in devices or (device is not None and device != key):
            raise ValueError("Calibration does not match the selected instrument.")
        info = devices[key]
        calibration.check(product["experiment"], key, info["channels"],
                          info.get("calibration_parameters", ()), info["axis"])
    if format == "json":
        selected = dict(product, segments=segments)
        if device is not None:
            selected["devices"] = {device: devices[device]}
        if calibration is not None:
            field = "conditional_calibration" if calibration.conditions else "calibration"
            selected[field] = calibration.document()
        json.dump(selected, stream, indent=2, ensure_ascii=False)
        stream.write("\n")
        return
    if format != "csv":
        raise ValueError("Use .csv or .json for a measurement.")

    columns = ("format", "experiment", "device", "start_s", "end_s", "exposure_s", "settings",
               "channel", *PHYSICAL_COLUMNS, "counts", "acquisition")
    writer = csv.DictWriter(stream, fieldnames=columns)
    writer.writeheader()
    for segment in segments:
        common = dict(format=ANALYSIS_CSV_FORMAT, experiment=product["experiment"],
                      start_s=segment["start_s"], end_s=segment["end_s"],
                      exposure_s=segment["end_s"] - segment["start_s"],
                      settings=json.dumps(segment["settings"], sort_keys=True),
                      acquisition=segment.get("acquisition", ""))
        applicable = calibration if calibration is not None and calibration.applies_to(segment["settings"]) else None
        for key, counts in segment["readings"].items():
            axis = devices[key]["axis"]
            active = applicable if applicable is not None and key == applicable.device else None
            for channel, count in enumerate(counts):
                writer.writerow(dict(common, device=key, channel=channel, counts=count,
                                     **physical_row(axis, active, channel)))
