"""GSC physics and acquisition through the shared workbench and file interfaces."""

from math import exp, log, sqrt
from random import Random

import pytest

from nuclemu.catalog import describe, discover
from nuclemu.core import Session
from nuclemu.exchange import (
    bind_calibration, cache_calibration, capture_session, decode_measurement,
    export_item, import_item, load_item, load_package, reopen_session, save_package,
)
from nuclemu.experiments.scintillation import (
    COUNTER_OUTPUT, EXPERIMENT, SPECTRUM_OUTPUT, expected_rates, gain_factor,
    lead_transmission, measure, particle_flow, pmt_noise_rate,
)
from nuclemu.responses import response_id
from nuclemu.results import roi_centroid
from nuclemu.web_session import Application
from nuclemu.workbench import Workbench


DEFAULTS = dict(source_mode=0, lead_mm=0, high_voltage_v=800, threshold_ch=80)
PEAK_ROI = (294, 368)


def sample(exposure, seed, **settings):
    return measure(DEFAULTS | settings, 0, exposure, Random(seed))


def session_at(seed=187, **settings):
    session = Session(EXPERIMENT, seed=seed)
    session.configure(settings)
    session.set_output(SPECTRUM_OUTPUT, True)
    return session


def test_discovery_and_bindings():
    assert discover()["scintillation"] is EXPERIMENT
    entry = describe(EXPERIMENT)
    assert (entry["short_code"], entry["title"]) == ("GSC", "闪烁探测器的 γ 射线测量")
    mca, counter = entry["devices"]
    assert (mca["id"], mca["kind"], mca["channels"], mca["input"]) == (
        "mca", "spectrum", 1024, SPECTRUM_OUTPUT,
    )
    assert mca["axis"] == {"quantity": "energy", "unit": "MeV"}
    assert mca["calibration_parameters"] == ("high_voltage_v",)
    assert (counter["id"], counter["kind"], counter["channels"], counter["input"]) == (
        "counter", "counter", 1, COUNTER_OUTPUT,
    )
    assert [d["devices"] for d in entry["bindings"]["instruments"]] == [["mca"], ["counter"]]
    switch, = entry["bindings"]["switches"]
    assert (switch["id"], switch["component"], switch["outputs"]) == (
        SPECTRUM_OUTPUT, "detector", [SPECTRUM_OUTPUT, COUNTER_OUTPUT],
    )
    assert [o["response"] for o in entry["outputs"]] == [
        response_id(o.response) for o in EXPERIMENT.outputs
    ]


def test_parameter_defaults_and_integer_boundaries():
    session = Session(EXPERIMENT)
    assert session.settings == DEFAULTS
    bounds = {"source_mode": (0, 2), "lead_mm": (0, 20),
              "high_voltage_v": (500, 1000), "threshold_ch": (20, 500)}
    for key, (low, high) in bounds.items():
        for value in (low, high):
            session.configure({key: value})
            assert session.settings[key] == value
        for invalid in (low - 1, high + 1, low + 0.5):
            with pytest.raises(ValueError, match=key):
                session.configure({key: invalid})


def test_zero_exposure_and_empty_source_background():
    rng = Random(19)
    state = rng.getstate()
    assert measure(DEFAULTS, 8, 8, rng) == {SPECTRUM_OUTPUT: (0,) * 1024, COUNTER_OUTPUT: (0,)}
    assert rng.getstate() == state
    exposure = 500
    empty = sample(exposure, 19)
    assert empty == sample(exposure, 19, lead_mm=20)
    assert sum(empty[SPECTRUM_OUTPUT]) / exposure == pytest.approx(126, abs=3)
    background_tail = 6 * exp(-79.5 / 250)
    dark_tail = 120 * exp(-80 / 14)
    assert empty[COUNTER_OUTPUT][0] / exposure == pytest.approx(background_tail + dark_tail, abs=0.5)


