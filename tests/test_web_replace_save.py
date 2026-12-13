"""Explicit file save and replacement preserve the previous session until confirmed."""

from base64 import b64encode
from copy import deepcopy
from pathlib import Path
from tempfile import TemporaryDirectory
import unittest
from unittest.mock import patch

from nuclemu.catalog import discover
from nuclemu.core import Session
from nuclemu.exchange import capture_session, load_package, package_bytes
from nuclemu.web_session import Application
from tests.test_web_portable import version_one_package


class ReplaceSaveTests(unittest.TestCase):
    def setUp(self):
        folder = TemporaryDirectory()
        self.addCleanup(folder.cleanup)
        self.folder = Path(folder.name)
        self.now = 0
        self.definitions = discover()
        self.app = Application(self.definitions, self.folder, lambda: self.now)
        self.app.open(dict(experiment="alpha", seed=187))
        self.call("configure", values={"source_present": 1})
        self.call("output", output="alpha_detector", enabled=True)
        self.call("start", device="mca", duration=10, window_s=1.5)
        self.now = 1.5
        self.call("snapshot", device="mca")
        self.call("analysis", roi=[12, 34])
        self.token = self.call("freeze")["confirmation_id"]
        self.replacement = package_bytes(capture_session(Session(self.definitions["beta"])))

    def call(self, action, **fields):
        return self.app.request("/api/action", dict(session=self.app.lab.id, action=action, **fields))

    def download(self):
        return self.app.request("/api/download", dict(session=self.app.lab.id, scope="experiment"))[2]

    def replace(self, *, save=False, raw=None):
        return self.app.request("/api/replace_package", dict(session=self.app.lab.id,
            confirmation_id=self.token, save=save,
            file=b64encode(self.replacement if raw is None else raw).decode()))

    def current(self):
        lab = self.app.lab
        return (lab.work.session.instrument("mca"), lab.work.session.records,
                lab.work.session.snapshots, lab.work.session._rng.getstate(),
                deepcopy(lab.analysis), deepcopy(lab.exchange.document),
                lab.confirmation_id, lab.frozen)

    def test_explicit_save_creates_reopenable_copy_with_current_roi_and_partial_exposure(self):
        lab = self.app.lab
        before = self.current()
        saved = self.folder / "alpha.nuclemu"
        saved.write_bytes(self.download())
        self.assertEqual(self.current(), before)
        self.assertIs(self.app.lab, lab)
        self.assertEqual(self.replace()["experiment"], "beta")

        document = load_package(saved)
        measurement = document["items"][0]["document"]
        self.assertEqual(measurement["snapshot"]["exposure_s"], 1.5)
        self.assertEqual(measurement["segments"][-1]["end_s"], 1.5)
        self.assertEqual(document["analysis"]["mca"]["roi"], [12, 34])
        reopened = Application(self.definitions, self.folder, lambda: self.now)
        state = reopened.request("/api/open_package", {"file": b64encode(saved.read_bytes()).decode()})
        self.assertEqual(state["analysis"]["roi"], [12, 34])
        self.assertEqual(tuple(state["selected_observation"]["counts"]), lab.work.session.snapshots[0].counts)
        self.assertEqual(state["selected_observation"]["exposure_s"], 1.5)
        self.assertFalse(state["running"])

    def test_failed_download_keeps_old_session_and_confirmation_for_return(self):
        lab = self.app.lab
        before = self.current()
        with patch("nuclemu.web_exchange.WebExchange.download_package",
                   side_effect=OSError("package write failed")):
            with self.assertRaisesRegex(OSError, "package write failed"):
                self.download()
        self.assertIs(self.app.lab, lab)
        self.assertEqual(self.current(), before)
        self.call("continue", confirmation_id=self.token)
        self.now += 1
        state = self.app.state()
        self.assertFalse(state["frozen"])
        self.assertEqual(state["instruments"]["mca"]["exposure_s"], 2.5)
        self.assertEqual(state["analysis"]["roi"], [12, 34])

    def test_old_replacement_is_rejected_before_discard_and_save_requires_download(self):
        lab = self.app.lab
        before = self.current()
        old, database = version_one_package(load_package(self.replacement))
        for raw in (old, database, b"bad experiment file"):
            with self.subTest(signature=raw[:4]), self.assertRaises(ValueError):
                self.replace(raw=raw)
            self.assertEqual(self.current(), before)
        with self.assertRaisesRegex(ValueError, r"下载.*实验文件"):
            self.replace(save=True)
        self.assertIs(self.app.lab, lab)
        self.assertEqual(self.current(), before)
        self.assertEqual(self.replace()["experiment"], "beta")
        self.assertEqual(list(self.folder.iterdir()), [])


if __name__ == "__main__":
    unittest.main()
