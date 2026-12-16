"""Keep MOSS round-trip spectra in phase channels at every calibration boundary."""

from base64 import b64encode
from copy import deepcopy
import csv
from io import StringIO
import json
from unittest.mock import patch

import pytest

from nuclemu.cli import main
from nuclemu.exchange import (
    bind_calibration, decode_measurement, export_item, import_item, load_item, load_package, package_bytes,
)
from nuclemu.experiments.mossbauer import EXPERIMENT, SPECTRUM_OUTPUT
from nuclemu.results import Calibration
from nuclemu.web_session import Application


CONDITIONS = {"drive_mode": 0, "velocity_max_mm_s": 8.0}
SINGLE_POINTS = (85.472, -5.312, 425.058, 5.312)
ROUND_POINTS = (0, -7.96875, 255, 7.96875)
ROUND_ERROR = "round-trip"


def calibration_document(points=SINGLE_POINTS, **conditions):
    calibration = Calibration("mossbauer", "mca", 512, *points, quantity="velocity", unit="mm/s",
                              conditions=CONDITIONS.items())
    return dict(calibration.document(), conditions=CONDITIONS | conditions)


def run_args():
    return ["run", "mossbauer", "--seed", "187", "--enable-output", SPECTRUM_OUTPUT,
            "--set", "source_mode=1", "--set", "absorber=1"]


def test_external_velocity_axis_with_drive_mode_still_accepts_a_linear_calibration():
    calibration = Calibration("teacher-velocity", "mca", 512, *ROUND_POINTS, quantity="velocity", unit="mm/s",
                              conditions=(("drive_mode", 1),))
    decoded = Calibration.from_document(calibration.document())
    decoded.check("teacher-velocity", "mca", 512, ("drive_mode",), {"quantity": "velocity", "unit": "mm/s"})
    assert decoded.coordinate(511) == 23.96875


def test_cli_rejects_round_trip_creation_and_loading_before_writing(tmp_path, capsys):
    destination = tmp_path / "retained.json"
    original = json.dumps(calibration_document()).encode()
    destination.write_bytes(original)
    with pytest.raises(SystemExit) as error:
        main(["calibrate", "mossbauer", "--set", "drive_mode=1", "--points",
              *map(str, ROUND_POINTS), "--output", str(destination)])
    assert error.value.code == 2
    assert ROUND_ERROR in capsys.readouterr().err
    assert destination.read_bytes() == original

    old_calibration = tmp_path / "old.json"
    old_calibration.write_text(json.dumps(calibration_document(ROUND_POINTS, drive_mode=1)), encoding="utf-8")
    csv_path, package = tmp_path / "new.csv", tmp_path / "new.nuclemu"
    with pytest.raises(SystemExit) as error:
        main(run_args() + ["--duration", "1", "--set", "drive_mode=1", "--calibration", str(old_calibration),
                           "--output", str(destination), "--output", str(csv_path), "--package", str(package)])
    assert error.value.code == 2
    assert ROUND_ERROR in capsys.readouterr().err
    assert destination.read_bytes() == original
    assert not csv_path.exists()
    assert not package.exists()


@pytest.fixture
def two_pass_package(tmp_path, capsys):
    path = tmp_path / "single.json"
    assert main(["calibrate", "mossbauer", "--points", *map(str, SINGLE_POINTS), "--output", str(path)]) == 0
    calibration = Calibration.load(path)
    assert calibration.document() == calibration_document()
    csv_path, measurements, package = (tmp_path / name for name in ("runs.csv", "runs.json", "runs.nuclemu"))
    assert main(run_args() + ["--step", "1,drive_mode=0", "--step", "1,drive_mode=1", "--roi", "511:511",
                              "--calibration", str(path), "--output", str(csv_path), "--output", str(measurements),
                              "--package", str(package)]) == 0
    message = capsys.readouterr().out
    assert message.count("coordinate=") == 1
    assert "channel axis retained" in message
    with csv_path.open(encoding="utf-8", newline="") as stream:
        rows = list(csv.DictReader(stream))
    for mode in (0, 1):
        selected = rows[mode * 512:(mode + 1) * 512]
        assert [row["channel"] for row in selected] == list(map(str, range(512)))
        assert all(row["quantity"] == "velocity" and row["unit"] == "mm/s" for row in selected)
        assert all(bool(row["coordinate"]) == (mode == 0) for row in selected)
    doc = load_package(package)
    data = json.loads(measurements.read_text(encoding="utf-8"))
    assert data["conditional_calibration"] == calibration.document()
    assert [s["settings"]["drive_mode"] for s in data["segments"]] == [0, 1]
    single, round_trip = (item for item in doc["items"] if item["kind"] == "measurement")
    assert single["calibration_id"] and not round_trip.get("calibration_id")
    return package, doc, single, round_trip, calibration