def test_high_voltage_plateau_and_noise_rise():
    exposure = 100
    voltages = (500, 750, 800, 850, 950, 1000)
    assert gain_factor(800) == 1
    assert gain_factor(1000) == pytest.approx(3.814697265625)
    assert pmt_noise_rate(900) == pytest.approx(120 * (900 / 800)**4)
    assert pmt_noise_rate(1000) == pytest.approx(120 * (1000 / 800)**4 + 30 * (exp(100 / 28) - 1))

    rates = []
    for voltage in voltages:
        settings = DEFAULTS | dict(source_mode=1, high_voltage_v=voltage)
        observed = sample(exposure, 81, **settings)[COUNTER_OUTPUT][0]
        expected = exposure * sum(expected_rates(settings).values())
        assert observed == pytest.approx(expected, abs=5 * sqrt(expected))
        rates.append(observed / exposure)

    low, first_plateau, nominal, last_plateau, rise, high = rates
    assert low < 1
    assert 200 < first_plateau < nominal < last_plateau < 280
    assert 310 < rise < 360
    assert 560 < high < 615


def test_threshold_scan_uses_the_same_spectrum_and_resolves_the_peak_step():
    exposure = 300
    readings = [sample(exposure, 37, source_mode=1, threshold_ch=threshold)
                for threshold in (20, 80, 220, 250, 290, 370, 500)]
    assert all(row[SPECTRUM_OUTPUT] == readings[0][SPECTRUM_OUTPUT] for row in readings)
    rates = [row[COUNTER_OUTPUT][0] / exposure for row in readings]
    assert all(a > b for a, b in zip(rates, rates[1:]))
    assert rates[3] - rates[4] < 2
    assert rates[4] - rates[5] > 110


def test_reference_peaks_and_voltage_bound_calibration():
    work = Workbench(definitions={"scintillation": EXPERIMENT}, seed=42)
    work.bind_device("mca")
    work.configure({"source_mode": 2})
    work.set_output(SPECTRUM_OUTPUT, True)
    work.start(120)
    work.advance(120)

    reference = work.observation().counts
    rois = ((47, 75), PEAK_ROI, (620, 712))
    centers = [roi_centroid(reference, *roi) for roi in rois]
    assert centers == pytest.approx([61.05, 330.85, 666.25], abs=0.8)
    calibration = work.calibrate(centers[0], 0.1221, centers[2], 1.3325)
    assert calibration.coordinate(centers[1]) == pytest.approx(0.6617, abs=0.002)
    assert calibration.conditions == (("high_voltage_v", 800),)
    assert sample(120, 42, source_mode=2) == sample(120, 42, source_mode=2, lead_mm=20)

    work.clear()
    work.configure({"source_mode": 1, "lead_mm": 15, "threshold_ch": 250})
    assert work.active_calibration() == calibration
    work.configure({"high_voltage_v": 900})
    assert work.active_calibration() is None
    with pytest.raises(ValueError, match="does not match"):
        work.apply_calibration(calibration)
    work.start(2)
    work.advance(1)
    work.configure({"high_voltage_v": 800})
    work.advance(1)
    assert work.observation().conditions is None
    assert work.active_calibration() is None
    work.clear()
    assert work.active_calibration() == calibration


def test_lead_attenuation_from_background_subtracted_peak_area():
    exposure = 600
    first, last = PEAK_ROI
    background = sample(exposure, 24)[SPECTRUM_OUTPUT]
    background_count = sum(background[first:last + 1])
    thicknesses = (0, 5, 10, 15)
    net_rates = []
    for index, thickness in enumerate(thicknesses):
        counts = sample(exposure, 80 + index, source_mode=1, lead_mm=thickness)[SPECTRUM_OUTPUT]
        net_rates.append((sum(counts[first:last + 1]) - background_count) / exposure)
        assert roi_centroid(counts, first, last) == pytest.approx(330.85, abs=1)

    assert net_rates == pytest.approx([120 * exp(-0.12485 * x) for x in thicknesses], rel=0.045)
    center = sum(thicknesses) / len(thicknesses)
    mu = -sum((x - center) * log(rate) for x, rate in zip(thicknesses, net_rates)) / sum(
        (x - center)**2 for x in thicknesses
    )
    assert mu == pytest.approx(0.12485, abs=0.003)
    assert log(2) / mu == pytest.approx(5.55, abs=0.14)
    assert lead_transmission(5.55) == pytest.approx(0.5, abs=0.001)


