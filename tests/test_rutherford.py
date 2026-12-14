"""Rutherford physics, independent counter acquisition, and portable records."""

from base64 import b64encode
from math import cos, log, radians, sin, sqrt, tau
import os
from pathlib import Path
from random import Random
from statistics import linear_regression, mean, variance
import subprocess
import sys
from zipfile import ZipFile

import pytest

from nuclemu.catalog import describe, discover
from nuclemu.core import Session
from nuclemu.download_names import download_prefix, measurement_label
from nuclemu.exchange import (
    capture_session, decode_measurement, load_item, load_package, package_bytes, reopen_session,
)
from nuclemu.experiments.rutherford import (
    DETECTOR_OUTPUT, EXPERIMENT, aperture_average, expected_rate, particle_flow, sample_counts,
)
from nuclemu.responses import response_id
from nuclemu.results import net_count_rate
from nuclemu.web_session import Application


ROOT = Path(__file__).resolve().parents[1]
DEVICE = "counter"
BACKGROUND_RATE = 0.2
ANGLES = range(10, 46)
FROZEN_RESPONSE = (
    "5.486 MeV 准直 α 束薄靶单次卢瑟福散射有效模型（v1）；采用 2.0° 圆孔等立体角"
    "有限接收角积分（有效角区 10°–45°）与含低本底泊松取样，不模拟多次散射与死时间。"
)


def cli(*args):
    completed = subprocess.run(
        [sys.executable, "-B", "-m", "nuclemu", *map(str, args)], cwd=ROOT,
        env=dict(os.environ, PYTHONIOENCODING="utf-8"), capture_output=True, text=True,
        encoding="utf-8", timeout=20,
    )
    assert completed.returncode == 0, completed.stderr
    return completed.stdout


def settings(angle, *, source=1, target=1):
    return dict(scattering_angle_deg=angle, source_present=source, target=target)


def live_session():
    session = Session(EXPERIMENT, seed=42)
    session.configure(settings(15))
    session.set_output(DETECTOR_OUTPUT, True)
    return session


def reference_average(angle):
    # Independent fine quadrature in ρ with explicit sin(ρ) weights.
    half_angle = radians(2)
    theta = radians(angle)
    nr, nphi = 256, 128
    azimuths = [cos(tau * j / nphi) for j in range(nphi)]
    integral = 0.0
    for i in range(nr):
        rho = half_angle * (i + 0.5) / nr
        axis = cos(theta) * cos(rho)
        off_axis = sin(theta) * sin(rho)
        integral += sin(rho) * sum(4 / (1 - axis - off_axis * azimuth)**2 for azimuth in azimuths)
    return integral * half_angle / (nr * nphi * (1 - cos(half_angle)))


def test_catalog_cli_list_and_download_metadata(tmp_path):
    courses = discover()
    codes = {name: courses[name].short_code for name in ("alpha", "beta", "counting", "rutherford")}
    assert codes == {"alpha": "AEL", "beta": "BABS", "counting": "RCS", "rutherford": "RUTH"}
    entry = describe(courses["rutherford"])
    assert entry in Application(courses, tmp_path, clock=lambda: 0).catalog()["experiments"]
    device, = entry["devices"]
    output, = entry["outputs"]
    assert (device["id"], device["kind"], device["channels"]) == (DEVICE, "counter", 1)
    assert device["input"] == output["id"] == DETECTOR_OUTPUT
    assert device["background_conditions"] == {"source_present": 0}
    assert output["response"] == response_id(FROZEN_RESPONSE)
    assert EXPERIMENT.outputs[0].response == FROZEN_RESPONSE
    assert measurement_label(entry, DEVICE) == "counts"
    assert download_prefix(entry).startswith("RUTH_")
    listing = cli("list")
    for name in codes:
        assert any(line.startswith(f"{name}: ") for line in listing.splitlines())
    assert f"response: {response_id(FROZEN_RESPONSE)}" in cli("list", "rutherford")
    assert dict(Session(EXPERIMENT).settings) == settings(15, source=0, target=0)


def test_equal_solid_angle_quadrature_and_small_angle_enhancement():
    for angle in ANGLES:
        assert aperture_average(angle) == pytest.approx(reference_average(angle), rel=1e-4)
    assert aperture_average(10) * sin(radians(5))**4 == pytest.approx(1.085, abs=0.0001)


