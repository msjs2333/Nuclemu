"""Analytic silver activation, physical time and portable counter measurements."""

from decimal import Decimal
from math import exp, log
from unittest.mock import patch

import pytest

from nuclemu.catalog import describe, discover
from nuclemu.cli import main
from nuclemu.core import Session
from nuclemu.exchange import capture_session, export_item, load_item, load_package, package_bytes, reopen_session
from nuclemu.experiments.activation import BACKGROUND, EXPERIMENT, OUTPUT, RESPONSE, SilverTimeline
from nuclemu.web_session import WebLab
from nuclemu.workbench import Workbench


def timeline(session):
    return SilverTimeline(session.configuration_history)


def prepare(sample=1, irradiation=120, wait=2):
    session = Session(EXPERIMENT, 187)
    session.configure(dict(sample=sample, position=1, irradiation_s=irradiation, wait_s=wait))
    session.advance(irradiation)
    session.set("position", 2)
    return session


def integral(saturation, half_life, irradiation, cooling, width):
    decay = log(2) / half_life
    return saturation * (1 - exp(-decay * irradiation)) * exp(-decay * cooling) * (1 - exp(-decay * width)) / decay


def test_catalog_and_internal_response():
    assert discover()["activation"] is EXPERIMENT
    assert EXPERIMENT.short_code == "AHL"
    assert EXPERIMENT.outputs[0].response == RESPONSE
    assert describe(EXPERIMENT)["outputs"][0]["response"].startswith("sha256:")
    assert RESPONSE not in str(describe(EXPERIMENT))


@pytest.mark.parametrize(("sample", "rates"), [(1, (105, 0)), (2, (85, 55))])
def test_exact_integrals_at_arrival_and_across_windows(sample, rates):
    session = prepare(sample)
    model = timeline(session)
    assert model.expected_counts(120, 125) == 5 * BACKGROUND
    reference = sum(integral(rate, half, 120, 5, 10) for rate, half in zip(rates, (24.6, 142.92)))
    assert model.expected_counts(125, 135) == pytest.approx(10 * BACKGROUND + reference)
    assert model.expected_counts(122.1, 135) == pytest.approx(12.9 * BACKGROUND + reference)
    assert model.expected_counts(125, 135) == pytest.approx(
        model.expected_counts(125, 125.01) + model.expected_counts(125.01, 132.7)
        + model.expected_counts(132.7, 135))
    assert model.expected_counts(155, 165) < model.expected_counts(125, 135)


def test_presets_are_latched_and_second_irradiation_retains_residue():
    session = Session(EXPERIMENT)
    session.configure(dict(position=1, irradiation_s=10))
    session.advance(4)
    session.set("irradiation_s", 20)
    session.advance(8)
    assert session.particle_flow["phase"] == "irradiated"
    assert session.particle_flow["cooling_s"] == 2
    session.set("position", 0)
    session.advance(8)
    session.set("position", 1)
    session.advance(8)
    session.set("position", 2)
    expected = integral(105, 24.6, 10, 23, 10) + integral(105, 24.6, 8, 5, 10)
    assert timeline(session).expected_counts(33, 43) == pytest.approx(10 * BACKGROUND + expected)


def test_swap_preserves_two_independent_samples_including_unselected_decay():
    session = prepare()
    session.set("sample", 2)
    session.advance(10)
    assert timeline(session).expected_counts(130, 140) == 10 * BACKGROUND
    session.set("sample", 1)
    assert timeline(session).expected_counts(135, 145) == pytest.approx(
        10 * BACKGROUND + integral(105, 24.6, 120, 15, 10))


def test_world_pause_holds_phase_but_closed_gate_time_continues():
    work = Workbench(definitions={"activation": EXPERIMENT}, seed=187)
    work.switch("activation")
    work.configure({"position": 1})
    work.advance(120)
    work.configure({"position": 2})
    work.advance(2)
    assert work.session.particle_flow["phase"] == "transferring"
    work.paused = True
    work.advance(40)
    assert work.session.time_s == 122
    work.paused = False
    work.advance(2)
    assert work.session.particle_flow["phase"] == "waiting"
    work.advance(1)
    assert work.session.particle_flow["phase"] == "ready"
    assert work.session.instrument("counter").window_s == 10
    work.start(device="counter")
    work.advance(3)
    work.stop(device="counter")
    work.advance(10)
    assert work.session.time_s == 138
    assert work.session.particle_flow["cooling_s"] == 18
    assert work.session.instrument("counter").counts == (0,)
    work.start(device="counter")
    work.advance(7)
    window, = work.session.instrument_windows("counter")
    assert window.complete and window.end_exposure_s == 10
    actual = [(part.start_s, part.end_s) for part in window.parts]
    assert actual[:3] == [(125, 126), (126, 127), (127, 128)]
    assert actual[3:] == [(time, time + 1) for time in range(138, 145)]