@pytest.mark.parametrize("voltage", [750, 1000])
def test_shared_pulse_batches_and_independent_instrument_gates(voltage):
    duration = 3
    settings = dict(source_mode=1, high_voltage_v=voltage)
    both = session_at(**settings)
    both.start(duration)
    both.advance(duration)
    spectrum_windows = both.instrument_windows("mca")
    counter_windows = both.instrument_windows("counter")
    assert len(spectrum_windows) == len(counter_windows) == duration
    for spectrum, counter in zip(spectrum_windows, counter_windows):
        in_range = sum(spectrum.counts[80:])
        assert counter.counts[0] >= in_range
        if voltage == 750:
            assert counter.counts[0] == in_range
        else:
            assert counter.counts[0] > in_range

    for device, idle in (("mca", "counter"), ("counter", "mca")):
        single = session_at(**settings)
        single.start(duration, device=device)
        assert not single.instrument(idle).running
        single.advance(duration)
        assert single.instrument_windows(device) == both.instrument_windows(device)
        assert single.instrument_windows(idle) == ()


def test_public_particle_flow_and_web_switch(tmp_path):
    now = [0]
    app = Application({"scintillation": EXPERIMENT}, tmp_path, lambda: now[0])
    state = app.open(dict(experiment="scintillation", seed=187))

    def action(name, **fields):
        return app.request("/api/action", dict(session=state["id"], action=name, **fields))

    for mode, expected_path in ((0, []), (1, ["source", "absorber", "detector"]), (2, ["source", "detector"])):
        settings = dict(source_mode=mode, lead_mm=10)
        expected = dict(kind="scintillation", path=expected_path, absorber_present=True)
        assert particle_flow(DEFAULTS | settings) == expected
        assert action("configure", values=settings)["particle_flow"] == expected

    assert action("output", output=COUNTER_OUTPUT, enabled=True)["output_enabled"] == {
        SPECTRUM_OUTPUT: True, COUNTER_OUTPUT: True,
    }
    action("configure", values={"source_mode": 1, "lead_mm": 0})
    action("start", device="mca", duration=2)
    assert action("start", device="counter", duration=2)["gates"] == {"mca": True, "counter": True}
    now[0] = 2
    measured = app.state(state["id"])
    session = session_at(source_mode=1)
    session.start(2)
    session.advance(2)
    for device in ("mca", "counter"):
        assert measured["instruments"][device]["counts"] == session.instrument(device).counts
    assert action("output", output=SPECTRUM_OUTPUT, enabled=False)["output_enabled"] == {
        SPECTRUM_OUTPUT: False, COUNTER_OUTPUT: False,
    }


def test_package_and_single_item_roundtrip(tmp_path):
    work = Workbench(definitions={"scintillation": EXPERIMENT}, seed=187)
    work.bind_device("mca")
    work.configure({"source_mode": 1})
    work.set_output(SPECTRUM_OUTPUT, True)
    calibration = work.calibrate(61.05, 0.1221, 666.25, 1.3325)
    work.session.start(2.5)
    work.advance(2.5)
    snapshots = {device: work.snapshot(device=device) for device in ("mca", "counter")}
    document = capture_session(work.session)
    items = {item["document"]["snapshot"]["device"]: item["id"] for item in document["items"]}
    bind_calibration(document, items["mca"], cache_calibration(document, calibration))
    path = tmp_path / "GSC.nuclemu"
    save_package(path, document)
    loaded = load_package(path)
    reopened = reopen_session(loaded, EXPERIMENT)
    assert reopened.snapshots == tuple(snapshots.values())
    assert not reopened.running and not any(reopened.output_enabled.values())

    for file_format in ("csv", "json"):
        for device, identity in items.items():
            bundle = load_item(export_item(loaded, identity, file_format))
            target = capture_session(Session(EXPERIMENT))
            imported = import_item(target, bundle, identity)
            decoded = decode_measurement(target, EXPERIMENT, device, imported)
            assert decoded.calibration == (calibration if device == "mca" else None)
            assert decoded.snapshot.counts == snapshots[device].counts
            assert decoded.snapshot.windows == snapshots[device].windows
