"""Student entry points expose response identifiers and measured readings."""

import json
from pathlib import Path
from zipfile import ZipFile

import pytest

from nuclemu.catalog import describe, discover
from nuclemu.cli import main
from nuclemu.exchange import export_item, list_records, load_item, load_package, reopen_session
from nuclemu.responses import is_response_id, response_id
from nuclemu.web_session import Application


SAMPLES = Path(__file__).resolve().parents[1] / "packaging" / "samples"
RELEASE_MANIFEST = json.loads((SAMPLES / "recipes.json").read_text(encoding="utf-8"))
FORBIDDEN_FIELDS = {
    "incident_rate_s", "transmitted_rate_s", "background_rate_s", "transmission",
    "incident_MeV", "residual_MeV", "scattered_energy_MeV",
}
MODEL_DETAILS = ("每线25 s⁻¹", "12 keV标准差", "0.006 MeV/道", "10000exp(-39.5m)",
                 "1600exp(-2.2m)", "0.001 MeV/道", "√E 标度高斯分辨", "5.486 MeV 准直 α 束")


def test_response_identifier_is_canonical_and_exact():
    assert response_id("") == "sha256:e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855"
    value = response_id("探测器")
    assert value == "sha256:2da6a88a3ee7f653e5548e9afca9c2023493d06f87077b667c165c2c489d60a5"
    assert is_response_id(value)
    assert value != response_id("探测器 ")
    for invalid in (None, 1, "", "探测器", value.upper(), value[:-1], value + "\n",
                    "sha256:" + "g" * 64, "sha256:" + value[7:].upper()):
        assert not is_response_id(invalid)


def assert_public_fields(value):
    if isinstance(value, dict):
        assert not FORBIDDEN_FIELDS.intersection(value)
        if "response" in value:
            assert is_response_id(value["response"])
        for child in value.values():
            assert_public_fields(child)
    elif isinstance(value, (list, tuple)):
        for child in value:
            assert_public_fields(child)


def assert_no_model_text(text, course):
    for forbidden in (*MODEL_DETAILS, *(o.response for o in course.outputs if o.response)):
        assert forbidden not in text


@pytest.mark.parametrize("code", RELEASE_MANIFEST["samples"])
def test_built_in_catalog_state_cli_and_archives_keep_only_response_ids(code, tmp_path, capsys):
    recipe = RELEASE_MANIFEST["samples"][code]
    courses = discover()
    course = courses[recipe["course"]]
    expected = {o.id: response_id(o.response) for o in course.outputs}
    entry = describe(course)
    assert {o["id"]: o["response"] for o in entry["outputs"]} == expected

    app = Application(courses, tmp_path, clock=lambda: 0)
    assert entry in app.catalog()["experiments"]
    app.open({"experiment": course.id, "seed": RELEASE_MANIFEST["seed"]})
    fields = (setting.split("=", 1) for setting in recipe["settings"])
    state = app.request("/api/action", dict(session=app.lab.id, action="configure",
                                           values={key: int(value) for key, value in fields}))
    assert state["definition"] == entry
    for public in (entry, state):
        assert_public_fields(public)
        assert_no_model_text(json.dumps(public, ensure_ascii=False), course)

    assert main(["list", course.id], definitions=courses) == 0
    listing = capsys.readouterr().out
    for value in expected.values():
        assert f"response: {value}\n" in listing
    assert_no_model_text(listing, course)

    saved_path = SAMPLES / f"{code}.nuclemu"
    package_path = tmp_path / f"{code}.nuclemu"
    analysis_paths = [tmp_path / "analysis.csv", tmp_path / "analysis.json"]
    duration = recipe.get("duration_s", RELEASE_MANIFEST["duration_s"])
    arguments = ["run", course.id, "--seed", str(RELEASE_MANIFEST["seed"]), "--package", str(package_path)]
    if "steps" in recipe:
        arguments.extend(value for step in recipe["steps"] for value in ("--step", step))
    else:
        arguments.extend(("--duration", str(duration)))
    windows = [f"{device}={spec['window_s']}" for device, spec in recipe["devices"].items()]
    for option, values in (("--set", recipe["settings"]), ("--enable-output", recipe["outputs"]),
                           ("--window", windows),
                           ("--output", map(str, analysis_paths))):
        for value in values:
            arguments.extend((option, value))
    if expected_calibration := recipe.get("calibration"):
        calibration = tmp_path / "calibration.json"
        settings = [value for setting in recipe["settings"] for value in ("--set", setting)]
        points = [str(expected_calibration[key]) for key in ("channel1", "value1", "channel2", "value2")]
        assert main(["calibrate", course.id, *settings, "--device", expected_calibration["device"],
                     "--points", *points, "--output", str(calibration)], definitions=courses) == 0
        arguments.extend(("--calibration", str(calibration)))
    assert main(arguments, definitions=courses) == 0
    assert_no_model_text(capsys.readouterr().out, course)
    for path in analysis_paths:
        assert_no_model_text(path.read_text(encoding="utf-8"), course)

    saved = load_package(saved_path)
    measured = load_package(package_path)
    assert [item["document"] for item in saved["items"]] == [item["document"] for item in measured["items"]]
    for path, package in ((package_path, measured), (saved_path, saved)):
        assert_public_fields(package)
        with ZipFile(path) as archive:
            database = archive.read("experiment.sqlite3").decode("utf-8", errors="replace")
        assert_no_model_text(database, course)
        assert {o["id"]: o["response"] for o in package["definition"]["outputs"]} == expected
        for snapshot in reopen_session(package, course).snapshots:
            device = next(d for d in course.devices if d.id == snapshot.device)
            assert snapshot.axis == device.axis
            assert snapshot.response == expected[device.input]

        for record in list_records(package):
            if record["kind"] != "measurement":
                continue
            json_data = export_item(package, record["id"], "json")
            csv_data = export_item(package, record["id"], "csv")
            for data in (json_data, csv_data):
                assert_no_model_text(data.decode("utf-8"), course)
            header = json.loads(csv_data.splitlines()[0][2:])
            assert_public_fields(header)
            assert {o["id"]: o["response"] for o in header["definition"]["outputs"]} == expected
            bundle = load_item(json_data)
            assert load_item(csv_data) == bundle
            for item in bundle["items"]:
                if item["kind"] == "measurement":
                    context = item["response_context"]
                    assert context["response"] == expected[context["input"]]