def test_idle_clock_and_presets_do_not_mark_physical_progress():
    lab = WebLab(EXPERIMENT, describe(EXPERIMENT), 187, None, lambda: 0)
    session = lab.work.session
    session.advance(10)
    assert not lab.state()["dirty"]
    session.configure({"sample": 2, "irradiation_s": 10})
    session.set_output(OUTPUT, True)
    session.advance(2)
    pending = lab.unsaved()
    assert pending["settings"] and not pending["physical_progress"]
    session.configure({"sample": 1, "irradiation_s": 120})
    assert not lab.state()["dirty"]
    session.set("position", 1)
    session.advance(1)
    session.set("position", 0)
    assert not lab.unsaved()["settings"] and lab.unsaved()["physical_progress"]
    lab.mark_saved()
    with patch.object(SilverTimeline, "__init__", side_effect=AssertionError("History rescanned")):
        for _ in range(3):
            session.advance(1)
            assert lab.state()["unsaved"]["physical_progress"]


def test_unirradiated_transfer_only_has_progress_until_ready():
    lab = WebLab(EXPERIMENT, describe(EXPERIMENT), 187, None, lambda: 0)
    session = lab.work.session
    session.set("position", 2)
    lab.mark_saved()
    session.advance(4)
    assert lab.unsaved()["physical_progress"]
    lab.mark_saved()
    session.advance(1)
    assert lab.unsaved()["physical_progress"]
    lab.mark_saved()
    session.advance(1)
    assert not lab.unsaved()["physical_progress"]


def test_repeatable_windows_and_reopen_preserves_timeline_and_records():
    sessions = [prepare(2), prepare(2)]
    for s in sessions:
        s.advance(5)
        s.set_output(OUTPUT, True)
        s.start(21.25)
    sessions[0].advance(21.25)
    for _ in range(85):
        sessions[1].advance(Decimal("0.25"))
    first, second = (s.snapshot("counter") for s in sessions)
    assert first.windows == second.windows and len(first.windows) == 3
    assert first.windows[-1].end_exposure_s == 21.25
    frozen = load_package(package_bytes(capture_session(sessions[0])))
    saved = reopen_session(frozen, EXPERIMENT)
    assert saved.time_s == sessions[0].time_s
    assert saved.snapshots[0].windows == first.windows
    assert not saved.running and not saved.output_enabled[OUTPUT]
    assert saved.particle_flow == sessions[0].particle_flow
    assert timeline(saved).expected_counts(165, 175) == timeline(sessions[0]).expected_counts(165, 175)
    item = next(item for item in frozen["items"] if item["kind"] == "measurement")
    assert load_item(export_item(frozen, item["id"], "csv")) == load_item(export_item(frozen, item["id"], "json"))


def test_cli_waits_create_no_measurements_and_background_is_independent(tmp_path, capsys):
    package = tmp_path / "ahl.nuclemu"
    assert main(["run", "activation", "--seed", "187", "--device", "counter", "--enable-output", OUTPUT,
                 "--step", "60", "--step", "wait:120,sample=2,position=1", "--step", "wait:5,position=2",
                 "--step", "60", "--background", "1", "--package", str(package)]) == 0
    assert "net=53.7667" in capsys.readouterr().out
    archive = load_package(package)
    measurements = [row["document"] for row in archive["items"] if row["kind"] == "measurement"]
    assert [m["snapshot"]["exposure_s"] for m in measurements] == [60, 60]
    assert [m["windows"][0]["parts"][0]["start_s"] for m in measurements] == [0, 185]
    assert [sum(w["counts"][0] for w in m["windows"]) for m in measurements] == [143, 3369]
