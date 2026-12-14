"""Versioned exchange with signed physical coordinates and explicit provenance."""

from contextlib import closing
from copy import deepcopy
import csv
from dataclasses import replace
from hashlib import sha256
from io import BytesIO, StringIO
import json
import sqlite3
from zipfile import ZipFile

import pytest

from nuclemu.core import Axis, Device, Experiment, Parameter, Session, SignalOutput
from nuclemu.exchange import (
    bind_calibration, cache_calibration, capture_session, decode_measurement,
    decode_measurements, export_item, import_item, link_measurements, load_item,
    load_package, package_bytes, reopen_session, save_package, validate_document,
)
from nuclemu.experiments.counting import EXPERIMENT as COUNTING
from nuclemu.results import Calibration, snapshot_product
from nuclemu.workbench import Workbench


def course(*, axis=Axis("velocity", "mm/s"), response="response/1", signal="detector"):
    return Experiment(
        "native-exchange", "Velocity spectrometer", "Measure velocity",
        (Parameter("setting", "Setting", "", 0, 0, 2),),
        (Device("a", "spectrum", "A", 4, ("setting",), input=signal, axis=axis),
         Device("b", "spectrum", "B", 4, ("setting",), input=signal, axis=axis)),
        lambda settings, start, end, rng: {
            signal: tuple(round(2 * (end - start)) * channel for channel in (1, 2, 3, 4)),
        },
        outputs=(SignalOutput(signal, "Detector", 4, response=response),),
    )


def observed(experiment, *, mixed=False, grouped=False):
    session = Session(experiment)
    session.set_output(experiment.outputs[0].id, True)
    session.start(device="a", window_s=1)
    if grouped:
        session.start(device="b", window_s=1)
    session.advance(0.5)
    if mixed:
        session.configure({"setting": 1})
    session.advance(0.5)
    session.snapshot("a")
    if grouped:
        session.snapshot("b")
    return capture_session(session)


def csv_rows(data):
    return list(csv.DictReader(StringIO(data.decode("utf-8").split("\n", 1)[1])))


def zip_database(manifest, data):
    package = BytesIO()
    with ZipFile(package, "w") as archive:
        archive.writestr("manifest.json", json.dumps(dict(manifest, sha256=sha256(data).hexdigest())))
        archive.writestr("experiment.sqlite3", data)
    return package.getvalue()


@pytest.mark.parametrize("windowed", [True, False])
def test_signed_axis_survives_each_reimportable_csv_layout(windowed):
    experiment = course()
    doc = observed(experiment)
    identity = doc["items"][0]["id"]
    if not windowed:
        doc["items"][0]["document"].pop("windows")
    calibration = Calibration(experiment.id, "a", 4, 0, -5, 3, 5,
                              quantity="velocity", unit="mm/s", conditions=(("setting", 0),))
    bind_calibration(doc, identity, cache_calibration(doc, calibration))
    data = export_item(doc, identity, "csv")
    rows = csv_rows(data)
    assert {(row["quantity"], row["unit"]) for row in rows} == {("velocity", "mm/s")}
    assert [float(row["coordinate"]) for row in rows] == pytest.approx([-5, -5/3, 5/3, 5])
    assert load_item(data)["items"] == doc["items"]
    assert decode_measurement(data, experiment, "a").calibration == calibration
    with pytest.raises(ValueError, match="axis"):
        load_item(data.replace(b",velocity,mm/s,", b",velocity,cm/s,", 1))


def test_mixed_conditions_preserve_channels_and_reject_binding():
    experiment = course()
    doc = observed(experiment, mixed=True)
    identity = doc["items"][0]["id"]
    calibration = Calibration(experiment.id, "a", 4, 0, -5, 3, 5,
                              quantity="velocity", unit="mm/s", conditions=(("setting", 0),))
    calibration_id = cache_calibration(doc, calibration)
    with pytest.raises(ValueError, match="settings"):
        bind_calibration(doc, identity, calibration_id)
    rows = csv_rows(export_item(doc, identity, "csv"))
    assert [(row["channel"], row["counts"]) for row in rows] == [("0", "2"), ("1", "4"), ("2", "6"), ("3", "8")]
    assert {(row["quantity"], row["unit"], row["coordinate"]) for row in rows} == {("velocity", "mm/s", "")}
    assert "calibration_id" not in doc["items"][0]


@pytest.mark.parametrize("target", [course(response="response/2"), course(signal="different-input")])
def test_archived_response_is_retained_for_records_and_required_for_continuation(target):
    source = observed(course(), grouped=True)
    identity = link_measurements(source, [item["id"] for item in source["items"]], members=("a", "b"))
    target_doc = capture_session(Session(target))
    imported = import_item(target_doc, source, identity)
    target_doc = load_package(package_bytes(target_doc))
    response = f"sha256:{sha256(b'response/1').hexdigest()}"
    assert target_doc["items"][0]["response_context"] == {"input": "detector", "response": response}
    decoded = decode_measurements(target_doc, target, ("a", "b"), imported, purpose="record")
    assert [record.snapshot.counts for record in decoded] == [(2, 4, 6, 8), (2, 4, 6, 8)]
    assert all(record.snapshot.segments[0].signal.consumers == ("a", "b") for record in decoded)
    assert all(record.snapshot.response == response for record in decoded)
    with pytest.raises(ValueError, match="input or response"):
        decode_measurements(target_doc, target, ("a", "b"), imported)
    with pytest.raises(ValueError, match="input or response"):
        decode_measurement(source, target, "a", identity)
    with pytest.raises(ValueError, match="output bindings"):
        reopen_session(source, target)
    assert reopen_session(target_doc, target).snapshots == ()


