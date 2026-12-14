"""Physics, calibration and exchange through the COMP course's public interfaces."""

import json
from math import cos, exp, radians, sin, sqrt
import os
from pathlib import Path
import subprocess
import sys

import pytest

from nuclemu.catalog import describe, discover
from nuclemu.core import Session
from nuclemu.exchange import (
    capture_session, decode_measurement, export_item, import_item, load_item,
    load_package, package_download, reopen_session,
)
from nuclemu.experiments.compton import EXPERIMENT
from nuclemu.responses import response_id
from nuclemu.results import Calibration, roi_centroid
from nuclemu.web_session import Application


ROOT = Path(__file__).resolve().parents[1]
ANGLES = (20, 30, 45, 60, 75, 90, 105, 120, 135)
REFERENCE_LINES = (0.1221, 0.5110, 0.6617)
REFERENCE_ROIS = ((94, 150), (455, 565), (600, 724))
RESPONSE = (
    "0.6617 MeV 单次康普顿散射 Klein-Nishina 有效模型（v1）；含 0.001 MeV/道量化、"
    "√E 标度高斯分辨、全能峰相对效率曲线与平滑连续本底，不模拟死时间与多次散射。"
)


def session_at(seed, **settings):
    session = Session(EXPERIMENT, seed=seed)
    session.configure(settings)
    session.set_output("compton_detector", True)
    return session


def spectrum(exposure, seed, **settings):
    session = session_at(seed, **settings)
    session.start(exposure, device="mca")
    session.advance(exposure)
    return session.instrument("mca").counts


def cli(*args):
    response = subprocess.run(
        [sys.executable, "-m", "nuclemu", *map(str, args)], cwd=ROOT,
        env=dict(os.environ, PYTHONIOENCODING="utf-8"),
        text=True, encoding="utf-8", capture_output=True, timeout=30,
    )
    assert response.returncode == 0, response.stderr
    return response.stdout


def test_catalogue_and_signal_contract():
    definitions = discover()
    assert definitions["compton"] is EXPERIMENT
    assert {"alpha", "beta", "counting"} <= definitions.keys()
    entry = describe(EXPERIMENT)
    assert (entry["title"], entry["short_code"]) == ("康普顿散射", "COMP")
    assert dict(Session(EXPERIMENT).settings) == {
        "source_mode": 0, "target_present": 0, "scattering_angle_deg": 30,
    }
    assert [(part["id"], part["illustration"]) for part in entry["components"]] == [
        ("source", "source"), ("target", "foil"), ("detector", "silicon"), ("mca", "mca"),
    ]
    device, = entry["devices"]
    assert (device["id"], device["kind"], device["channels"], device["input"]) == (
        "mca", "spectrum", 1024, "compton_detector",
    )
    assert device["calibration_parameters"] == ()
    assert device["axis"] == {"quantity": "energy", "unit": "MeV"}
    assert entry["outputs"] == [{
        "id": "compton_detector", "label": "NaI(Tl) 探测器幅度输出",
        "channels": 1024, "unit": "count", "time_unit": "s", "response": response_id(RESPONSE),
    }]
    assert EXPERIMENT.outputs[0].response == RESPONSE
    listing = cli("list")
    for name in ("alpha", "beta", "compton", "counting"):
        assert f"{name}:" in listing
    assert f"response: {response_id(RESPONSE)}" in cli("list", "compton")


def test_reference_source_calibration_and_cli_reproduction(tmp_path):
    exposure = 300
    reference = spectrum(exposure, 42, source_mode=2, target_present=0, scattering_angle_deg=20)
    assert reference == spectrum(exposure, 42, source_mode=2, target_present=1, scattering_angle_deg=135)
    centroids = [roi_centroid(reference, *roi) for roi in REFERENCE_ROIS]
    assert centroids == pytest.approx([energy * 1000 for energy in REFERENCE_LINES], abs=1)
    weights = [exp(-channel / 350) for channel in range(1024)]
    background_scale = 6 * exposure / sum(weights)
    for energy, (first, last), centroid in zip(REFERENCE_LINES, REFERENCE_ROIS, centroids):
        net = [reference[channel] - background_scale * weights[channel]
               for channel in range(first, last + 1)]
        assert sum(net) / exposure == pytest.approx(30, abs=1.6)
        variance = sum(count * (channel - centroid)**2
                       for channel, count in enumerate(net, start=first)) / sum(net)
        assert sqrt(variance) == pytest.approx(18 * sqrt(energy / 0.6617), rel=0.05)

    calibration_path = tmp_path / "calibration.json"
    cli("calibrate", "compton", "--device", "mca", "--set", "source_mode=2", "--points",
        centroids[0], REFERENCE_LINES[0], centroids[2], REFERENCE_LINES[2], "--output", calibration_path)
    calibration = Calibration.load(calibration_path)
    assert calibration.conditions == ()
    assert calibration.coordinate(centroids[1]) == pytest.approx(REFERENCE_LINES[1], abs=0.001)

    path = tmp_path / "reference.json"
    output = cli("run", "compton", "--seed", 42, "--enable-output", "compton_detector",
                 "--set", "source_mode=2", "--set", "target_present=1", "--set", "scattering_angle_deg=135",
                 "--duration", exposure, "--device", "spectrum:mca", "--roi", "455:565",
                 "--calibration", calibration_path, "--output", path)
    saved = json.loads(path.read_text(encoding="utf-8"))
    assert saved["calibration"]["format"] == "nuclemu.calibration/3"
    assert saved["calibration"]["unit"] == "MeV"
    assert saved["devices"]["mca"]["axis"] == {"quantity": "energy", "unit": "MeV"}
    assert saved["segments"][0]["readings"]["mca"] == list(reference)
    measured_mev = float(output.split("coordinate=")[1].split()[0])
    assert measured_mev == pytest.approx(REFERENCE_LINES[1], abs=0.001)


