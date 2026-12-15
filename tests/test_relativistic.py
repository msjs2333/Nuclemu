"""REL kinematics, independent spectrum calibration and measurement exchange."""

from math import exp, sqrt
from random import Random

import pytest

from nuclemu.catalog import describe, discover
from nuclemu.core import Session
from nuclemu.exchange import (
    bind_calibration, cache_calibration, capture_session, decode_measurement, export_item,
    import_item, load_item, load_package, reopen_session, save_package,
)
from nuclemu.experiments import relativistic as rel
from nuclemu.responses import response_id
from nuclemu.results import roi_centroid
from nuclemu.web_session import Application
from nuclemu.workbench import Workbench


EXPERIMENT = rel.EXPERIMENT
REFERENCE_LINES = (0.5110, 1.1732, 1.8361)
REFERENCE_ROIS = ((170, 240), (415, 525), (670, 800))


def spectrum(exposure, seed=187, **settings):
    session = Session(EXPERIMENT, seed=seed)
    session.configure(settings)
    session.set_output("rel_detector", True)
    session.start(exposure, device="mca")
    session.advance(exposure)
    return session.instrument("mca").counts


def test_discovery_and_apparatus_bindings():
    assert discover()["relativistic"] is EXPERIMENT
    entry = describe(EXPERIMENT)
    assert (entry["title"], entry["short_code"]) == ("相对论电子的动量与动能", "REL")
    assert [(part["id"], part["kind"], part["illustration"], part["parameters"])
            for part in entry["components"]] == [
        ("source", "source", "source", ("source_mode",)),
        ("magnet", "sample", "foil", ("magnetic_field_mt", "bend_radius_cm")),
        ("detector", "detector", "silicon", ()),
        ("mca", "instrument", "mca", ()),
    ]
    assert [(link["source"], link["target"], link["kind"]) for link in entry["connections"]] == [
        ("source", "magnet", "particle"), ("magnet", "detector", "particle"),
        ("detector", "mca", "signal"),
    ]
    device, = entry["devices"]
    assert (device["id"], device["kind"], device["channels"], device["input"]) == (
        "mca", "spectrum", 1024, "rel_detector",
    )
    assert device["axis"] == {"quantity": "energy", "unit": "MeV"}
    assert device["calibration_parameters"] == ()
    instrument, = entry["bindings"]["instruments"]
    switch, = entry["bindings"]["switches"]
    assert (instrument["component"], instrument["devices"]) == ("mca", ["mca"])
    assert (switch["component"], switch["outputs"]) == ("detector", ["rel_detector"])
    assert entry["outputs"][0]["response"] == response_id(rel.RESPONSE)


def test_settings_defaults_and_inclusive_boundaries():
    session = Session(EXPERIMENT)
    assert session.settings == dict(source_mode=0, magnetic_field_mt=80, bend_radius_cm=5)
    for settings in (dict(source_mode=1, magnetic_field_mt=20, bend_radius_cm=4),
                     dict(source_mode=2, magnetic_field_mt=180, bend_radius_cm=6)):
        session.configure(settings)
        assert session.settings == settings


@pytest.mark.parametrize(("key", "value"), [
    ("source_mode", -1), ("source_mode", 3), ("source_mode", 1.5),
    ("magnetic_field_mt", 19), ("magnetic_field_mt", 181), ("magnetic_field_mt", 80.5),
    ("bend_radius_cm", 3), ("bend_radius_cm", 7), ("bend_radius_cm", 4.5),
])
def test_settings_reject_invalid_values(key, value):
    with pytest.raises(ValueError, match=key):
        Session(EXPERIMENT).configure({key: value})


@pytest.mark.parametrize(("kinetic_mev", "loss_mev"), [
    (0.10, 0.0654), (0.15, 0.0654), (0.175, 0.0608), (0.25, 0.0517),
    (0.50, 0.04055), (1.25, 0.0366875), (2.25, 0.03745), (2.50, 0.0378), (3.00, 0.0378),
])
def test_window_loss_interpolates_the_aluminum_table_in_kinetic_energy(kinetic_mev, loss_mev):
    assert rel.window_energy_loss(kinetic_mev) == pytest.approx(loss_mev, abs=1e-10)


@pytest.mark.parametrize(("field", "radius", "momentum", "kinetic", "deposited", "rate"), [
    (30, 5, 0.449688687, 0.169691760, 0.107915043, 22.514159),
    (40, 5, 0.599584916, 0.276796708, 0.227508411, 36.065458),
    (80, 5, 1.199169832, 0.792507173, 0.754979747, 79.544683),
    (120, 5, 1.798754748, 1.358931148, 1.322281774, 68.622748),
    (160, 5, 2.398339664, 1.941174182, 1.904133008, 16.508757),
    (120, 4, 1.439003798, 1.016041278, 0.979271893, 82.704601),
])
def test_selected_electron_kinematics_and_peak_rates(field, radius, momentum, kinetic, deposited, rate):
    measured_rigidity = rel.selected_momentum(field, radius)
    assert measured_rigidity == pytest.approx(momentum, abs=1e-8)
    measured_kinetic = rel.relativistic_kinetic_energy(measured_rigidity)
    assert measured_kinetic == pytest.approx(kinetic, abs=1e-8)
    assert rel.deposited_energy(measured_kinetic) == pytest.approx(deposited, abs=1e-8)
    assert rel.expected_peak_rate(measured_rigidity) == pytest.approx(rate, abs=1e-6)