@pytest.mark.parametrize("decoded", [False, True], ids=("native", "decoded"))
@pytest.mark.parametrize(("target", "error"), [
    (course(axis=Axis("energy", "keV")), "axis"),
    (course(response="response/2"), "response"),
])
def test_direct_snapshot_boundaries_keep_source_contract_and_reject_atomic_replacement(decoded, target, error):
    original = course()
    source = Session(original, seed=187)
    source.set_output("detector", True)
    source.start_group(("a", "b"))
    source.advance(1)
    first, second = source.snapshot_group(("a", "b"))
    response = f"sha256:{sha256(b'response/1').hexdigest()}"
    assert source.snapshots == (first, second)
    assert source.snapshot("b", cache=False).response == response
    request = source.begin_clear("b")
    cleared = source.finish_clear("b", request.token, "save")
    assert (cleared.axis, cleared.response) == (Axis("velocity", "mm/s"), response)
    doc = load_package(package_bytes(capture_session(source)))
    assert reopen_session(doc, original).snapshots == source.snapshots
    snapshot = decode_measurement(doc, original, "b", doc["items"][1]["id"]).snapshot if decoded else second
    assert (snapshot.axis, snapshot.response) == (Axis("velocity", "mm/s"), response)

    work = Workbench(definitions={target.id: target}, seed=187)
    work.bind_device("b")
    receiver = work.session
    receiver.set_output("detector", True)
    receiver.start_group(("a", "b"))
    receiver.advance(1.25)
    valid_a = receiver.snapshot("a", cache=False)

    def state():
        return (receiver.time_s, receiver.instrument("a"), receiver.instrument("b"), receiver.rounds,
                tuple(receiver.records), receiver.snapshots, receiver._rng.getstate())

    before = state()
    receiver_doc = capture_session(receiver, additional_snapshots=(replace(valid_a, id=snapshot.id),))
    for invalid in (
        lambda: receiver.load_measurement("b", snapshot, overwrite=True),
        lambda: receiver.load_measurements(("a", "b"), (valid_a, snapshot), overwrite=True),
        lambda: receiver.cache_snapshots(("a", "b"), (valid_a, snapshot), writer=lambda _: pytest.fail("published")),
        lambda: Session.reopen(target, seed=187, settings=source.settings, time_s=source.time_s,
                               rounds=source.rounds, snapshots=(snapshot,), random_stream=source.random_stream),
        lambda: snapshot_product(target, snapshot, receiver.seed),
        lambda: capture_session(receiver, additional_snapshots=(snapshot,)),
        lambda: capture_session(receiver, receiver_doc, additional_snapshots=(snapshot,)),
    ):
        with pytest.raises(ValueError, match=error):
            invalid()
        assert state() == before

    if error == "axis":
        with pytest.raises(ValueError, match="axis"):
            work.observation(snapshot)
    else:
        record = decode_measurement(doc, target, "b", doc["items"][1]["id"], purpose="record")
        assert record.snapshot.response == response
        assert work.observation(record.snapshot).counts == (2, 4, 6, 8)
        with pytest.raises(ValueError, match="response"):
            receiver.load_measurement("b", record.snapshot, overwrite=True)
        with pytest.raises(ValueError, match="response"):
            snapshot_product(target, record.snapshot, receiver.seed)
    assert state() == before


@pytest.mark.parametrize("bad_response", ["response/1", "sha256:" + "F" * 64, "sha256:" + "0" * 63, None])
def test_response_identifiers_must_be_canonical_in_definition_and_imported_context(bad_response):
    source = observed(course())
    invalid_definition = deepcopy(source)
    invalid_definition["definition"]["outputs"][0]["response"] = bad_response
    with pytest.raises(ValueError, match="output contract"):
        validate_document(invalid_definition)

    target = capture_session(Session(course(response="response/2")))
    import_item(target, source, source["items"][0]["id"])
    target["items"][0]["response_context"]["response"] = bad_response
    with pytest.raises(ValueError, match="response contract"):
        validate_document(target)