@pytest.mark.parametrize(("mode", "expected_rate"), [(0, 6.0), (1, 8.0)])
def test_continuum_has_expected_total_and_energy_shape(mode, expected_rate):
    exposure = 3000
    counts = spectrum(exposure, 24, source_mode=mode, target_present=0, scattering_angle_deg=20)
    assert counts == spectrum(exposure, 24, source_mode=mode, target_present=0, scattering_angle_deg=135)
    if mode == 0:
        assert counts == spectrum(exposure, 24, source_mode=0, target_present=1)
    expected_total = expected_rate * exposure
    assert sum(counts) == pytest.approx(expected_total, abs=5 * sqrt(expected_total))
    weights = [exp(-channel / 350) for channel in range(1024)]
    total_weight = sum(weights)
    for first in range(0, 1024, 64):
        last = first + 64
        expected = expected_total * sum(weights[first:last]) / total_weight
        assert sum(counts[first:last]) == pytest.approx(expected, abs=5 * sqrt(expected))


@pytest.fixture(scope="module")
def corrected_scan():
    background_time, sample_time = 2400, 1200
    background = spectrum(background_time, 901, source_mode=1, target_present=0)
    scan = {}
    for angle in ANGLES:
        theta = radians(angle)
        ratio = 1 / (1 + 0.6617 / 0.5110 * (1 - cos(theta)))
        energy = 0.6617 * ratio
        expected_kn = 79.408 * ratio**2 / 2 * (ratio + 1 / ratio - sin(theta)**2)
        efficiency = 0.15 + 0.85 * exp(-2.1 * energy)
        sigma_channels = 18 * sqrt(ratio)
        centre, half_width = round(1000 * energy), round(4 * sigma_channels)
        first, last = centre - half_width, centre + half_width
        counts = spectrum(sample_time, 900 + angle, source_mode=1,
                          target_present=1, scattering_angle_deg=angle)
        net = (sum(counts[first:last + 1]) / sample_time
               - sum(background[first:last + 1]) / background_time)
        scan[angle] = (energy, expected_kn, roi_centroid(counts, first, last) / 1000, net / efficiency)
    return scan


@pytest.mark.parametrize("angle", ANGLES)
def test_scattering_peak_and_efficiency_corrected_angular_distribution(angle, corrected_scan):
    energy, expected_kn, centroid, corrected_rate = corrected_scan[angle]
    _, normalization_kn, _, normalization_rate = corrected_scan[20]
    assert centroid == pytest.approx(energy, abs=0.001)
    assert corrected_rate == pytest.approx(2 * expected_kn, rel=0.04)
    assert corrected_rate / normalization_rate == pytest.approx(expected_kn / normalization_kn, rel=0.05)


@pytest.mark.parametrize(("key", "value"), [
    ("scattering_angle_deg", 19),
    ("scattering_angle_deg", 136),
    ("scattering_angle_deg", 30.5),
    ("source_mode", -1),
    ("source_mode", 3),
    ("source_mode", 1.5),
    ("target_present", -1),
    ("target_present", 2),
    ("target_present", True),
])
def test_invalid_settings_are_rejected_atomically(key, value):
    session = Session(EXPERIMENT)
    before = dict(session.settings)
    valid_key = "target_present" if key == "source_mode" else "source_mode"
    with pytest.raises(ValueError, match=key):
        session.configure({valid_key: 1, key: value})
    assert session.settings == before