def test_empty_source_and_no_foil_have_the_same_poisson_background():
    rng = Random(91)
    for config in (settings(10, source=0, target=1), settings(45, target=0)):
        assert expected_rate(config) == BACKGROUND_RATE
        counts = [sample_counts(config, 5, 15, rng)[DETECTOR_OUTPUT][0] for _ in range(4000)]
        assert mean(counts) == pytest.approx(2.0, abs=0.12)
        assert variance(counts) == pytest.approx(2.0, abs=0.17)


def test_gold_angle_distribution_and_target_charge_scaling():
    rng = Random(241)
    gold_rates = {}
    # Normalization from the physical constants, separate from the model's rate factors.
    solid_angle = tau * (1 - cos(radians(2)))
    gold_atoms_cm2 = 19.32 * 1e-4 * 6.02214076e23 / 196.96657
    gold_cross_section_cm2 = (2 * 79 * 1.4399645 / (4 * 5.486))**2 * 1e-26
    rate_scale = 5e6 * gold_atoms_cm2 * solid_angle * gold_cross_section_cm2
    ratio = (79 / 13)**2 * (19.32 / 196.96657) / (2.70 / 26.98154)
    assert ratio == pytest.approx(36.20, abs=0.01)
    exposure = 20
    for angle in ANGLES:
        gold = settings(angle)
        gold_net = expected_rate(gold) - BACKGROUND_RATE
        aluminum_net = expected_rate(settings(angle, target=2)) - BACKGROUND_RATE
        assert gold_net / aluminum_net == pytest.approx(ratio, rel=1e-12)
        counts = [sample_counts(gold, 0, exposure, rng)[DETECTOR_OUTPUT][0] for _ in range(1024)]
        gold_rates[angle] = mean(counts) / exposure - BACKGROUND_RATE
        theory = rate_scale * aperture_average(angle)
        standard_error = sqrt((theory + BACKGROUND_RATE) / (len(counts) * exposure))
        assert gold_rates[angle] == pytest.approx(theory, abs=6 * standard_error)
    angles = range(20, 46)
    fit = linear_regression([log(sin(radians(angle / 2))) for angle in angles],
                            [log(gold_rates[angle]) for angle in angles])
    assert fit.slope == pytest.approx(-4, abs=0.06)


@pytest.mark.parametrize(("key", "value"), [
    ("scattering_angle_deg", 0), ("scattering_angle_deg", 9), ("scattering_angle_deg", 46),
    ("scattering_angle_deg", 10.5), ("target", -1), ("target", 3), ("target", 1.5),
])
def test_invalid_settings_are_rejected_atomically(key, value):
    session = Session(EXPERIMENT)
    before = dict(session.settings)
    with pytest.raises(ValueError, match=key):
        session.configure({"source_present": 1, key: value})
    assert dict(session.settings) == before


def test_particle_flow_uses_settings_without_advancing_random_stream():
    observed = live_session()
    reference = live_session()
    for session in (observed, reference):
        session.start(2.5, device=DEVICE)
    assert observed.particle_flow == particle_flow(settings(15)) == {
        "scattering_angle_deg": 15, "target": "Au", "scattering": True,
    }
    assert particle_flow(settings(15, source=0))["scattering"] is False
    assert particle_flow(settings(15, target=0))["target"] is None
    for session in (observed, reference):
        session.advance(1.25)
        session.configure(settings(25, target=2))
    assert observed.particle_flow == particle_flow(settings(25, target=2)) == {
        "scattering_angle_deg": 25, "target": "Al", "scattering": True,
    }
    for session in (observed, reference):
        session.advance(1.25)
    assert observed.snapshot(DEVICE) == reference.snapshot(DEVICE)