def test_equal_rigidities_and_fixed_seed_produce_the_same_observation():
    first = rel.selected_momentum(120, 4)
    second = rel.selected_momentum(80, 6)
    assert first == second
    assert rel.expected_peak_rate(first) == rel.expected_peak_rate(second)
    counts = spectrum(60, source_mode=1, magnetic_field_mt=120, bend_radius_cm=4)
    assert counts == spectrum(60, source_mode=1, magnetic_field_mt=80, bend_radius_cm=6)
    assert counts != spectrum(60, seed=188, source_mode=1, magnetic_field_mt=120, bend_radius_cm=4)


def test_beta_signal_disappears_at_the_endpoint_or_when_stopped_in_the_window():
    endpoint_momentum = sqrt(2.280 * (2.280 + 2 * 0.51099895))
    assert rel.expected_peak_rate(endpoint_momentum) == 0
    assert rel.expected_peak_rate(endpoint_momentum - 0.001) > 0
    assert rel.deposited_energy(0.05) == 0
    background = spectrum(60, source_mode=0)
    assert spectrum(60, source_mode=1, magnetic_field_mt=20, bend_radius_cm=4) == background
    assert spectrum(60, source_mode=1, magnetic_field_mt=180, bend_radius_cm=6) == background


@pytest.mark.parametrize("mode", [0, 1, 2])
def test_zero_exposure_returns_empty_histogram_without_sampling(mode):
    settings = dict(source_mode=mode, magnetic_field_mt=80, bend_radius_cm=5)
    rng = Random(187)
    assert rel.measure(settings, 21, 21, rng) == {"rel_detector": [0] * 1024}
    assert rng.getstate() == Random(187).getstate()


@pytest.fixture(scope="module")
def background():
    exposure = 1800
    return exposure, spectrum(exposure, seed=83)


def test_empty_source_background_rate_and_shape(background):
    exposure, counts = background
    weights = [exp(-channel / 320) for channel in range(1024)]
    expected_scale = 5.0 * exposure / sum(weights)
    for first in range(0, 1024, 128):
        last = first + 128
        expected = expected_scale * sum(weights[first:last])
        assert sum(counts[first:last]) == pytest.approx(expected, abs=5 * sqrt(expected))


@pytest.fixture(scope="module")
def calibrated_reference():
    bench = Workbench(definitions={EXPERIMENT.id: EXPERIMENT}, seed=187)
    bench.configure(dict(source_mode=2, magnetic_field_mt=20, bend_radius_cm=4))
    bench.set_output("rel_detector", True)
    bench.start(240)
    bench.advance(240)
    reference = bench.observation().counts
    low, _, high = (roi_centroid(reference, *roi) for roi in REFERENCE_ROIS)
    calibration = bench.calibrate(low, REFERENCE_LINES[0], high, REFERENCE_LINES[2])
    return bench, calibration, reference


def peak_statistics(counts, exposure, background, roi):
    background_time, background_counts = background
    scale = exposure / background_time
    first, last = roi
    channels = range(first, last + 1)
    net = {k: counts[k] - scale * background_counts[k] for k in channels}
    area = sum(net.values())
    centre = sum(k * net[k] for k in channels) / area
    width = sqrt(sum((k - centre)**2 * net[k] for k in channels) / area)
    uncertainty = sqrt(sum((k - centre)**2 * (counts[k] + scale**2 * background_counts[k])
                           for k in channels)) / area
    return centre, width, uncertainty, area / exposure


def test_reference_calibration_is_independent_of_source_and_magnet_settings(calibrated_reference, background):
    bench, calibration, reference = calibrated_reference
    assert reference == spectrum(240, source_mode=2, magnetic_field_mt=180, bend_radius_cm=6)
    assert calibration.conditions == ()
    middle = roi_centroid(reference, *REFERENCE_ROIS[1])
    assert calibration.coordinate(middle) == pytest.approx(1.1732, abs=0.002)
    for energy, roi in zip(REFERENCE_LINES, REFERENCE_ROIS):
        _, sigma_ch, _, rate = peak_statistics(reference, 240, background, roi)
        assert sigma_ch * 0.0025 == pytest.approx(0.030 * sqrt(energy), rel=0.06)
        assert rate == pytest.approx(35, abs=2)

    bench.clear()
    bench.configure(dict(source_mode=1, magnetic_field_mt=80, bend_radius_cm=6))
    bench.start(60)
    bench.advance(60)
    assert bench.active_calibration() == calibration
    readout = bench.readout(310, 475)
    assert readout["coordinate"] == pytest.approx(0.979272, abs=0.004)


