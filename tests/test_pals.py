"""Paired energy gates, timing, and independent acquisition in PALS."""

from math import sqrt
from random import Random

import pytest

from nuclemu.catalog import describe, discover
from nuclemu.core import Axis, Session
from nuclemu.experiments.pals import (
    ENERGY_CHANNELS, EXPERIMENT, START_OUTPUT, STOP_OUTPUT, TIME_CHANNELS, TIME_OUTPUT,
    _bin_pair, measure,
)
from nuclemu.web_session import Application
from nuclemu.workbench import Workbench


DEFAULTS = {parameter.key: parameter.default for parameter in EXPERIMENT.parameters}
TIGHT = {"start_half_width_kev": 80, "stop_half_width_kev": 45}
OUTPUTS = START_OUTPUT, STOP_OUTPUT, TIME_OUTPUT


def sample(exposure=60, seed=187, **settings):
    return measure(DEFAULTS | settings, 0, exposure, Random(seed))


def test_definition_has_three_native_devices_and_one_output_switch():
    assert discover()["pals"] is EXPERIMENT
    entry = describe(EXPERIMENT)
    assert entry["short_code"] == "PALS"
    assert [(device.id, device.input, device.channels, device.axis) for device in EXPERIMENT.devices] == [
        ("start_mca", START_OUTPUT, 512, Axis("energy", "keV")),
        ("stop_mca", STOP_OUTPUT, 512, Axis("energy", "keV")),
        ("time_mca", TIME_OUTPUT, 1024, Axis("time", "ns")),
    ]
    switch, = entry["bindings"]["switches"]
    assert (switch["component"], switch["id"], switch["outputs"]) == ("timing", TIME_OUTPUT, list(OUTPUTS))
    assert {o["id"]: o["response"] for o in entry["outputs"]} == {
        START_OUTPUT: "sha256:fd962fe458dac10a7330942bc9ed7abd1ec2615810bef1834f350a8384ba7478",
        STOP_OUTPUT: "sha256:1a6e137a32ffa3824989422040206a9bd90f882ce36fb87b67b23d3ce3784a8a",
        TIME_OUTPUT: "sha256:c1037dcb5d1f85d56026d732306c3faec6dd0efbdfba7a50577cd7d1de9ac3af",
    }


def test_public_flow_shows_only_controls_and_active_path(tmp_path):
    app = Application({"pals": EXPERIMENT}, tmp_path, lambda: 0)
    state = app.open({"experiment": "pals", "seed": 187})
    for mode, path in ((0, []), (1, ["source", "start_detector", "stop_detector"]),
                       (2, ["source", "start_detector", "stop_detector"])):
        state = app.request("/api/action", dict(session=state["id"], action="configure",
                                                 values={"source_mode": mode, "sample": 2}))
        assert state["particle_flow"] == {"kind": "pals", "path": path, "source_mode": mode, "sample": 2}


def test_two_individual_accepted_pulses_cannot_be_recombined_into_a_pair():
    start, stop, time = [0] * ENERGY_CHANNELS, [0] * ENERGY_CHANNELS, [0] * TIME_CHANNELS
    start_gate, stop_gate = (1275, 80), (511, 45)
    for e_start, e_stop in ((1275, 750), (850, 511)):
        _bin_pair(e_start, e_stop, .011, start, stop, time, start_gate, stop_gate)
    assert sum(start) == sum(stop) == 2 and sum(time) == 0
    _bin_pair(1195, 556, .011, start, stop, time, start_gate, stop_gate)
    assert time[128] == 1
    _bin_pair(1275, 511, -3.201, start, stop, time, start_gate, stop_gate)
    _bin_pair(1275, 511, 22.4, start, stop, time, start_gate, stop_gate)
    assert sum(time) == 1 and sum(start) == sum(stop) == 5


@pytest.mark.parametrize("mode", [0, 1, 2])
def test_tightening_either_gate_only_removes_time_counts_for_same_input(mode):
    broad = sample(source_mode=mode)
    start = sample(source_mode=mode, start_half_width_kev=80)
    stop = sample(source_mode=mode, stop_half_width_kev=45)
    both = sample(source_mode=mode, **TIGHT)
    for gated in (start, stop, both):
        assert gated[START_OUTPUT] == broad[START_OUTPUT]
        assert gated[STOP_OUTPUT] == broad[STOP_OUTPUT]
    assert broad[START_OUTPUT] != broad[STOP_OUTPUT]
    for inclusive, a, b, tight in zip(*(c[TIME_OUTPUT] for c in (broad, start, stop, both))):
        assert tight <= min(a, b) <= max(a, b) <= inclusive
    if mode == 1:
        assert sum(both[TIME_OUTPUT]) < min(sum(start[TIME_OUTPUT]), sum(stop[TIME_OUTPUT]))


