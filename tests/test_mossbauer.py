"""MOSS model, calibration conditions, and public workbench payloads."""

from math import fsum, sqrt
from random import Random
from statistics import mean, variance

import pytest

from nuclemu.catalog import describe, discover
from nuclemu.core import Axis, Session
from nuclemu.experiments.mossbauer import EXPERIMENT, SPECTRUM_OUTPUT, _SCANS, _expected_rates, measure
from nuclemu.web_session import Application
from nuclemu.workbench import Workbench


DEFAULTS = {"source_mode": 0, "velocity_max_mm_s": 8.0, "drive_mode": 0, "absorber": 0}
IRON_LINES = (-5.312, -3.076, -0.840, 0.840, 3.076, 5.312)
HEMATITE_LINES = (-8.052, -4.349, -0.846, 1.786, 5.289, 8.592)


def test_discovery_and_response_contract():
    assert discover()["mossbauer"] is EXPERIMENT
    entry = describe(EXPERIMENT)
    assert (entry["short_code"], entry["title"]) == ("MOSS", "穆斯堡尔透射谱")
    device, = EXPERIMENT.devices
    assert (device.id, device.kind, device.label, device.channels, device.input) == (
        "mca", "spectrum", "多道定标器", 512, SPECTRUM_OUTPUT,
    )
    assert device.axis == Axis("velocity", "mm/s")
    assert device.calibration_parameters == ("velocity_max_mm_s", "drive_mode")
    output, = entry["outputs"]
    assert (output["id"], output["label"], output["channels"]) == (
        SPECTRUM_OUTPUT, "穆斯堡尔透射多道定标输出", 512,
    )
    assert output["response"] == "sha256:500f541639b2151bd7aa3b212e3e898cee74e6d2c0a38212282ef73d4160f803"
    switch, = entry["bindings"]["switches"]
    assert (switch["component"], switch["outputs"]) == ("detector", [SPECTRUM_OUTPUT])


def test_parameter_defaults_and_boundaries():
    session = Session(EXPERIMENT)
    assert session.settings == DEFAULTS
    session.configure({"source_mode": 1, "velocity_max_mm_s": 2.0, "drive_mode": 1, "absorber": 4})
    session.configure({"velocity_max_mm_s": 12.0})
    session.configure({"velocity_max_mm_s": 7.25})
    assert session.settings == {"source_mode": 1, "velocity_max_mm_s": 7.25, "drive_mode": 1, "absorber": 4}
    for key, invalid in (("source_mode", 2), ("velocity_max_mm_s", 1.99), ("velocity_max_mm_s", 12.01),
                         ("drive_mode", 0.5), ("absorber", 5)):
        with pytest.raises(ValueError, match=key):
            session.configure({key: invalid})


@pytest.mark.parametrize("mode", [0, 1])
def test_phase_velocity_mapping_and_normalized_dwell(mode):
    vmax = 8.0
    fractions, weights = _SCANS[mode]
    actual = tuple(vmax * fraction for fraction in fractions)
    if mode == 0:
        expected = tuple(-vmax + 2 * vmax * (channel + 0.5) / 512 for channel in range(512))
        assert actual == expected
    else:
        forward = tuple(-vmax + 2 * vmax * (channel + 0.5) / 256 for channel in range(256))
        reverse = tuple(vmax - 2 * vmax * (channel + 0.5) / 256 for channel in range(256))
        assert actual == forward + reverse
        assert actual[:256] == actual[256:][::-1]
    assert len(weights) == 512
    assert fsum(weights) / 512 == 1.0
    assert min(weights) > 0


