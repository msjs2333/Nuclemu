import csv
from dataclasses import FrozenInstanceError, replace
from io import StringIO
import json

import pytest

from nuclemu.axes import Axis
from nuclemu.catalog import describe, discover
from nuclemu.core import Axis as CoreAxis, Session
from nuclemu.exchange import capture_session, load_item, load_package, package_bytes
from nuclemu.experiments.counting import EXPERIMENT as COUNTING
from nuclemu.results import ANALYSIS_CSV_FORMAT, Calibration, collect, save_product, snapshot_product, write_product


NATIVE = Axis("velocity", "mm/s")


def calibration(*points, **kwargs):
    return Calibration("native", "mca", 1024, *points, quantity=NATIVE.quantity,
                       unit=NATIVE.unit, **kwargs)


def test_axis_is_immutable_and_compares_both_fields_without_unit_conversion():
    assert CoreAxis is Axis
    assert Axis.from_document(NATIVE.document()) == NATIVE
    assert NATIVE != Axis("velocity", "m/s")
    assert NATIVE != Axis("displacement", "mm/s")
    assert NATIVE != Axis("Velocity", "mm/s")
    with pytest.raises(FrozenInstanceError):
        NATIVE.unit = "cm/s"


@pytest.mark.parametrize("quantity,unit", [("", "mm/s"), (" ", "mm/s"), (True, "mm/s"),
                                           ("velocity", ""), ("velocity", " "), ("velocity", 1)])
def test_invalid_axis(quantity, unit):
    with pytest.raises(ValueError):
        Axis(quantity, unit)


def test_native_calibration_requires_keyword_dimensions_and_supports_full_domain():
    points = ("native", "mca", 1024, 0, -5, 1000, 5)
    with pytest.raises(TypeError):
        Calibration(*points)
    with pytest.raises(TypeError):
        Calibration(*points, "velocity", "mm/s")

    mapping = calibration(0, -5, 1000, 5)
    assert mapping.coordinate(0) == -5
    assert mapping.coordinate(500) == 0
    assert mapping.coordinate(1000) == 5
    assert mapping.coordinate(1023) == pytest.approx(5.23)
    reversed_mapping = calibration(200, 5, 800, -5)
    assert reversed_mapping.coordinate(0) == pytest.approx(25 / 3)
    assert reversed_mapping.coordinate(500) == 0
    assert reversed_mapping.coordinate(1023) < -5


def test_native_coordinate_remains_finite_when_intermediate_slope_overflows():
    assert calibration(0, -1e308, 2, 1e308).coordinate(1) == 0


@pytest.mark.parametrize("channel", [-0.01, 1023.01, True, False, "0", float("inf"), float("nan")])
def test_coordinate_rejects_channels_outside_the_numeric_domain(channel):
    with pytest.raises(ValueError, match="instrument range"):
        calibration(0, -5, 1000, 5).coordinate(channel)


@pytest.mark.parametrize("points", [(0, -5, 1023.1, 5), (2, -5, 1, 5), (1, -5, 1, 5),
                                     (0, -5, 1, -5), (0, "0", 1, 5), (0, 0, 1, float("inf"))])
def test_invalid_calibration_points(points):
    with pytest.raises(ValueError):
        calibration(*points)


@pytest.mark.parametrize("channels", [True, False, 1, 1024.0, "1024"])
def test_invalid_instrument_channels(channels):
    with pytest.raises(ValueError, match="channels"):
        replace(calibration(0, -5, 1000, 5), channels=channels)


def test_calibration_checks_exact_axis_and_only_bound_settings():
    mapping = calibration(0, -5, 1000, 5, conditions=(("gain", 1),))
    for axis in (NATIVE, NATIVE.document()):
        mapping.check("native", "mca", 1024, ("gain",), axis)
    for axis in (None, Axis("velocity", "m/s"), Axis("energy", "mm/s"),
                 {"quantity": "velocity", "unit": "mm/s", "extra": True}, {"unit": True}):
        with pytest.raises(ValueError, match="[Aa]xis"):
            mapping.check("native", "mca", 1024, ("gain",), axis)
    with pytest.raises(ValueError, match="configuration"):
        mapping.check("native", "mca", 1024.0, ("gain",), NATIVE)
    with pytest.raises(ValueError, match="calibration parameters"):
        mapping.check("native", "mca", 1024, (), NATIVE)
    assert mapping.applies_to({"gain": 1, "foil": 2})
    assert not mapping.applies_to({"gain": True})
    assert not mapping.applies_to({})


@pytest.mark.parametrize("conditions", [(("gain", True),), (("gain", 1), ("gain", 2)),
                                         ((2, 3),), (("gain", float("nan")),)])
def test_calibration_rejects_invalid_conditions(conditions):
    with pytest.raises(ValueError, match="conditions"):
        calibration(0, -5, 1000, 5, conditions=conditions)


def test_calibration_document_is_exact_and_round_trips_custom_text(tmp_path):
    mapping = Calibration("native", "mca", 1024, 0, -5, 1000, 5,
                          quantity="displacement", unit="\u03bcm")
    expected = {
        "format": "nuclemu.calibration/3", "mapping": "linear", "domain": [0, 1023],
        "experiment": "native", "device": "mca", "channels": 1024,
        "channel1": 0, "value1": -5, "channel2": 1000, "value2": 5,
        "quantity": "displacement", "unit": "\u03bcm", "conditions": {},
    }
    assert mapping.document() == expected
    assert Calibration.from_document(expected).document() == expected
    path = tmp_path / "calibration.json"
    mapping.save(path)
    assert Calibration.load(path) == mapping
    assert json.loads(path.read_text(encoding="utf-8")) == expected