def moments(counts):
    total = sum(counts)
    mean = sum(channel * count for channel, count in enumerate(counts)) / total
    deviation = sqrt(sum((channel - mean)**2 * count for channel, count in enumerate(counts)) / total)
    return mean, deviation


def test_prompt_delay_calibrates_bin_width_independently_of_resolution():
    early, fast = moments(sample(source_mode=2)[TIME_OUTPUT])
    delayed, _ = moments(sample(source_mode=2, reference_delay_ns=4)[TIME_OUTPUT])
    broad_center, broad = moments(sample(source_mode=2, timing_profile=1)[TIME_OUTPUT])
    assert early == pytest.approx(127.5, abs=.10)
    assert delayed - early == pytest.approx(160, abs=.02)
    assert broad_center == pytest.approx(early, abs=.10)
    assert fast * 2.355 * .025 == pytest.approx(.270, abs=.006)
    assert broad * 2.355 * .025 == pytest.approx(.500, abs=.010)


def test_samples_have_distinct_tails_and_negative_time_measures_accidental_floor():
    wide = sample(exposure=180, source_mode=1)[TIME_OUTPUT]
    al, pmma, pe = (sample(exposure=180, source_mode=1, sample=i, **TIGHT)[TIME_OUTPUT] for i in range(3))
    # Far left of prompt, genuine coincidences make a negligible contribution.
    first, last = 8, 88
    assert .55 < sum(wide[first:last]) / (180 * (last - first) * .025) < .80
    assert sum(al[first:last]) < .3 * sum(wide[first:last])
    # Delayed counts far from the prompt dominate for polymers.
    assert 5 * sum(al[208:600]) < sum(pmma[208:600]) < sum(pe[208:600])
    assert sum(pe[328:600]) / sum(pe[208:328]) > sum(pmma[328:600]) / sum(pmma[208:328])


def test_independent_device_exposures_and_gate_conditions_by_segment():
    lab = Session(EXPERIMENT, seed=187)
    lab.configure({"source_mode": 1})
    lab.start(device="time_mca")
    lab.advance(1)
    assert sum(lab.instrument("time_mca").counts) == 0
    lab.set_output(TIME_OUTPUT, True)
    lab.start(device="start_mca")
    lab.advance(1)
    lab.configure(TIGHT)
    lab.start(device="stop_mca")
    lab.advance(1)
    lab.stop(device="start_mca")
    lab.advance(1)
    start, stop, time = (lab.snapshot(device, cache=False) for device in ("start_mca", "stop_mca", "time_mca"))
    assert (start.exposure_s, stop.exposure_s, time.exposure_s) == (2, 2, 4)
    assert [w.counts for w in time.windows][0] == (0,) * TIME_CHANNELS
    before, after = [segment for segment in time.segments if sum(segment.readings["time_mca"])]
    assert (before.start_s, before.end_s, after.start_s, after.end_s) == (0, 2, 2, 4)
    assert before.settings["start_half_width_kev"] == 1536
    assert after.settings["start_half_width_kev"] == 80
    assert after.settings["stop_half_width_kev"] == 45
    assert sum(time.counts) == sum(sum(window.counts) for window in time.windows)


def test_time_scale_persists_through_measurement_controls_and_is_device_bound():
    work = Workbench(definitions={"pals": EXPERIMENT}, seed=187)
    work.bind_device("time_mca")
    work.configure({"source_mode": 2})
    calibration = work.calibrate(127.5, 0, 287.5, 4)
    assert calibration.conditions == ()
    assert calibration.coordinate(167.5) == pytest.approx(1)
    for settings in ({"reference_delay_ns": 4}, {"timing_profile": 1}, {"source_mode": 1, "sample": 2}, TIGHT):
        work.configure(settings)
        assert work.active_calibration() is calibration
    work.bind_device("stop_mca")
    assert work.active_calibration() is None


def test_zero_exposure_does_not_consume_randomness():
    rng = Random(187)
    state = rng.getstate()
    for mode in (0, 1, 2):
        measured = measure(DEFAULTS | {"source_mode": mode}, 6, 6, rng)
        assert tuple(len(c) for c in measured.values()) == (512, 512, 1024)
        assert not any(map(sum, measured.values()))
    assert rng.getstate() == state
