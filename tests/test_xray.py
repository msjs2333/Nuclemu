"""XSA apparatus, attenuation, energy calibration and counting statistics."""

from math import exp, fsum, inf, log, nextafter, sqrt
from random import Random
from statistics import NormalDist, mean, variance
from unittest.mock import patch

import pytest

from nuclemu.catalog import describe, discover
from nuclemu.core import Axis, Device, Session
from nuclemu.experiments import xray
from nuclemu.results import roi_centroid
from nuclemu.web_session import Application
from nuclemu.workbench import Workbench


EXPERIMENT = xray.EXPERIMENT
OUTPUT = "xsa_spectrum"
RESPONSE_ID = "sha256:9224ad6b5a051ee8335bbedf0d71a7666af3272bc38a375de83069c99eb1ae8d"
REFERENCE_ROIS = ((138, 155), (338, 358), (646, 670))


def settings(mode=1, material=0, foils=0):
    return dict(source_mode=mode, absorber_material=material, foil_count=foils)


def test_registered_apparatus_and_response_contract():
    assert discover()["xray"] is EXPERIMENT
    assert EXPERIMENT.devices == (
        Device("mca", "spectrum", "多道谱仪", channels=1024, input=OUTPUT,
               axis=Axis("energy", "keV"), calibration_parameters=()),
    )
    entry = describe(EXPERIMENT)
    assert (entry["title"], entry["short_code"]) == ("X 射线能谱与衰减", "XSA")
    assert [(c["id"], c["parameters"], c["illustration"]) for c in entry["components"]] == [
        ("source", ("source_mode",), "source"),
        ("absorber", ("absorber_material", "foil_count"), "foil"),
        ("detector", (), "silicon"),
        ("mca", (), "mca"),
    ]
    assert [(c["source"], c["target"], c["kind"], c["label"]) for c in entry["connections"]] == [
        ("source", "absorber", "particle", "入射 X 射线"),
        ("absorber", "detector", "particle", "透射 X 射线"),
        ("detector", "mca", "signal", "脉冲幅度信号"),
    ]
    assert entry["outputs"] == [dict(id=OUTPUT, label="硅 PIN X 射线探测器多道输出",
                                      channels=1024, unit="count", time_unit="s", response=RESPONSE_ID)]
    assert entry["bindings"]["switches"][0]["outputs"] == [OUTPUT]
    assert entry["bindings"]["instruments"][0]["devices"] == ["mca"]


def test_setting_defaults_and_foil_limits():
    session = Session(EXPERIMENT)
    assert session.settings == settings(mode=0)
    session.configure(settings(mode=2, material=2, foils=8))
    assert session.settings == settings(mode=2, material=2, foils=8)
    for key, value in (("source_mode", 3), ("absorber_material", 3), ("foil_count", -1),
                       ("foil_count", 1.5), ("foil_count", 9)):
        with pytest.raises(ValueError, match=key):
            session.configure({key: value})


@pytest.mark.parametrize(("material", "density", "thickness", "energy", "mass_mu", "mu", "hvl"), [
    (0, 2.6989, 250, 17.444, 5.1248, 1.3831, 501.1),
    (0, 2.6989, 250, 19.608, 3.6453, 0.9838, 704.5),
    (1, 8.960, 20, 17.444, 49.0616, 43.9592, 15.8),
    (1, 8.960, 20, 19.608, 35.6643, 31.9552, 21.7),
    (2, 6.506, 25, 17.444, 16.3405, 10.6311, 65.2),
    (2, 6.506, 25, 19.608, 76.1155, 49.5207, 14.0),
])
def test_nist_coefficients_and_hvl_at_mo_lines(material, density, thickness, energy, mass_mu, mu, hvl):
    coefficient = xray.mass_attenuation(material, energy)
    flow = xray.particle_flow(settings(material=material, foils=1))
    assert flow["thickness_um"] == thickness
    assert flow["areal_density_g_cm2"] == pytest.approx(density * thickness / 10_000)
    linear_per_mm = coefficient * flow["areal_density_g_cm2"] / (thickness / 1000)
    assert coefficient == pytest.approx(mass_mu, abs=0.00005)
    assert linear_per_mm == pytest.approx(mu, abs=0.00005)
    assert 1000 * log(2) / linear_per_mm == pytest.approx(hvl, abs=0.05)


