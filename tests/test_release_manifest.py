"""Cross-check the release manifest against fixtures without loading the application."""

import json
from pathlib import Path
import runpy
import sqlite3
from zipfile import ZipFile

import pytest


PACKAGING = Path(__file__).resolve().parents[1] / "packaging"
SAMPLES = PACKAGING / "samples"
VERIFY = runpy.run_path(str(PACKAGING / "linux" / "verify.py"))
MANIFEST = VERIFY["read_manifest"](SAMPLES)


def test_manifest_registers_each_fixture():
    assert MANIFEST["samples"].keys() == {sample.stem for sample in SAMPLES.glob("*.nuclemu")}
    assert MANIFEST["samples"]


@pytest.mark.parametrize("code", MANIFEST["samples"])
def test_reference_windows_and_calibration_match_the_retained_fixture(code):
    recipe = MANIFEST["samples"][code]
    sample = SAMPLES / f"{code}.nuclemu"
    VERIFY["check_package"](sample, recipe["course"])
    with ZipFile(sample) as archive:
        database = archive.read("experiment.sqlite3")
    with sqlite3.connect(":memory:") as con:
        con.deserialize(database)
        items = [json.loads(row) for row, in con.execute("SELECT data FROM items")]

    measurements = [item["document"] for item in items if item["kind"] == "measurement"]
    calibration = [item["document"] for item in items if item["kind"] == "calibration"]
    assert calibration == ([recipe["calibration"]] if "calibration" in recipe else [])
    assert len(measurements) == len(recipe["devices"])
    assert {item["snapshot"]["device"] for item in measurements} == recipe["devices"].keys()
    for measurement in measurements:
        device = measurement["snapshot"]["device"]
        VERIFY["check_product"](measurement, recipe, MANIFEST, [device])
        assert measurement["snapshot"]["exposure_s"] == MANIFEST["duration_s"]
        VERIFY["check_windows"](measurement["windows"], recipe["devices"][device],
                                MANIFEST["duration_s"], f"{code}/{device}")


def test_window_check_detects_shifted_counts_even_if_total_matches():
    expected = dict(channels=1, window_s=1, window_counts=[10, 20])
    windows = [
        dict(start_exposure_s=0, end_exposure_s=1, window_s=1, complete=True, counts=[20]),
        dict(start_exposure_s=1, end_exposure_s=2, window_s=1, complete=True, counts=[10]),
    ]
    with pytest.raises(AssertionError, match="reference/example"):
        VERIFY["check_windows"](windows, expected, 2, "reference/example")


def test_window_check_detects_a_wrong_preset_on_a_partial_window():
    expected = dict(channels=1, window_s=5, window_counts=[27])
    windows = [dict(start_exposure_s=0, end_exposure_s=3, window_s=6, complete=False, counts=[27])]
    with pytest.raises(AssertionError, match="reference/example"):
        VERIFY["check_windows"](windows, expected, 3, "reference/example")
