"""Offline release, transport, platform and CLI contract tests."""

from dataclasses import replace
from hashlib import sha256
from io import BytesIO
import json
from pathlib import Path
import ssl
from threading import Event
from unittest.mock import Mock, patch
from urllib.error import HTTPError

import pytest

from nuclemu import cli, desktop_update, updater
from nuclemu.launcher_settings import LauncherSettings, begin_update_check, load_settings, save_settings

BASE = "https://updates.example/"
NAMES = [
    "Nuclemu-0.1.0-windows-x64-setup.exe",
    "Nuclemu-0.1.0-macos-arm64.dmg",
    "Nuclemu-0.1.0-macos-x86_64.dmg",
    "nuclemu_0.1.0-1_amd64.deb",
    "nuclemu-0.1.0-1-linux-amd64.tar.gz",
]
PAYLOAD = b"package bytes"
DIGEST = sha256(PAYLOAD).hexdigest()


def row(version="v0.1.0", names=(*NAMES, "SHA256SUMS.txt"), **fields):
    return dict(tag_name=version, html_url=BASE + version,
                assets=[dict(name=name, browser_download_url=BASE + name) for name in names], **fields)


def response(data, **headers):
    stream = BytesIO(data)
    stream.headers = headers
    return stream


@pytest.fixture(autouse=True)
def offline(monkeypatch):
    monkeypatch.setattr(updater, "__version__", "0.0.1")
    monkeypatch.setenv("NUCLEMU_UPDATE_FEED", BASE)
    monkeypatch.setattr(updater, "runtime", lambda: "windows-x64")
    monkeypatch.setattr(updater, "_open", Mock(side_effect=AssertionError("unexpected network")))


def listing(*rows, **options):
    return updater.check(open_url=lambda url: response(json.dumps(rows).encode()), **options)


def transport(url):
    return response({BASE: json.dumps([row()]).encode(),
                     BASE + "SHA256SUMS.txt": f"{DIGEST}  {NAMES[0]}\n".encode(),
                     BASE + NAMES[0]: PAYLOAD}[url])


def test_semver_order_and_release_policy():
    versions = ["1.2.0-alpha", "1.2.0-alpha.1", "1.2.0-alpha.beta", "1.2.0-beta",
                "1.2.0-beta.2", "1.2.0-beta.11", "1.2.0-rc.1", "1.2.0", "1.10.0"]
    assert sorted(reversed(versions), key=updater.version_key) == versions
    assert updater.version_key("v1.0.0+build.5") == updater.version_key("1.0.0")
    assert updater.version_key("1.0.0.dev3") < updater.version_key("1.0.0rc2") < updater.version_key("1.0.0rc10")
    rows = [row("v2.0.0", draft=True), row("v1.2.0", prerelease=True), row("v1.1.0-rc.2"),
            row("v1.0.0.dev4"), row("v0.10.0"), row("0.2.0"), row("v10.02.3"), row("v4.0.0-01")]
    assert listing(*rows).latest == "0.10.0"
    assert listing(*rows, prerelease=True).latest == "1.2.0"
    with pytest.raises(ValueError):
        listing(row("bad tag"), row("v1.0.0rc2"))


@pytest.mark.parametrize("index,system,machine,executable", [
    (0, "win32", "AMD64", "nuclemu.exe"),
    (1, "darwin", "arm64", "Nuclemu"),
    (2, "darwin", "x86_64", "nuclemu-cli"),
    (3, "linux", "x86_64", "/opt/nuclemu/nuclemu"),
    (4, "linux", "x86_64", "/home/student/nuclemu"),
    (None, "linux", "aarch64", "nuclemu"),
    (None, "win32", "ARM64", "nuclemu.exe"),
])
def test_published_packages(index, system, machine, executable, monkeypatch):
    monkeypatch.setattr(updater, "runtime", real_runtime)
    monkeypatch.setattr(updater.sys, "platform", system)
    monkeypatch.setattr(updater.sys, "frozen", True, raising=False)
    monkeypatch.setattr(updater.sys, "executable", executable)
    monkeypatch.setattr(updater.platform, "machine", lambda: machine)
    release = listing(row())
    assert release.name == (NAMES[index] if index is not None else None)
    if index is None:
        assert release.guidance
    monkeypatch.setattr(updater.sys, "frozen", False)
    python = listing(row())
    assert python.target == "python" and python.name is None and "pip" in python.guidance


