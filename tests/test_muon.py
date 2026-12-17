"""Decay acceptance, independent telescope, and the MUON public contract."""

from math import nextafter
from random import Random

import pytest

from nuclemu.catalog import describe
from nuclemu.core import Axis, Session
from nuclemu.experiments.muon import (
    ANGLE_OUTPUT, EXPERIMENT, TIME_CHANNELS, TIME_OUTPUT, _record_delay, measure,
)
from nuclemu.web_session import Application

DEFAULTS = {p.key: p.default for p in EXPERIMENT.parameters}


def signals(**settings):
    return measure({**DEFAULTS, **settings}, 0, 120, Random(187))


def test_finite_window_includes_lower_edge_and_excludes_upper_edge():
    counts = [0] * TIME_CHANNELS
    for delay in (nextafter(.4, 0), .4, nextafter(8, 0), 8, nextafter(20, 0), 20):
        _record_delay(counts, delay, 8)
    assert sum(counts) == 2 and counts[22] == counts[211] == 1
    _record_delay(counts, nextafter(20, 0), 20)
    _record_delay(counts, 20, 20)
    assert sum(counts) == 3 and counts[-1] == 1


def test_same_stopping_events_are_thinned_by_upper_edge():
    full = signals(lifetime_mode=0)[TIME_OUTPUT]
    narrow = signals(lifetime_mode=0, acceptance_us=8)[TIME_OUTPUT]
    bg = signals(lifetime_mode=1)[TIME_OUTPUT]
    assert not any(full[:22]) and not any(narrow[212:])
    # True pairs consume the same RNG stream before independent accidental draws.
    assert sum(full) > sum(narrow) > 6 * sum(bg)
    assert sum(full[22:72]) > 2 * sum(full[122:172])
    assert sum(bg[22:122]) == pytest.approx(sum(bg[312:412]), abs=60)


def moments(counts):
    n = sum(counts)
    c = sum(i * v for i, v in enumerate(counts)) / n
    return c, (sum(v * (i-c)**2 for i, v in enumerate(counts))/n)**.5


def test_reference_delay_measures_scale_separately_from_resolution():
    early, fast = moments(signals(lifetime_mode=2)[TIME_OUTPUT])
    late, _ = moments(signals(lifetime_mode=2, reference_delay_us=10)[TIME_OUTPUT])
    broad_center, broad = moments(signals(lifetime_mode=2, timing_profile=1)[TIME_OUTPUT])
    assert late - early == pytest.approx(200, abs=0.05)
    assert broad_center == pytest.approx(early, abs=0.1)
    assert broad > 2 * fast
    assert sum(signals(lifetime_mode=2, reference_delay_us=10, acceptance_us=8)[TIME_OUTPUT]) == 0


def exposure(config=None, chunks=(12,)):
    session = Session(EXPERIMENT, 187)
    session.configure(config or {})
    for device in session.experiment.devices:
        session.set_output(device.input, True)
        session.start(device=device.id)
    for duration in chunks:
        session.advance(duration)
    return tuple(session.snapshot(d.id) for d in EXPERIMENT.devices)


def test_telescope_angle_independent_gates_and_clock_split():
    lifetime, vertical = exposure()
    same_lifetime, declination = exposure({"zenith_deg": 60})
    reference, same_vertical = exposure({"lifetime_mode": 2})
    assert [w.counts for w in same_lifetime.windows] == [w.counts for w in lifetime.windows]
    assert [w.counts for w in same_vertical.windows] == [w.counts for w in vertical.windows]
    assert reference.counts != lifetime.counts
    assert sum(declination.counts) / sum(vertical.counts) == pytest.approx(.25, abs=.06)
    split = exposure(chunks=(.125, .875, 1.5, 1.5, 8))
    assert [s.windows for s in split] == [lifetime.windows, vertical.windows]
    s = Session(EXPERIMENT, 187)
    s.set_output(ANGLE_OUTPUT, True)
    s.start(device="counter")
    s.start(device="time_mca")
    s.advance(3)
    s.stop(device="time_mca")
    s.set("zenith_deg", 45)
    s.advance(2)
    assert s.snapshot("time_mca").exposure_s == 3 and not any(s.snapshot("time_mca").counts)
    angle = s.snapshot("counter")
    assert angle.exposure_s == 5 and sum(angle.counts) > 0
    assert [part.settings["zenith_deg"] for part in angle.windows[0].parts] == [0, 0, 0, 45, 45]


def test_catalogue_and_public_flow_expose_only_measurement_controls(tmp_path):
    definition = describe(EXPERIMENT)
    assert EXPERIMENT.devices[0].axis == Axis("time", "µs")
    assert {output["id"]: output["response"] for output in definition["outputs"]} == {
        TIME_OUTPUT: "sha256:1afd5989998bec4d8754860c3ddb42f5d7aeab1eff4fff92b3d4f2b89ac1a878",
        ANGLE_OUTPUT: "sha256:9131ac85880804d3c9edeadeb7065c64158c5fe8ac02d70dac62c90f406e4ef8",
    }
    app = Application({"muon": EXPERIMENT}, tmp_path, lambda: 0)
    state = app.open({"experiment": "muon", "seed": 187})
    expected_path = ["timing", "time_mca", "telescope", "counter"]
    for mode in range(3):
        public = app.request("/api/action", dict(session=state["id"], action="configure",
                                                values={"lifetime_mode": mode, "zenith_deg": 45}))
        assert public["particle_flow"] == dict(kind="muon", lifetime_mode=mode, zenith_deg=45,
                                              path=["stop_detector", *expected_path] if mode == 0 else expected_path)