@pytest.mark.parametrize(("source", "target", "path"), [
    (0, 1, []),
    (1, 0, ["source", "target"]),
    (1, 1, ["source", "target", "detector"]),
    (2, 0, ["source", "detector"]),
    (2, 1, ["source", "detector"]),
])
def test_particle_flow_only_exposes_reference_energy_and_path(source, target, path):
    settings = dict(source_mode=source, target_present=target, scattering_angle_deg=90)
    observed = session_at(90, **settings)
    assert observed.particle_flow == {
        "kind": "compton", "source_mode": source, "target_present": bool(target),
        "scattering_angle_deg": 90, "path": path,
        "scattered_energy_MeV": pytest.approx(0.6617 / (1 + 0.6617 / 0.5110))
        if source == 1 and target else None,
    }
    assert EXPERIMENT.particle_flow(settings) == observed.particle_flow
    observed.start(8, device="mca")
    observed.advance(4)
    observed.set("scattering_angle_deg", 135)
    updated_flow = observed.particle_flow
    assert updated_flow == EXPERIMENT.particle_flow(observed.settings)
    assert updated_flow["scattering_angle_deg"] == 135
    observed.advance(4)

    control = session_at(90, **settings)
    control.start(8, device="mca")
    control.advance(4)
    control.set("scattering_angle_deg", 135)
    control.advance(4)
    assert observed.records == control.records


def test_paused_round_angle_change_and_portable_spectra(tmp_path):
    session = session_at(173, source_mode=1, target_present=1, scattering_angle_deg=20)
    session.start(12, device="mca")
    session.advance(3)
    session.stop(device="mca")
    session.advance(50)
    assert session.instrument("mca").exposure_s == 3
    session.start(device="mca")
    session.advance(2)
    session.set("scattering_angle_deg", 135)
    assert session.instrument("mca").running
    session.advance(7)
    assert not session.instrument("mca").running

    snapshot = session.snapshot("mca")
    assert (snapshot.acquisition, snapshot.exposure_s) == (1, 12)
    assert [(row.settings["scattering_angle_deg"], row.end_s - row.start_s)
            for row in snapshot.segments] == [(20, 3), (20, 2), (135, 7)]
    assert snapshot.counts == tuple(map(sum, zip(*(row.readings["mca"] for row in snapshot.segments))))
    document = capture_session(session)
    name, _, data = package_download(document)
    assert name.startswith("COMP_") and name.endswith(".nuclemu")
    path = tmp_path / name
    path.write_bytes(data)
    on_disk = load_package(path)
    assert on_disk == document
    restored = reopen_session(on_disk, EXPERIMENT)
    assert not restored.running
    assert restored.settings == session.settings
    assert restored.snapshots == (snapshot,)

    item, = on_disk["items"]
    for file_format in ("csv", "json"):
        bundle = load_item(export_item(on_disk, item["id"], file_format))
        target = capture_session(Session(EXPERIMENT))
        imported = import_item(target, bundle, item["id"])
        imported_snapshot = decode_measurement(target, EXPERIMENT, "mca", imported).snapshot
        assert imported_snapshot.counts == snapshot.counts
        assert [row.readings for row in imported_snapshot.segments] == [row.readings for row in snapshot.segments]


def test_cli_and_web_same_seed_and_timed_angle_change(tmp_path):
    target = tmp_path / "cli.nuclemu"
    cli("run", "compton", "--seed", 81, "--enable-output", "compton_detector",
        "--set", "source_mode=1", "--set", "target_present=1", "--set", "scattering_angle_deg=20",
        "--duration", 12, "--change", "5,scattering_angle_deg=135", "--package", target)
    document = load_package(target)
    inspected = json.loads(cli("files", "inspect", target))
    assert inspected["experiment"] == "compton"
    item, = inspected["items"]
    cli_snapshot = decode_measurement(document, EXPERIMENT, "mca", item["id"]).snapshot

    time = [0.0]
    app = Application(discover(), str(tmp_path / "web"), lambda: time[0])
    app.open(dict(experiment="compton", seed=81))

    def action(name, **fields):
        return app.request("/api/action", dict(session=app.lab.id, action=name, **fields))

    action("configure", values=dict(source_mode=1, target_present=1, scattering_angle_deg=20))
    action("output", output="compton_detector", enabled=True)
    action("start", device="mca", duration=12)
    time[0] = 5
    action("configure", values=dict(scattering_angle_deg=135))
    time[0] = 12
    state = app.state(session=app.lab.id)
    assert state["instrument"]["counts"] == cli_snapshot.counts
    assert state["instrument"]["readable_exposure_s"] == cli_snapshot.exposure_s
    assert state["definition"]["outputs"][0]["response"] == response_id(RESPONSE)