real_runtime = updater.runtime
real_open = updater._open


def test_matching_does_not_fall_back_or_substitute_a_path(monkeypatch):
    for bad in ("../" + NAMES[0], NAMES[0] + ".bak", NAMES[0].replace("0.1.0", "0.1.1")):
        assert listing(row(names=[bad, *NAMES[1:]])).name is None
    monkeypatch.setattr(updater, "runtime", lambda: "linux-deb")
    new = NAMES[3].replace("-1_", "-12_")
    assert listing(row(names=[*NAMES, new, "SHA256SUMS.txt"])).name == new


@pytest.mark.parametrize("current", ["0.1.0", "0.1.0+local", "1.0.0"])
def test_no_downgrade_or_reinstall(current, monkeypatch, tmp_path):
    monkeypatch.setattr(updater, "__version__", current)
    release = listing(row())
    assert not release.available and not release.name
    with pytest.raises(ValueError, match="更高版本"):
        updater.download(release, tmp_path)


def test_https_feed_assets_and_redirect():
    with pytest.raises(ValueError, match="HTTPS"):
        updater.check(feed="http://updates.example")
    for index in (0, -1):
        release = row()
        release["assets"][index]["browser_download_url"] = "file:///setup.exe"
        with pytest.raises(ValueError, match="HTTPS"):
            listing(release)
    with patch.object(updater, "build_opener") as builder, patch.object(updater, "tls_context"):
        opening = builder.return_value.open
        opening.side_effect = HTTPError(BASE, 302, "redirect", {"Location": "http://other.example"}, None)
        with pytest.raises(ValueError, match="HTTPS"):
            real_open(BASE)
        opening.assert_called_once()
        assert 0 < opening.call_args.kwargs["timeout"] <= 10


def test_tls_mac_fallback_and_verification(monkeypatch):
    monkeypatch.delenv("SSL_CERT_FILE", raising=False)
    monkeypatch.setattr(updater.sys, "platform", "darwin")
    monkeypatch.setattr(updater.sys, "frozen", True, raising=False)
    with patch.object(ssl, "create_default_context") as default:
        updater.tls_context()
        default.return_value.load_verify_locations.assert_called_once_with(cafile="/etc/ssl/cert.pem")
        monkeypatch.setenv("SSL_CERT_FILE", "/trusted/roots.pem")
        updater.tls_context()
        assert default.return_value.load_verify_locations.call_count == 1
        default.return_value.cert_store_stats.return_value = {"x509_ca": 0}
        with patch.object(ssl, "get_default_verify_paths", return_value=Mock(capath=None)):
            with pytest.raises(OSError, match="CA"):
                updater.tls_context()


def test_verified_download_and_recheck_never_overwrite(tmp_path):
    release = listing(row())
    old = tmp_path / NAMES[0]
    old.write_bytes(b"existing")
    progress = Mock()
    saved = updater.download(release, tmp_path, progress=progress, open_url=transport)
    assert saved.path.name == NAMES[0] and saved.path.read_bytes() == PAYLOAD
    assert saved.digest == DIGEST and old.read_bytes() == b"existing"
    progress.assert_called_with(len(PAYLOAD), None)
    saved.verify()
    saved.path.write_bytes(b"changed")
    with patch("subprocess.Popen") as launch, pytest.raises(ValueError, match="SHA-256"):
        desktop_update.start_installer(saved)
    launch.assert_not_called()
    assert not saved.path.exists()


def test_missing_ambiguous_or_tampered_checksums(tmp_path):
    for names in (NAMES, [*NAMES, "SHA256SUMS.txt", "SHA256SUMS.txt"]):
        with pytest.raises(ValueError):
            listing(row(names=names))
    line = f"{DIGEST}  {NAMES[0]}\n"
    for manifest in (line * 2, line[:-3], line.replace(DIGEST, "xyz"), line.replace(NAMES[0], "../" + NAMES[0]),
                     line.replace(DIGEST, "0" * 64)):
        def get(url):
            return response(manifest.encode() if url.endswith(".txt") else PAYLOAD)
        with pytest.raises(ValueError):
            updater.download(listing(row()), tmp_path, open_url=get)
        assert not list(tmp_path.iterdir())