def test_pause_resume_hot_angle_change_timed_stop_and_package_reopen():
    session = live_session()
    session.start(2.5, device=DEVICE, window_s=1)
    session.advance(0.75)
    session.stop(device=DEVICE)
    paused = session.snapshot(DEVICE)
    assert paused.exposure_s == 0.75 and not paused.windows[0].complete
    session.advance(1)
    session.start(device=DEVICE)
    session.advance(0.5)
    session.set("scattering_angle_deg", 20)
    session.advance(2)
    assert not session.running
    saved = session.snapshot(DEVICE)
    assert saved.acquisition == paused.acquisition
    assert saved.exposure_s == 2.5
    assert [window.complete for window in saved.windows] == [True, True, False]
    assert [(seg.start_s, seg.end_s, seg.settings["scattering_angle_deg"]) for seg in saved.segments] == [
        (0, 0.75, 15), (1.75, 2.25, 15), (2.25, 3.5, 20),
    ]
    assert [part.settings["scattering_angle_deg"] for part in saved.windows[1].parts] == [15, 20]
    assert sum(window.counts[0] for window in saved.windows) == saved.counts[0]
    reopened = reopen_session(load_package(package_bytes(capture_session(session))), EXPERIMENT)
    assert reopened.snapshots == (paused, saved)
    assert not reopened.running and reopened.instrument_windows(DEVICE) == ()


def test_count_limit_retains_the_whole_last_window():
    session = live_session()
    session.start(device=DEVICE, count_limit=1, window_s=2)
    session.advance(1)
    assert session.running
    session.advance(2)
    assert not session.running
    saved = session.snapshot(DEVICE)
    window, = saved.windows
    assert saved.exposure_s == window.end_exposure_s == 2
    assert window.complete and window.counts[0] == saved.counts[0] > 1


def test_cli_background_and_file_roundtrip(tmp_path):
    command = ("run", "rutherford", "--seed", "42", "--device", DEVICE,
               "--enable-output", DETECTOR_OUTPUT, "--window", "counter=20",
               "--step", "60,source_present=0,target=0",
               "--step", "25,source_present=1,target=1,scattering_angle_deg=40", "--background", "1")
    package = tmp_path / "rutherford.nuclemu"
    output = cli(*command, "--package", package)
    repeat = tmp_path / "repeat.nuclemu"
    repeat_output = cli(*command, "--package", repeat)
    assert output.splitlines()[:-1] == repeat_output.splitlines()[:-1]
    with ZipFile(package) as archive:
        assert archive.read("experiment.sqlite3").startswith(b"SQLite format 3\0")
    document = load_package(package)
    background, sample = document["items"]
    assert [item["document"] for item in load_package(repeat)["items"]] == [
        background["document"], sample["document"],
    ]
    assert document["analysis"][DEVICE]["background"] == background["id"]
    assert document["analysis"][DEVICE]["selected"] == sample["id"]
    reopened = reopen_session(document, EXPERIMENT)
    first, second = reopened.snapshots
    rate, uncertainty = net_count_rate(second.counts[0], second.exposure_s,
                                      first.counts[0], first.exposure_s)
    assert f"net={rate:.6g} +/- {uncertainty:.6g}" in output
    assert (first.exposure_s, second.exposure_s) == (60, 25)
    assert sum(w.counts[0] for w in second.windows) == second.counts[0] > 0
    assert [window.complete for window in second.windows] == [True, False]

    app = Application(discover(), tmp_path / "web", clock=lambda: 0)
    state = app.request("/api/open_package", {"file": b64encode(package.read_bytes()).decode()})
    assert [item["background_eligible"] for item in state["snapshots"]] == [True, False]
    downloaded_name, _, downloaded = app.request("/api/download", {"session": state["id"], "scope": "experiment"})
    assert downloaded_name.startswith("RUTH_") and downloaded_name.endswith(".nuclemu")
    assert load_package(downloaded)["items"] == document["items"]

    for fmt in ("csv", "json"):
        exported = tmp_path / f"sample.{fmt}"
        cli("files", "export", package, "--item", sample["id"], "--output", exported)
        data = exported.read_bytes()
        assert load_item(data)["items"] == [sample]
        decoded = decode_measurement(data, EXPERIMENT, DEVICE)
        assert decoded.snapshot.windows == second.windows
        fresh = live_session()
        fresh.load_measurement(DEVICE, decoded.snapshot)
        windows = fresh.instrument_windows(DEVICE)
        assert [(w.counts, w.start_exposure_s, w.end_exposure_s, w.complete) for w in windows] == [
            (w.counts, w.start_exposure_s, w.end_exposure_s, w.complete) for w in second.windows
        ]