@pytest.mark.parametrize("axis", [Axis("velocity", "cm/s"), Axis("energy", "mm/s")])
def test_axis_mismatch_cannot_change_records_or_replace_a_file(tmp_path, axis):
    source = observed(course())
    identity = source["items"][0]["id"]
    target = course(axis=axis)
    target_doc = capture_session(Session(target))
    before = deepcopy(target_doc)
    with pytest.raises(ValueError, match="axis"):
        import_item(target_doc, source, identity)
    assert target_doc == before
    with pytest.raises(ValueError, match="axis"):
        decode_measurement(source, target, "a", purpose="record")
    with pytest.raises(ValueError, match="axis"):
        reopen_session(source, target)

    path = tmp_path / "existing.nuclemu"
    save_package(path, source)
    existing = path.read_bytes()
    del source["items"][0]["document"]["devices"]["a"]["axis"]
    with pytest.raises(ValueError):
        save_package(path, source)
    assert path.read_bytes() == existing


def test_old_sqlite_versions_cannot_bypass_the_manifest():
    doc = observed(course())
    with ZipFile(BytesIO(package_bytes(doc))) as original:
        manifest = json.loads(original.read("manifest.json"))
        assert (manifest["format"], manifest["version"], manifest["schema"]) == (
            "nuclemu.package/2", 2, "nuclemu.experiment/2")
        current = original.read("experiment.sqlite3")
        with closing(sqlite3.connect(":memory:")) as db:
            db.deserialize(current)
            assert db.execute("PRAGMA user_version").fetchone() == (2,)
            db.execute("PRAGMA user_version=1")
            old = db.serialize()
    for source in (old, current):
        with pytest.raises(ValueError, match="bare SQLite"):
            load_package(source)
    with pytest.raises(ValueError, match="database version"):
        load_package(zip_database(manifest, old))


@pytest.mark.parametrize("analysis", [
    None,
    {"a": []},
    {"unknown": {}},
    {"a": {"energy_axis": True}},
    {"a": {"unknown": True}},
    {"a": {"physical_axis": "false"}},
    {"a": {"rate_axis": 1}},
    {"a": {"roi": [False, 90000]}},
    {"a": {"roi": [0, 4]}},
    {"a": {"roi": [1, 0]}},
    {"a": {"roi": [-1, 3]}},
    {"a": {"roi": [0, 3.0]}},
    {"a": {"roi": [0]}},
    {"a": {"unresolved": []}},
    {"a": {"unresolved": {"roi": 0}}},
    {"a": {"unresolved": {"selected": False}}},
    {"a": {"unresolved": {"reference": -1}}},
    {"a": {"unresolved": {"background": 1.0}}},
    {"a": {"unresolved": {"background": "missing"}}},
])
def test_malformed_analysis_is_rejected_on_validation_save_and_read(analysis):
    doc = observed(course())
    archive_bytes = package_bytes(doc)
    doc["analysis"] = analysis
    for check in (validate_document, package_bytes):
        with pytest.raises(ValueError, match="[Aa]nalysis"):
            check(doc)

    with ZipFile(BytesIO(archive_bytes)) as archive:
        manifest = json.loads(archive.read("manifest.json"))
        data = archive.read("experiment.sqlite3")
    with closing(sqlite3.connect(":memory:")) as db:
        db.deserialize(data)
        with db:
            header = json.loads(db.execute("SELECT data FROM manifest").fetchone()[0])
            header["analysis"] = analysis
            db.execute("UPDATE manifest SET data = ?", (json.dumps(header),))
        invalid = zip_database(manifest, db.serialize())
    with pytest.raises(ValueError, match="[Aa]nalysis"):
        load_package(invalid)


def test_analysis_round_trips_optional_fields_and_saved_or_unresolved_references():
    doc = observed(course(), mixed=True, grouped=True)
    del doc["analysis"]
    assert load_package(package_bytes(doc)) == doc

    saved, other_device = (item["id"] for item in doc["items"])
    analysis = {
        "a": {"roi": [0, 3], "physical_axis": False, "rate_axis": True,
              "selected": saved, "reference": None, "background": saved,
              "unresolved": {"reference": 7, "background": saved}},
        "b": {},
    }
    doc["analysis"] = analysis
    assert load_package(package_bytes(doc)) == doc

    for changes in ({"selected": other_device}, {"unresolved": {"selected": 0}},
                    {"unresolved": {"background": other_device}}):
        invalid = dict(doc, analysis={"a": dict(analysis["a"], **changes)})
        with pytest.raises(ValueError, match="[Aa]nalysis"):
            validate_document(invalid)

    counter = capture_session(Session(COUNTING), analysis={"counter": {"roi": [0, 0], "rate_axis": True}})
    assert load_package(package_bytes(counter)) == counter


def test_missing_response_or_signal_is_rejected_and_reopen_does_not_sample():
    experiment = course()
    source = observed(experiment)
    broken = deepcopy(source)
    broken["items"][0].pop("response_context")
    with pytest.raises(ValueError, match="explicit input and response"):
        decode_measurement(broken, experiment, "a")
    broken = deepcopy(source)
    broken["items"][0]["document"]["segments"][0].pop("signal")
    with pytest.raises(ValueError, match="signal input provenance"):
        decode_measurement(broken, experiment, "a")

    def fail(*args):
        raise AssertionError("Reopening must not sample the model")

    reopened = reopen_session(load_package(package_bytes(source)), replace(experiment, model=fail))
    assert not reopened.running
    assert reopened.snapshots[0].counts == (2, 4, 6, 8)
