"""Run the teacher directory through the installed-style CLI and portable files."""

from pathlib import Path
import subprocess
import sys

from nuclemu.catalog import discover
from nuclemu.exchange import load_item, load_package, reopen_session


DIRECTORY = Path(__file__).resolve().parents[1] / "examples" / "mixed"


def cli(*args):
    return subprocess.run(
        [sys.executable, "-B", "-m", "nuclemu", "--path", DIRECTORY, *args],
        check=True, capture_output=True, encoding="utf-8",
    ).stdout


def test_teacher_mixed_chassis_cli(tmp_path):
    course = discover([DIRECTORY])["profile-lab"]
    listing = cli("list", course.id)
    assert "位置谱仪" in listing and "监视计数器" in listing
    calibration = tmp_path / "position.json"
    cli("calibrate", course.id, "--device", "profile", "--points", "0", "-100", "100", "100",
        "--output", calibration)
    path = tmp_path / "both.nuclemu"
    result = cli("run", course.id, "--set", "offset=-10", "--enable-output", "monitor",
                 "--duration", "2", "--calibration", calibration, "--package", path)
    assert "spectrum:profile: counts=24" in result and "counter:total: counts=24" in result
    spectrum = cli("run", course.id, "--device", "profile", "--set", "offset=-10",
                   "--enable-output", "position", "--duration", "2", "--roi", "0:100",
                   "--calibration", calibration)
    assert "coordinate=-20 µm" in spectrum
    doc = load_package(path.read_bytes())
    assert "bindings" not in doc["definition"]
    records = {i["document"]["snapshot"]["device"]: i for i in doc["items"] if i["kind"] == "measurement"}
    assert set(records) == {"profile", "total"}
    for device, suffix in (("profile", "csv"), ("total", "json")):
        item = records[device]
        assert "group" not in item
        exported = tmp_path / f"{device}.{suffix}"
        cli("files", "export", path, "--item", item["id"], "--output", exported)
        assert item in load_item(exported.read_bytes())["items"]
        for output in course.outputs:
            assert output.response not in listing + result + str(doc) + exported.read_text(encoding="utf-8")

    reopened = reopen_session(doc, course)
    assert not reopened.running and not any(reopened.output_enabled.values())
    assert reopened.settings["offset"] == -10
    reopened.set_output("position", True)
    reopened.start(1, device="total")
    reopened.advance(1)
    assert reopened.snapshot("total").counts == (12,)
    assert reopened.instrument("profile").acquisition is None