@pytest.mark.parametrize("changes", [{"mapping": "quadratic"}, {"domain": [False, 1023]},
                                      {"domain": [0, 1024]}, {"domain": [0, 1023.0]},
                                      {"domain": (0, 1023)}, {"conditions": []},
                                      {"value1": False}, {"energy1": 0}, {"unit": None}])
def test_calibration_document_rejects_malformed_metadata(changes):
    document = calibration(0, -5, 1000, 5).document()
    with pytest.raises(ValueError):
        Calibration.from_document(dict(document, **changes))


def test_calibration_document_requires_conditions_even_when_empty():
    document = calibration(0, -5, 1000, 5).document()
    del document["conditions"]
    with pytest.raises(ValueError, match="conditions"):
        Calibration.from_document(document)


def test_products_declare_axes_independently_of_count_and_time_units():
    definitions = discover()
    assert {d.axis for e in definitions.values() for d in e.devices if d.kind == "spectrum"} == {
        Axis("energy", "MeV"),
        Axis("energy", "keV"),
        Axis("velocity", "mm/s"),
        Axis("time", "ns"),
        Axis("time", "µs"),
    }
    for experiment in definitions.values():
        product = collect(experiment, (), seed=42)
        assert product["format"] == "nuclemu.measurement/2"
        for device in describe(experiment)["devices"]:
            info = product["devices"][device["id"]]
            assert info["axis"] == device["axis"]
            if device["kind"] == "counter":
                assert info["axis"] is None
            assert (info["unit"], info["time_unit"]) == ("count", "s")


@pytest.mark.parametrize("missing", [None, "segment", "window"])
def test_snapshot_uses_sampled_signal_provenance_in_segments_and_windows(missing):
    session = Session(COUNTING, seed=42)
    device = COUNTING.devices[0]
    session.set_output(device.input, True)
    session.start(device=device.id, window_s=1)
    session.advance(1.5)
    session.stop(device=device.id)
    snapshot = replace(session.snapshot(device.id, cache=False), id=1)
    assert len(snapshot.windows) == 2
    signal = snapshot.segments[0].signal.document()
    assert signal == {"input": device.input, "consumers": [device.id]}

    if missing == "segment":
        snapshot = replace(snapshot, segments=(replace(snapshot.segments[0], signal=None),))
    if missing == "window":
        first, last = snapshot.windows
        parts = (replace(first.parts[0], signal=None),)
        snapshot = replace(snapshot, windows=(replace(first, parts=parts), last))
    if missing is not None:
        with pytest.raises(ValueError, match="signal input provenance"):
            snapshot_product(COUNTING, snapshot, session.seed)
        with pytest.raises(ValueError, match="signal input provenance"):
            capture_session(session, additional_snapshots=(snapshot,))
    else:
        product = snapshot_product(COUNTING, snapshot, session.seed)
        assert product["segments"][0]["signal"] == signal
        assert product["windows"][0]["parts"][0]["signal"] == signal
        document = capture_session(session, additional_snapshots=(snapshot,))
        assert load_package(package_bytes(document))["items"][0]["document"] == product


def test_analysis_csv_keeps_axes_without_calibration_and_leaves_counter_fields_empty():
    product = {
        "format": "nuclemu.measurement/2",
        "experiment": "native",
        "devices": {"mca": {"axis": NATIVE.document()}, "counter": {"axis": None}},
        "segments": [{"start_s": 0, "end_s": 1, "settings": {}, "acquisition": 1,
                      "readings": {"mca": [1, 0], "counter": [6]}}],
    }
    stream = StringIO()
    write_product(stream, "csv", product)
    with pytest.raises(ValueError):
        load_item(stream.getvalue().encode("utf-8"))
    stream.seek(0)
    rows = list(csv.DictReader(stream))
    assert [row["format"] for row in rows] == [ANALYSIS_CSV_FORMAT] * 3
    assert [(row["quantity"], row["unit"], row["coordinate"], row["counts"]) for row in rows] == [
        ("velocity", "mm/s", "", "1"), ("velocity", "mm/s", "", "0"), ("", "", "", "6"),
    ]


def test_incompatible_calibration_cannot_overwrite_a_completed_export(tmp_path):
    product = {
        "format": "nuclemu.measurement/2",
        "experiment": "native",
        "devices": {"mca": {"channels": 1024, "axis": NATIVE.document()}},
        "segments": [{"start_s": 0, "end_s": 1, "settings": {}, "acquisition": 1,
                      "readings": {"mca": [0] * 1024}}],
    }
    path = tmp_path / "analysis.json"
    save_product(path, product, calibration=calibration(0, -5, 1000, 5))
    original = path.read_bytes()
    assert json.loads(original)["calibration"] == calibration(0, -5, 1000, 5).document()
    with pytest.raises(ValueError, match="axis"):
        save_product(path, product, calibration=replace(calibration(0, -5, 1000, 5), unit="m/s"))
    assert path.read_bytes() == original
