import csv
from io import StringIO
import json
from unittest.mock import patch

import pytest

from nuclemu.cli import main
from nuclemu.core import Axis, Device, Experiment, Parameter, SignalOutput
from nuclemu.exchange import bind_calibration, cache_calibration, capture_session, decode_measurement, export_item
from nuclemu.results import ANALYSIS_CSV_FORMAT, Calibration
from nuclemu.workbench import Workbench


def measure(settings, start, end, rng):
    counts = [0] * 4
    counts[settings["gain"]] = 1
    return {"detector": counts}


EXPERIMENT = Experiment(
    "gainlab", "Adjustable gain", "",
    (Parameter("gain", "Gain", "", 1, 1, 2, True),
     Parameter("foil", "Foil", "", 0, 0, 1, True)),
    (Device("mca", "spectrum", "MCA", 4, calibration_parameters=("gain",),
            input="detector", axis=Axis("velocity", "mm/s")),),
    measure,
    outputs=(SignalOutput("detector", "Detector", 4, response="gainlab"),),
)


@pytest.fixture
def calibrated_lab(tmp_path):
    lab = Workbench(definitions={EXPERIMENT.id: EXPERIMENT})
    lab.set_output("detector", True)
    for gain in (1, 2):
        if gain == 2:
            lab.clear()
        lab.configure({"gain": gain})
        lab.start(1)
        lab.advance(1)
    lab.select(0)  # Current gain is 2, selected acquisition used gain 1.
    calibration = lab.calibrate(0, -3, 3, 3)
    path = tmp_path / "velocity.json"
    lab.save_calibration(path)
    return lab, calibration, path


def test_cli_roi_and_segment_exports_respect_only_declared_settings(calibrated_lab, tmp_path, capsys):
    _, calibration, path = calibrated_lab
    csv_path = tmp_path / "mixed.csv"
    json_path = tmp_path / "mixed.json"
    with patch("nuclemu.cli.discover", return_value={EXPERIMENT.id: EXPERIMENT}):
        assert main([
            "run", EXPERIMENT.id, "--enable-output", "detector",
            "--step", "1,gain=1", "--step", "1,gain=2", "--step", "1,gain=1,foil=1",
            "--roi", "0:3", "--calibration", str(path),
            "--output", str(csv_path), "--output", str(json_path),
        ]) == 0
    output = capsys.readouterr().out
    assert output.count("coordinate=-1 mm/s") == 2
    assert output.count("channel axis retained") == 1
    with csv_path.open(encoding="utf-8", newline="") as stream:
        peaks = [row for row in csv.DictReader(stream) if row["counts"] == "1"]
    assert {p["format"] for p in peaks} == {ANALYSIS_CSV_FORMAT}
    assert [(p["channel"], p["quantity"], p["unit"], p["coordinate"]) for p in peaks] == [
        ("1", "velocity", "mm/s", "-1.0"), ("2", "velocity", "mm/s", ""),
        ("1", "velocity", "mm/s", "-1.0"),
    ]
    data = json.loads(json_path.read_text(encoding="utf-8"))
    assert data["format"] == "nuclemu.measurement/2"
    assert data["conditional_calibration"] == calibration.document()
    assert [s["settings"]["gain"] for s in data["segments"]] == [1, 2, 1]


def test_history_switch_restores_applicable_calibration(calibrated_lab):
    lab, _, path = calibrated_lab
    for index, coordinate in [(0, -1), (1, None), (0, -1)]:
        lab.select(index)
        assert lab.readout()["coordinate"] == coordinate
        assert (lab.active_calibration() is not None) == (coordinate is not None)
    lab.select(1)
    with pytest.raises(ValueError, match="selected spectrum"):
        lab.load_calibration(path)


def test_mixed_round_and_snapshot_keep_raw_centroid(calibrated_lab):
    lab, calibration, _ = calibrated_lab
    lab.select(None)
    lab.clear()
    lab.configure({"gain": 1})
    assert lab.observation().conditions == {"gain": 1}
    lab.start(2)
    lab.advance(1)
    lab.configure({"gain": 2})
    lab.advance(1)

    observation = lab.observation()
    assert observation.conditions is None
    assert observation.counts == (0, 1, 1, 0)
    assert observation.exposure_s == 2
    snapshot = lab.snapshot(cache=False)
    assert lab.observation(snapshot) == observation
    for reading in (lab.readout(), lab.readout_snapshot(snapshot, calibration=calibration)):
        assert reading["roi_counts"] == 2
        assert reading["centroid"] == 1.5
        assert reading["coordinate"] is None
        assert (reading["quantity"], reading["unit"]) == ("velocity", "mm/s")
    assert lab.active_calibration() is None
    with pytest.raises(ValueError, match="matching instrument settings"):
        lab.calibrate(0, -3, 3, 3)


@pytest.mark.parametrize("version", [1, 2])
def test_legacy_files_are_rejected_without_replacing_active_calibration(calibrated_lab, version):
    lab, calibration, path = calibrated_lab
    old = {"format": f"nuclemu.calibration/{version}", "unit": "MeV",
           "experiment": EXPERIMENT.id, "device": "mca", "channels": 4,
           "channel1": 0, "energy1": 0, "channel2": 3, "energy2": 6}
    if version == 2:
        old["conditions"] = {"gain": 1}
    path.write_text(json.dumps(old), encoding="utf-8")
    with pytest.raises(ValueError, match="nuclemu.calibration/3"):
        lab.load_calibration(path)
    assert lab.active_calibration() is calibration


def test_cli_four_points_use_instrument_native_units(tmp_path):
    path = tmp_path / "native.json"
    with patch("nuclemu.cli.discover", return_value={EXPERIMENT.id: EXPERIMENT}):
        assert main([
            "calibrate", EXPERIMENT.id, "--points", "0", "-5", "3", "5",
            "--set", "gain=2", "--output", str(path),
        ]) == 0
    calibration = Calibration.load(path)
    assert (calibration.quantity, calibration.unit) == ("velocity", "mm/s")
    assert calibration.coordinate(0) == -5
    assert calibration.coordinate(3) == 5
    assert calibration.conditions == (("gain", 2),)


@pytest.mark.parametrize("format", ["csv", "json"])
def test_native_calibration_round_trips_a_saved_measurement(calibrated_lab, format):
    lab, calibration, _ = calibrated_lab
    lab.select(None)
    lab.clear()
    lab.configure({"gain": 1})
    lab.start(1)
    lab.advance(1)
    snapshot = lab.snapshot()

    package = capture_session(lab.session)
    measurement = next(item for item in package["items"] if item["kind"] == "measurement")
    bind_calibration(package, measurement["id"], cache_calibration(package, calibration))
    data = export_item(package, measurement["id"], format)
    if format == "csv":
        metadata, body = data.decode("utf-8").split("\n", 1)
        assert json.loads(metadata[2:])["format"] == "nuclemu.item/2"
        row = next(row for row in csv.DictReader(StringIO(body)) if row["counts"] == "1")
        assert (row["channel"], row["quantity"], row["unit"], row["coordinate"]) == (
            "1", "velocity", "mm/s", "-1.0",
        )
    decoded = decode_measurement(data, EXPERIMENT, "mca")
    assert decoded.snapshot.counts == snapshot.counts
    assert decoded.calibration == calibration
