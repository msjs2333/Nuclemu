"""Fractional acquisition deadlines across the CLI, Web and Session."""

from decimal import Decimal

import pytest

from nuclemu.exchange import load_package, reopen_session
from nuclemu.results import MeasurementView
from nuclemu.web_session import Application
from tests.test_compton import EXPERIMENT, cli, session_at


SEED = 0
SETTINGS = dict(source_mode=1, target_present=1, scattering_angle_deg=20)


def reference_session(duration, changes=()):
    session = session_at(SEED, **SETTINGS)
    session.start(float(duration), device="mca")
    elapsed = Decimal(0)
    for time, angle in changes:
        session.advance(float(Decimal(time) - elapsed))
        session.configure(dict(scattering_angle_deg=angle))
        elapsed = Decimal(time)
    session.advance(float(Decimal(duration) - elapsed))
    assert not session.running
    return session


@pytest.mark.parametrize(("duration", "changes", "segments"), [
    ("0.3", (("0.1", 135),), [(0, 0.1, 20), (0.1, 0.3, 135)]),
    ("0.9", (("0.1", 135), ("0.3", 45), ("0.8", 90)),
     [(0, 0.1, 20), (0.1, 0.3, 135), (0.3, 0.8, 45), (0.8, 0.9, 90)]),
], ids=["one-change", "multiple-changes"])
def test_cli_fractional_changes_finish_and_survive_reopening(tmp_path, duration, changes, segments):
    package = tmp_path / "fractional.nuclemu"
    arguments = [
        "run", "compton", "--seed", SEED, "--enable-output", "compton_detector",
        "--duration", duration, "--package", package,
    ]
    for key, value in SETTINGS.items():
        arguments.extend(("--set", f"{key}={value}"))
    for time, angle in changes:
        arguments.extend(("--change", f"{time},scattering_angle_deg={angle}"))
    output = cli(*arguments)
    assert f"{len(segments)} segment(s)" in output

    document = load_package(package)
    end = float(duration)
    assert document["configuration"]["time_s"] == end
    gate = document["instruments"]["mca"]
    assert not gate["running"]
    assert gate["stop_reason"] == "time_limit"
    assert gate["exposure_s"] == end

    reopened = reopen_session(document, EXPERIMENT)
    assert reopened.time_s == end
    assert not reopened.running
    assert reopened.output_enabled == {"compton_detector": False}
    reopened.advance(10)
    assert reopened.time_s == end
    assert not reopened.records

    saved, = reopened.snapshots
    assert saved.time_s == saved.exposure_s == end
    assert [(row.start_s, row.end_s, row.settings["scattering_angle_deg"])
            for row in saved.segments] == segments
    reference = reference_session(duration, changes).snapshot("mca")
    assert [row.readings["mca"] for row in saved.segments] == [
        row.readings["mca"] for row in reference.segments
    ]
    assert saved.counts == reference.counts


@pytest.fixture
def web_compton(tmp_path):
    now = [100.01]
    app = Application({"compton": EXPERIMENT}, str(tmp_path), lambda: now[0])
    opened = app.open(dict(experiment="compton", seed=SEED))

    def action(name, **fields):
        return app.request("/api/action", dict(session=opened["id"], action=name, **fields))

    action("configure", values=SETTINGS)
    return app, action, now


@pytest.mark.parametrize("poll_in_batches", [False, True], ids=["single-refresh", "split-refreshes"])
def test_web_fractional_clock_matches_session(web_compton, poll_in_batches):
    app, action, now = web_compton
    action("speed", speed=2.5)
    action("output", output="compton_detector", enabled=True)
    action("start", device="mca", duration=0.3)
    if poll_in_batches:
        # Each 0.011 s interval also exposes rounding during float speed scaling.
        for tick in (100.021, 100.032):
            now[0] = tick
            app.state()

    now[0] = 100.05
    changed = action("configure", values=dict(scattering_angle_deg=135))
    if poll_in_batches:
        for tick in (100.071, 100.1):
            now[0] = tick
            app.state()
        now[0] = 100.1299999999
        assert app.state()["gates"]["mca"]
    now[0] = 100.13
    finished = app.state()

    assert (changed["time_s"], finished["time_s"], finished["gates"]["mca"]) == (0.1, 0.3, False)
    assert finished["instrument"]["readable_exposure_s"] == 0.3
    reference = reference_session("0.3", (("0.1", 135),))
    assert finished["product"]["segments"] == MeasurementView(reference).product()["segments"]
    assert finished["instrument"]["counts"] == reference.instrument("mca").counts


def test_web_idle_paused_and_frozen_intervals_do_not_count(web_compton):
    app, action, now = web_compton
    now[0] = 110
    assert app.state()["time_s"] == 0
    action("output", output="compton_detector", enabled=True)
    action("start", device="mca", duration=0.375)

    now[0] = 110.125
    assert action("pause", paused=True)["time_s"] == 0.125
    now[0] = 130
    assert action("pause", paused=False)["time_s"] == 0.125

    now[0] = 130.125
    frozen = action("freeze")
    assert frozen["time_s"] == 0.25
    now[0] = 150
    assert app.state()["time_s"] == 0.25
    now[0] = 160
    assert action("continue", confirmation_id=frozen["confirmation_id"])["time_s"] == 0.25

    now[0] = 160.125
    finished = action("output", output="compton_detector", enabled=False)
    assert (finished["time_s"], finished["gates"]["mca"]) == (0.375, False)
    now[0] = 170
    idle = app.state()
    assert idle["time_s"] == 0.375
    reference = reference_session("0.375")
    assert idle["product"]["segments"] == MeasurementView(reference).product()["segments"]
    assert idle["instrument"]["counts"] == reference.instrument("mca").counts