def test_baseline_geometry_has_opposite_curvature_about_turnaround_dwell():
    fractions, single = _SCANS[0]
    round_fractions, round_trip = _SCANS[1]
    assert [single[k] for k in (0, 128, 255, 384)] == pytest.approx(
        (1.0516, 0.9934, 0.9740, 0.9937), abs=0.00005,
    )
    assert [round_trip[k] for k in (0, 128, 255, 384)] == pytest.approx(
        (1.0510, 0.9351, 1.0510, 1.0130), abs=0.00005,
    )
    raw_single = tuple(1 + 0.08 * x**2 for x in fractions)
    assert single == pytest.approx(tuple(value / mean(raw_single) for value in raw_single), abs=1e-15)
    raw_dwell = tuple(1 + 0.08 * x**2 for x in round_fractions)
    dwell_mean = mean(raw_dwell)
    geometry = [weight - dwell / dwell_mean for weight, dwell in zip(round_trip, raw_dwell)]
    # Integrate the velocity to each channel midpoint in units of vmax times
    # one leg's duration. Positive displacement increases the solid angle.
    dt = 1 / 256
    endpoint_displacement = 0.0
    for start in (0, 256):
        velocity_step = round_fractions[start + 1] - round_fractions[start]
        for channel in range(start, start + 256):
            midpoint_velocity = round_fractions[channel]
            left_velocity = midpoint_velocity - velocity_step / 2
            midpoint_displacement = endpoint_displacement + dt * (left_velocity + midpoint_velocity) / 4
            assert geometry[channel] == pytest.approx(0.16 * midpoint_displacement / dwell_mean, abs=1e-15)
            endpoint_displacement += dt * midpoint_velocity
        assert endpoint_displacement == 0.0
    assert geometry[:256] == pytest.approx([-value for value in reversed(geometry[256:])], abs=1e-15)
    assert geometry[127] < geometry[0] < 0 < geometry[511] < geometry[384]
    assert single[0] > single[255] and round_trip[0] > round_trip[127] and round_trip[511] > round_trip[384]
    blank_rates = _expected_rates(DEFAULTS | {"source_mode": 1, "drive_mode": 1})
    assert (blank_rates[127], blank_rates[384]) == pytest.approx((46.9534, 50.8494), abs=0.00005)


def _transmission(absorber, vmax, mode=0):
    settings = DEFAULTS | {"source_mode": 1, "velocity_max_mm_s": vmax, "drive_mode": mode}
    reference = _expected_rates(settings)
    sample = _expected_rates(settings | {"absorber": absorber})
    return tuple((count - 0.20) / (empty - 0.20) for count, empty in zip(sample, reference))


def _valleys(values):
    return [k for k in range(1, len(values) - 1) if values[k - 1] > values[k] < values[k + 1]]


@pytest.mark.parametrize("vmax, channels", [
    (4.0, (58.64, 201.74, 309.26, 452.36)),
    (8.0, (85.52, 157.07, 228.62, 282.38, 353.93, 425.48)),
    (10.0, (119.51, 176.75, 234.00, 277.00, 334.25, 391.49)),
    (12.0, (142.18, 189.88, 237.58, 273.42, 321.12, 368.82)),
])
def test_iron_valleys_and_truncation(vmax, channels):
    assert _valleys(_transmission(1, vmax)) == pytest.approx(channels, abs=0.55)


@pytest.mark.parametrize("absorber, vmax, lines", [
    (4, 8.0, HEMATITE_LINES[1:-1]),
    (4, 10.0, HEMATITE_LINES),
    (4, 12.0, HEMATITE_LINES),
    (2, 8.0, (-0.090,)),
    (3, 8.0, (-1.1095, 0.5955)),
])
def test_other_absorber_line_positions(absorber, vmax, lines):
    expected = [(v + vmax) * 512 / (2 * vmax) - 0.5 for v in lines]
    assert _valleys(_transmission(absorber, vmax)) == pytest.approx(expected, abs=0.55)


@pytest.mark.parametrize("absorber, nonresonant, fwhm, lines, depths", [
    (0, 1.00, 0.0, (), ()),
    (1, 0.88, 0.28, IRON_LINES, (0.18, 0.12, 0.06, 0.06, 0.12, 0.18)),
    (2, 0.88, 0.34, (-0.090,), (0.20,)),
    (3, 0.90, 0.28, (-1.1095, 0.5955), (0.15, 0.15)),
    (4, 0.86, 0.30, HEMATITE_LINES, (0.16, 0.11, 0.055, 0.055, 0.11, 0.16)),
])
def test_lorentzian_depth_width_and_nonresonant_transmission(absorber, nonresonant, fwhm, lines, depths):
    expected = []
    for channel in range(512):
        v = -12 + 24 * (channel + 0.5) / 512
        loss = sum(depth / (1 + (2 * (v - center) / fwhm)**2) for center, depth in zip(lines, depths))
        expected.append(nonresonant * (1 - loss))
    assert _transmission(absorber, 12.0) == pytest.approx(expected, abs=1e-14)