def test_web_and_exchange_preserve_history_and_unscaled_round_trip(two_pass_package, tmp_path):
    package, doc, single, round_trip, calibration = two_pass_package
    app = Application({EXPERIMENT.id: EXPERIMENT}, tmp_path, lambda: 0)
    reopened = app.request("/api/open_package", {"file": b64encode(package.read_bytes()).decode()})
    assert reopened["output_enabled"] == {SPECTRUM_OUTPUT: False}
    assert reopened["gates"] == {"mca": False}

    def action(name, **fields):
        return app.request("/api/action", dict(session=reopened["id"], action=name, **fields))

    for item, expected in ((round_trip, None), (single, calibration)):
        identity = item["id"]
        state = action("select", device="mca", item_id=identity)
        counts = item["document"]["segments"][0]["readings"]["mca"]
        assert len(counts) == 512 and tuple(state["selected_observation"]["counts"]) == tuple(counts)
        assert state["calibration"] == (expected.document() if expected is not None else None)
        roi = action("calculate_roi", device="mca", roi=[511, 511], roi_context=state["roi_context"])
        assert roi["roi_result"]["readout"]["coordinate"] == (expected.coordinate(511) if expected else None)
        for format in ("csv", "json"):
            data = export_item(doc, identity, format)
            if format == "csv":
                _, body = data.decode().split("\n", 1)
                rows = list(csv.DictReader(StringIO(body)))
                assert len(rows) == 512 and all(bool(row["coordinate"]) == (expected is not None) for row in rows)
            bundle = load_item(data)
            target = deepcopy(doc)
            imported = import_item(target, bundle, identity)
            result = decode_measurement(target, EXPERIMENT, "mca", imported)
            assert result.snapshot.counts == tuple(counts)
            assert result.calibration == expected


def test_web_direct_round_trip_calibration_attempts_do_not_mutate_live_state(tmp_path):
    app = Application({EXPERIMENT.id: EXPERIMENT}, tmp_path, lambda: 0)
    opened = app.open({"experiment": EXPERIMENT.id, "seed": 187})

    def action(name, **fields):
        return app.request("/api/action", dict(session=opened["id"], action=name, device="mca", **fields))

    single = action("calibrate", points=SINGLE_POINTS, calibration_context=opened["calibration_context"])
    state = action("configure", values={"drive_mode": 1})
    assert state["calibration"] is None
    context = state["calibration_context"]
    for operation, data, message in (
        ("calibrate", {"points": ROUND_POINTS}, ROUND_ERROR),
        ("load_calibration", {"calibration": calibration_document(ROUND_POINTS, drive_mode=1)}, ROUND_ERROR),
        ("load_calibration", {"calibration": single["calibration"]}, "selected spectrum's settings"),
    ):
        with pytest.raises(ValueError, match=message):
            action(operation, calibration_context=context, **data)
        assert app.state(opened["id"]) == state
        assert app.lab.work.lab.calibrations["mca"].document() == single["calibration"]


def test_invalid_legacy_bindings_fail_before_mutation_or_export(two_pass_package, tmp_path):
    _, doc, single, round_trip, _ = two_pass_package
    original = deepcopy(doc)
    with pytest.raises(ValueError, match="does not apply"):
        bind_calibration(doc, round_trip["id"], single["calibration_id"])
    assert doc == original

    invalid = deepcopy(doc)
    old_calibration = next(item for item in invalid["items"] if item["kind"] == "calibration")
    old_calibration["document"] = calibration_document(ROUND_POINTS, drive_mode=1)
    old_round_trip = next(item for item in invalid["items"] if item["id"] == round_trip["id"])
    with pytest.raises(ValueError, match=ROUND_ERROR):
        bind_calibration(invalid, old_round_trip["id"], old_calibration["id"])
    assert not old_round_trip.get("calibration_id")
    old_round_trip["calibration_id"] = old_calibration["id"]
    old_single = next(item for item in invalid["items"] if item["id"] == single["id"])
    old_single.pop("calibration_id")
    target = deepcopy(invalid)

    raw_bundle = json.loads(export_item(doc, round_trip["id"], "json"))
    raw_bundle["items"] = [old_round_trip, old_calibration]
    with pytest.raises(ValueError, match=ROUND_ERROR):
        load_item(json.dumps(raw_bundle).encode())
    raw_header, raw_rows = export_item(doc, round_trip["id"], "csv").decode().split("\n", 1)
    header = json.loads(raw_header[2:])
    header["items"][0]["calibration_id"] = old_calibration["id"]
    header["items"].append(old_calibration)
    reader = csv.DictReader(StringIO(raw_rows))
    wrong_csv = StringIO()
    wrong_csv.write("# " + json.dumps(header) + "\n")
    writer = csv.DictWriter(wrong_csv, fieldnames=reader.fieldnames)
    writer.writeheader()
    for row in reader:
        writer.writerow(dict(row, coordinate=-7.96875 + int(row["channel"]) / 16))
    with pytest.raises(ValueError, match=ROUND_ERROR):
        load_item(wrong_csv.getvalue().encode())
    with pytest.raises(ValueError, match=ROUND_ERROR):
        import_item(doc, raw_bundle, round_trip["id"])
    assert doc == original
    for format in ("csv", "json"):
        with pytest.raises(ValueError, match=ROUND_ERROR):
            export_item(invalid, round_trip["id"], format)
    assert invalid == target

    # A package written before the guard has valid ZIP/SQLite structure and checksums.
    with patch("nuclemu.exchange.validate_document"):
        old_package = package_bytes(invalid)
    with pytest.raises(ValueError, match=ROUND_ERROR):
        load_package(old_package)
    app = Application({EXPERIMENT.id: EXPERIMENT}, tmp_path, lambda: 0)
    with pytest.raises(ValueError, match=ROUND_ERROR):
        app.request("/api/open_package", {"file": b64encode(old_package).decode()})
    assert app.state() is None