@pytest.mark.parametrize(("material", "coefficient_5", "coefficient_40"), [
    (0, 193.4, 0.5685), (1, 189.9, 4.862), (2, 475.5, 11.39),
])
def test_nist_energy_clamps(material, coefficient_5, coefficient_40):
    assert xray.mass_attenuation(material, 4.0) == xray.mass_attenuation(material, 5.0) == coefficient_5
    assert xray.mass_attenuation(material, 50.0) == xray.mass_attenuation(material, 40.0) == coefficient_40


@pytest.mark.parametrize(("material", "edge", "below", "above", "previous", "following"), [
    (1, 8.9789, 38.29, 278.4, (8.0, 52.55), (10.0, 215.9)),
    (2, 17.9976, 15.01, 94.70, (15.0, 24.63), (20.0, 72.37)),
])
def test_nist_k_edges_preserve_both_branches(material, edge, below, above, previous, following):
    assert xray.mass_attenuation(material, nextafter(edge, -inf)) == pytest.approx(below)
    assert xray.mass_attenuation(material, edge) == above
    assert xray.mass_attenuation(material, nextafter(edge, inf)) == pytest.approx(above)
    assert xray.mass_attenuation(material, sqrt(previous[0] * edge)) == pytest.approx(sqrt(previous[1] * below))
    assert xray.mass_attenuation(material, sqrt(following[0] * edge)) == pytest.approx(sqrt(above * following[1]))


@pytest.mark.parametrize(("mode", "energy", "centre", "fwhm", "total_rate"), [
    (2, 5.895, 146.875, 0.1871, 50.0),
    (2, 13.946, 348.150, 0.2357, 50.0),
    (1, 17.444, 435.600, 0.2539, 180.0),
    (1, 19.608, 489.700, 0.2645, 36.0),
    (2, 26.345, 658.125, 0.2952, 50.0),
])
def test_peak_integrals_channel_centres_and_fwhm(mode, energy, centre, fwhm, total_rate):
    rates = xray.expected_rates(settings(mode))
    first, last = round(centre) - 28, round(centre) + 28
    continuum = xray._MO_CONTINUUM if mode == 1 else (0.0,) * 1024
    net = [rates[i] - 0.0025 - continuum[i] for i in range(first, last + 1)]
    area = fsum(net)
    centroid = roi_centroid(net, 0, len(net) - 1) + first
    # The recorded moments use bin centres. Remove the variance of one bin.
    sigma_ch_squared = fsum((i - centroid)**2 * rate for i, rate in enumerate(net, first)) / area - 1 / 12
    assert area == pytest.approx(total_rate, abs=1e-10)
    assert centroid == pytest.approx(centre, abs=1e-9)
    assert 2 * sqrt(2 * log(2) * sigma_ch_squared) * 0.04 == pytest.approx(fwhm, abs=0.00005)
    normal = NormalDist(energy, sqrt(0.060**2 + 0.00046 * energy))
    for channel in range(round(centre) - 3, round(centre) + 4):
        probability = normal.cdf((channel + 1) * 0.04) - normal.cdf(channel * 0.04)
        assert net[channel - first] == pytest.approx(total_rate * probability, abs=1e-12)


def test_continuum_cutoff_and_zirconium_edge():
    empty = xray.expected_rates(settings(mode=0))
    open_beam = xray.expected_rates(settings())
    zirconium = xray.expected_rates(settings(material=2, foils=2))
    assert empty == (0.0025,) * 1024
    assert fsum(empty) == 2.56
    assert fsum(open_beam) == pytest.approx(2.56 + 180 + 36 + 240)
    assert fsum(xray._MO_CONTINUUM) == pytest.approx(240.0, abs=1e-12)
    assert open_beam[:100] == empty[:100]
    assert open_beam[100] > empty[100]
    assert open_beam[874] > empty[874]  # 34.98 keV
    assert open_beam[875:] == empty[875:]  # 35.02 keV onwards

    # The adjacent centres 17.98 and 18.02 keV straddle the Zr K edge.
    assert (open_beam[450] - empty[450]) / (open_beam[449] - empty[449]) == pytest.approx(1, abs=0.005)
    assert (zirconium[449] - empty[449]) / (open_beam[449] - empty[449]) == pytest.approx(0.613, abs=0.001)
    assert (zirconium[450] - empty[450]) / (open_beam[450] - empty[450]) == pytest.approx(0.046, abs=0.001)