@pytest.mark.parametrize("absorber, forward_valleys", [
    (1, [43, 78, 114, 141, 177, 212]),
    (3, [110, 137]),
])
def test_round_trip_spectra_mirror_after_baseline_normalization(absorber, forward_valleys):
    transmission = _transmission(absorber, 8.0, mode=1)
    forward, reverse = transmission[:256], transmission[256:]
    assert forward == pytest.approx(reverse[::-1], abs=1e-14)
    assert _valleys(forward) == forward_valleys
    assert _valleys(reverse) == [255 - channel for channel in reversed(forward_valleys)]


def test_velocity_calibration_conditions_follow_the_observation():
    work = Workbench(definitions={EXPERIMENT.id: EXPERIMENT}, seed=187)
    work.set_output(SPECTRUM_OUTPUT, True)
    work.configure({"source_mode": 1, "absorber": 1})
    work.start(1)
    work.advance(1)
    calibration = work.calibrate(85.52, -5.312, 425.48, 5.312)
    assert dict(calibration.conditions) == {"velocity_max_mm_s": 8.0, "drive_mode": 0}
    assert (calibration.quantity, calibration.unit) == ("velocity", "mm/s")
    assert work.readout()["coordinate"] is not None

    def observe(**settings):
        work.clear()
        work.configure(settings)
        work.start(1)
        work.advance(1)
        return work.readout()

    for settings in ({"absorber": 4}, {"source_mode": 0}, {"source_mode": 1}):
        assert observe(**settings)["coordinate"] is not None
        assert work.active_calibration() is calibration
    for changed, original in (({"velocity_max_mm_s": 4.0}, {"velocity_max_mm_s": 8.0}),
                              ({"drive_mode": 1}, {"drive_mode": 0})):
        readout = observe(**changed)
        assert readout["coordinate"] is None
        assert readout["centroid"] is not None
        assert work.active_calibration() is None
        assert observe(**original)["coordinate"] is not None


def test_public_particle_flow_contains_only_apparatus_path_and_controls(tmp_path):
    app = Application({EXPERIMENT.id: EXPERIMENT}, tmp_path, lambda: 0)
    state = app.open({"experiment": EXPERIMENT.id, "seed": 187})
    for source_mode, path in ((0, []), (1, ["source", "absorber", "detector"])):
        settings = {"source_mode": source_mode, "absorber": 4, "drive_mode": 1, "velocity_max_mm_s": 10.0}
        expected = dict(kind="mossbauer", path=path, absorber=4, velocity_max_mm_s=10.0, drive_mode=1)
        assert dict(EXPERIMENT.particle_flow(settings)) == expected
        updated = app.request("/api/action", dict(session=state["id"], action="configure", values=settings))
        assert updated["particle_flow"] == expected


def test_background_and_source_rates():
    for mode in (0, 1):
        settings = DEFAULTS | {"absorber": 4, "drive_mode": mode}
        assert _expected_rates(settings) == (0.20,) * 512
        unabsorbed = _expected_rates(settings | {"source_mode": 1, "absorber": 0})
        assert fsum(unabsorbed) == pytest.approx(25702.4)
        assert unabsorbed == pytest.approx(tuple(0.20 + 50 * w for w in _SCANS[mode][1]))


def test_seed_reproducibility_and_zero_exposure():
    settings = DEFAULTS | {"source_mode": 1, "absorber": 1}
    rng = Random(187)
    state = rng.getstate()
    assert measure(settings, 10, 10, rng) == {SPECTRUM_OUTPUT: (0,) * 512}
    assert rng.getstate() == state
    measured = measure(settings, 10, 12, rng)
    assert measured == measure(settings, 0, 2, Random(187))
    assert measured != measure(settings, 0, 2, Random(188))
    assert len(measured[SPECTRUM_OUTPUT]) == 512
    assert all(isinstance(count, int) and count >= 0 for count in measured[SPECTRUM_OUTPUT])


def test_split_exposures_add_in_distribution():
    settings = DEFAULTS | {"source_mode": 1, "absorber": 1}
    channel = 86
    expected = _expected_rates(settings)[channel] * 5
    runs = 192
    whole, split = [], []
    for seed in range(runs):
        rng = Random(seed)
        whole.append(measure(settings, 0, 5, rng)[SPECTRUM_OUTPUT][channel])
        first = measure(settings, 0, 2, rng)[SPECTRUM_OUTPUT][channel]
        second = measure(settings, 2, 5, rng)[SPECTRUM_OUTPUT][channel]
        split.append(first + second)
    for samples in (whole, split):
        assert mean(samples) == pytest.approx(expected, abs=4 * sqrt(expected / runs))
        assert variance(samples) == pytest.approx(expected, rel=0.4)