@pytest.mark.parametrize(("field", "roi", "kinetic", "classical", "sigma", "rate"), [
    (40, (60, 120), 0.276797, 0.351764, 0.0183, 36.07),
    (80, (241, 363), 0.792507, 1.407056, 0.0379, 79.54),
    (120, (438, 620), 1.358931, 3.165876, 0.0553, 68.62),
    (160, (640, 885), 1.941174, 5.628224, 0.0718, 16.51),
])
def test_calibrated_electron_spectra_distinguish_the_energy_relations(
    field, roi, kinetic, classical, sigma, rate, calibrated_reference, background,
):
    _, calibration, _ = calibrated_reference
    exposure = 180
    counts = spectrum(exposure, source_mode=1, magnetic_field_mt=field, bend_radius_cm=5)
    centroid, sigma_ch, centroid_se_ch, net_rate = peak_statistics(counts, exposure, background, roi)
    observed_deposit = calibration.coordinate(centroid)
    # Use only the independently calibrated peak and the published window for
    # the correction, solving T = E_dep + loss(T) by fixed-point iteration.
    corrected = observed_deposit
    for _ in range(8):
        corrected = observed_deposit + rel.window_energy_loss(corrected)
    assert corrected == pytest.approx(kinetic, abs=0.004)
    pc = rel.selected_momentum(field, 5)
    classical_energy = rel.classical_kinetic_energy(pc)
    assert classical_energy == pytest.approx(classical, abs=1e-6)
    calibrated_channel_width = calibration.coordinate(1) - calibration.coordinate(0)
    # Include a conservative calibration and correction allowance in addition
    # to the centroid counting uncertainty.
    energy_uncertainty = 0.004 + centroid_se_ch * calibrated_channel_width
    assert abs(corrected - classical_energy) > 10 * energy_uncertainty
    assert sigma_ch * calibrated_channel_width == pytest.approx(sigma, rel=0.06)
    assert net_rate == pytest.approx(rate, rel=0.06)


@pytest.mark.parametrize(("mode", "path"), [
    (0, []), (1, ["source", "magnet", "detector"]), (2, ["source", "detector"]),
])
def test_particle_flow_and_web_state_expose_only_controls_and_nominal_path(tmp_path, mode, path):
    app = Application({EXPERIMENT.id: EXPERIMENT}, str(tmp_path), lambda: 0.0)
    opened = app.open(dict(experiment=EXPERIMENT.id))
    settings = dict(source_mode=mode, magnetic_field_mt=180, bend_radius_cm=6)
    state = app.request("/api/action", dict(session=opened["id"], action="configure", values=settings))
    expected = dict(kind="relativistic", **settings, path=path)
    assert rel.particle_flow(settings) == expected
    assert state["particle_flow"] == expected
    assert state["definition"]["outputs"][0]["response"] == response_id(rel.RESPONSE)


def test_portable_and_item_round_trips_keep_calibration_conditions_and_every_channel(tmp_path, calibrated_reference):
    _, calibration, _ = calibrated_reference
    session = Session(EXPERIMENT, seed=187)
    session.set_output("rel_detector", True)
    settings_rows = [dict(source_mode=1, magnetic_field_mt=field, bend_radius_cm=radius)
                     for field, radius in ((80, 5), (120, 4))]
    snapshots = []
    for settings in settings_rows:
        session.clear(device="mca")
        session.configure(settings)
        session.start(12, device="mca")
        session.advance(12)
        snapshots.append(session.snapshot("mca"))
    document = capture_session(session)
    measurement_ids = [item["id"] for item in document["items"]]
    calibration_id = cache_calibration(document, calibration)
    for identity in measurement_ids:
        bind_calibration(document, identity, calibration_id)
    path = tmp_path / "REL.nuclemu"
    save_package(path, document)
    loaded = load_package(path)
    reopened = reopen_session(loaded, EXPERIMENT)
    assert reopened.settings == settings_rows[-1]
    assert reopened.snapshots == tuple(snapshots)

    for identity, snapshot, settings in zip(measurement_ids, snapshots, settings_rows):
        for file_format in ("csv", "json"):
            item = load_item(export_item(loaded, identity, file_format))
            target = capture_session(Session(EXPERIMENT))
            imported = import_item(target, item, identity)
            decoded = decode_measurement(target, EXPERIMENT, "mca", imported)
            assert decoded.calibration == calibration
            assert (decoded.snapshot.exposure_s, decoded.snapshot.counts) == (12, snapshot.counts)
            segment, = decoded.snapshot.segments
            assert segment.settings == settings
            assert segment.readings["mca"] == snapshot.counts