def test_zirconium_thickness_transmits_the_lines_at_incident_energy():
    open_beam = xray.expected_rates(settings())
    areal_density = 6.506 * 0.005
    zirconium = xray.expected_rates(settings(material=2, foils=2))
    for first, last, transmission in ((422, 449, 0.5877), (476, 504, 0.0841)):
        incident = []
        transmitted = []
        for channel in range(first, last + 1):
            continuum = xray._MO_CONTINUUM[channel]
            energy = (channel + 0.5) * 0.04
            attenuation = xray.mass_attenuation(2, energy)
            incident.append(open_beam[channel] - 0.0025 - continuum)
            transmitted.append(zirconium[channel] - 0.0025 - continuum * exp(-attenuation * areal_density))
        assert fsum(transmitted) / fsum(incident) == pytest.approx(transmission, abs=0.0001)


def test_reference_and_energy_calibration_apply_across_source_and_foil_settings():
    bench = Workbench(definitions={EXPERIMENT.id: EXPERIMENT}, seed=187)
    bench.configure(settings(mode=2))
    bench.set_output(OUTPUT, True)
    bench.start(60)
    bench.advance(60)
    reference = bench.observation().counts
    low, middle, high = (roi_centroid(reference, *roi) for roi in REFERENCE_ROIS)
    calibration = bench.calibrate(low, 5.895, high, 26.345)
    assert calibration.unit == "keV"
    assert calibration.conditions == ()
    assert calibration.coordinate(middle) == pytest.approx(13.946, abs=0.012)

    unfiltered = xray.measure(settings(mode=2), 0, 60, Random(187))
    for mode in (0, 1, 2):
        for material in (0, 1, 2):
            bench.clear()
            bench.configure(settings(mode=mode, material=material, foils=8))
            assert bench.active_calibration() == calibration
            if mode == 2:
                measured = xray.measure(bench.session.settings, 0, 60, Random(187))
                assert measured == unfiltered


@pytest.mark.parametrize(("mode", "material", "path", "symbol", "thickness", "areal_density"), [
    (0, 0, [], "Al", 500, 0.134945),
    (1, 1, ["source", "absorber", "detector"], "Cu", 40, 0.03584),
    (2, 2, ["source", "detector"], "Zr", 50, 0.03253),
])
def test_particle_flow_is_public_geometry_only(tmp_path, mode, material, path, symbol, thickness, areal_density):
    app = Application({EXPERIMENT.id: EXPERIMENT}, str(tmp_path), lambda: 0.0)
    opened = app.open(dict(experiment=EXPERIMENT.id))
    values = settings(mode=mode, material=material, foils=2)
    state = app.request("/api/action", dict(session=opened["id"], action="configure", values=values))
    expected = dict(kind="xray", path=path, material=symbol, thickness_um=thickness,
                    areal_density_g_cm2=pytest.approx(areal_density))
    assert xray.particle_flow(values) == state["particle_flow"] == expected
    assert state["definition"]["outputs"][0]["response"] == RESPONSE_ID


def test_each_channel_gets_a_poisson_mean_additive_in_exposure():
    values = settings(material=2, foils=2)
    rng = Random(187)

    def means(start, end):
        with patch.object(xray, "poisson", return_value=0) as poisson:
            xray.measure(values, start, end, rng)
        assert poisson.call_count == 1024
        assert all(call.args[1] is rng for call in poisson.call_args_list)
        return [call.args[0] for call in poisson.call_args_list]

    whole = means(8, 68)
    partial = zip(means(8, 9.25), means(9.25, 37), means(37, 68))
    assert whole == pytest.approx([fsum(channel) for channel in partial], rel=1e-14)
    assert whole == pytest.approx([60 * rate for rate in xray.expected_rates(values)])


def test_whole_and_split_spectra_follow_poisson_statistics():
    values = settings()
    whole_rng, split_rng = Random(187), Random(188)
    channel = 436
    whole, split = [], []
    for _ in range(128):
        whole.append(xray.measure(values, 0, 6, whole_rng)[OUTPUT][channel])
        split.append(xray.measure(values, 0, 2, split_rng)[OUTPUT][channel]
                     + xray.measure(values, 2, 6, split_rng)[OUTPUT][channel])
    expected = 6 * xray.expected_rates(values)[channel]
    for counts in (whole, split):
        assert mean(counts) == pytest.approx(expected, abs=4 * sqrt(expected / len(counts)))
        assert variance(counts) == pytest.approx(expected, rel=0.4)


def test_seeded_sampling_and_zero_exposure():
    values = settings(material=1, foils=2)
    first = xray.measure(values, 0, 60, Random(187))
    assert xray.measure(values, 15, 75, Random(187)) == first
    assert xray.measure(values, 0, 60, Random(188)) != first
    rng = Random(187)
    assert xray.measure(values, 9, 9, rng) == {OUTPUT: (0,) * 1024}
    assert rng.getstate() == Random(187).getstate()