def test_cancel_truncation_timeout_and_limits(tmp_path, monkeypatch):
    release = listing(row())
    event = Event()
    with pytest.raises(updater.Cancelled):
        updater.download(release, tmp_path, open_url=transport, cancel=event,
                         progress=lambda *_: event.set())
    with pytest.raises(ValueError, match="长度"):
        updater.download(replace(release, size=100), tmp_path, open_url=transport)
    with pytest.raises(TimeoutError):
        updater.download(release, tmp_path, open_url=Mock(side_effect=TimeoutError()))
    with pytest.raises(ValueError, match="大小"):
        updater.check(open_url=lambda url: response(b"[]", **{"Content-Length": 10**9}))
    monkeypatch.setattr(updater, "MAX_PACKAGE", 2)
    with pytest.raises(ValueError, match="大小"):
        updater.download(release, tmp_path, open_url=transport)
    assert not list(tmp_path.iterdir())


def test_cooldown_opt_in_legacy_and_editor(tmp_path, monkeypatch):
    path = tmp_path / "launcher.json"
    monkeypatch.delenv("NUCLEMU_DISABLE_UPDATE_CHECK", raising=False)
    path.write_text('{"port":123,"open_browser":true}')
    assert not begin_update_check(path)
    save_settings(LauncherSettings(123, True, True), path)
    monkeypatch.setenv("NUCLEMU_DISABLE_UPDATE_CHECK", "1")
    assert not begin_update_check(path)
    monkeypatch.delenv("NUCLEMU_DISABLE_UPDATE_CHECK")
    with patch("nuclemu.launcher_settings.time", side_effect=[100, 86499, 86500]):
        assert begin_update_check(path)
        save_settings(LauncherSettings(456, False, True), path, retain_check_time=True)
        assert load_settings(path) == LauncherSettings(456, False, True, 100)
        assert not begin_update_check(path)
        assert begin_update_check(path)
    for options in (dict(check_updates=1), dict(last_update_check_utc=-1), dict(last_update_check_utc=True)):
        with pytest.raises(ValueError):
            LauncherSettings(**options)


def test_cli_check_and_download(tmp_path, monkeypatch, capsys):
    monkeypatch.setattr(updater, "_open", transport)
    with patch.object(cli, "discover", side_effect=AssertionError()):
        assert cli.main(["update", "--check", "--json"]) == 0
        checked = json.loads(capsys.readouterr().out)
        assert (checked["current"], checked["latest"]) == ("0.0.1", "0.1.0")
        assert checked["update_available"] and checked["asset"] == NAMES[0]
        assert cli.main(["update", "--download", "--dir", str(tmp_path), "--json"]) == 0
        downloaded = json.loads(capsys.readouterr().out)
    assert downloaded["sha256"] == DIGEST
    assert Path(downloaded["path"]).read_bytes() == PAYLOAD
    monkeypatch.setattr(updater, "runtime", lambda: "python")
    assert cli.main(["update", "--download", "--json"]) == 1
    report = json.loads(capsys.readouterr().out)
    assert report["asset"] is None and "pip" in report["error"]


def test_cli_failures_and_no_implicit_check(monkeypatch, capsys):
    with pytest.raises(SystemExit) as error:
        cli.main(["update", "--dir", "out"])
    assert error.value.code == 2
    assert cli.main(["validate"]) == 0
    assert cli.main(["run", "beta", "--duration", "1"]) == 0
    capsys.readouterr()
    monkeypatch.setattr(updater, "_open", Mock(side_effect=TimeoutError("offline")))
    assert cli.main(["update", "--check", "--json"]) == 1
    assert json.loads(capsys.readouterr().out)["error"] == "offline"
    assert cli.main(["update"]) == 1
    assert "offline" in capsys.readouterr().err
