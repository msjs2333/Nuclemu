"""Independent services and saved files retain their own measurement identities."""

from base64 import b64encode
from copy import deepcopy
import json
from pathlib import Path
import sqlite3
from tempfile import TemporaryDirectory
import unittest
from unittest.mock import patch

from nuclemu.catalog import discover
from nuclemu.exchange import load_package
from nuclemu.web_session import Application


class WebOwnershipTests(unittest.TestCase):
    def setUp(self):
        self.folder = TemporaryDirectory()
        self.addCleanup(self.folder.cleanup)
        self.now = 0
        self.definitions = discover()
        self.a, self.b = (Application(self.definitions, self.folder.name, clock=lambda: self.now)
                          for _ in range(2))
        self.a.open({"experiment": "alpha", "seed": 187})
        self.act(self.a, "configure", values={"source_present": 1})
        self.act(self.a, "output", output="alpha_detector", enabled=True)

    def act(self, app, action, **fields):
        return app.request("/api/action", dict(session=app.lab.id, action=action, **fields))

    def acquire(self):
        state = self.a.state()
        if state["instrument"]["acquisition"] is not None:
            clear = self.act(self.a, "begin_clear", device="mca")["clear_confirmation"]
            self.act(self.a, "finish_clear", device="mca", token=clear["token"], choice="discard")
        self.act(self.a, "start", device="mca", duration=1)
        self.now += 1
        self.act(self.a, "snapshot", device="mca")

    def download(self, app):
        return app.request("/api/download", {"session": app.lab.id, "scope": "experiment"})[2]

    def open_copy(self, app, content):
        return app.request("/api/open_package", {"file": b64encode(content).decode()})

    def finish(self, app):
        token = self.act(app, "freeze")["confirmation_id"]
        self.act(app, "discard", confirmation_id=token)

    def test_separate_service_stale_session_cannot_discard_owner(self):
        self.acquire()
        state = self.open_copy(self.b, self.download(self.a))
        self.finish(self.b)
        current = deepcopy(self.a.state())
        with self.assertRaises(ValueError):
            self.a.request("/api/action", dict(session=state["id"], action="discard", confirmation_id=1))
        self.assertEqual(self.a.state(), current)

    def test_reopened_copy_can_save_analysis_without_truncating_producer_data(self):
        self.acquire()
        source = Path(self.folder.name) / "initial.nuclemu"
        source.write_bytes(self.download(self.a))
        original = source.read_bytes()
        self.open_copy(self.b, original)
        self.acquire()
        self.acquire()
        self.act(self.b, "analysis", device="mca", roi=[850, 870])
        copy = Path(self.folder.name) / "copy.nuclemu"
        copy.write_bytes(self.download(self.b))
        self.assertEqual(len(load_package(self.download(self.a))["items"]), 3)
        self.assertEqual(len(load_package(copy)["items"]), 1)
        self.assertEqual(source.read_bytes(), original)
        reader = Application(self.definitions, self.folder.name, clock=lambda: self.now)
        state = self.open_copy(reader, copy.read_bytes())
        self.assertEqual(state["analysis"]["roi"], [850, 870])
        self.assertEqual(state["selected_observation"]["exposure_s"], 1)

    def test_failed_copy_download_keeps_analysis_for_retry_and_source_intact(self):
        self.acquire()
        original = self.download(self.a)
        self.open_copy(self.b, original)
        self.act(self.b, "analysis", device="mca", roi=[850, 870])
        token = self.act(self.b, "freeze")["confirmation_id"]
        with patch('nuclemu.web_exchange.package_download', side_effect=OSError("disk full")):
            with self.assertRaisesRegex(OSError, "disk full"):
                self.download(self.b)
        self.assertEqual(self.b.lab.confirmation_id, token)
        self.assertEqual(self.b.lab.analysis["mca"]["roi"], [850, 870])
        self.assertEqual(load_package(self.download(self.b))["analysis"]["mca"]["roi"], [850, 870])
        self.assertEqual(load_package(self.download(self.a))["items"], load_package(original)["items"])

    def test_real_local_archive_and_draft_are_rejected_without_modifying_database(self):
        database = self.a.store.database_path
        with sqlite3.connect(database) as db:
            db.executescript("""
                CREATE TABLE archives (id TEXT PRIMARY KEY, kind TEXT NOT NULL, title TEXT NOT NULL,
                    time_s REAL NOT NULL, metadata TEXT NOT NULL, updated TEXT NOT NULL);
                CREATE TABLE segments (archive TEXT NOT NULL, idx INTEGER NOT NULL, data TEXT NOT NULL,
                    PRIMARY KEY (archive, idx));
            """)
            metadata = json.dumps({"definition": {"id": "alpha", "title": "Alpha"},
                "time_s": 1, "settings": {}, "device": "mca", "analysis": {}, "calibrations": {},
                "product": {"format": "nuclemu.measurement/1", "experiment": "alpha", "seed": 187,
                            "devices": {"mca": {"kind": "spectrum", "channels": 1024}}}})
            segment = json.dumps(dict(acquisition=1, start_s=0, end_s=1, settings={},
                                      readings={"mca": [0] * 1024}))
            for kind, identity in (("archive", "old-alpha"), ("draft", "draft-old-alpha")):
                db.execute("INSERT INTO archives VALUES(?,?,?,?,?,?)",
                           (identity, kind, "Alpha", 1, metadata, "2026-11-01T00:00:00Z"))
                db.execute("INSERT INTO segments VALUES(?,?,?)", (identity, 0, segment))
        db.close()
        original = database.read_bytes()
        for fields in ({"archive": "old-alpha"}, {"draft": "draft-old-alpha"}, {"draft": True}):
            with self.subTest(fields=fields), self.assertRaises(ValueError):
                self.b.open(fields)
            self.assertIsNone(self.b.lab)
        with self.assertRaises(ValueError):
            self.open_copy(self.b, original)
        self.assertIsNone(self.b.lab)
        self.assertEqual(set(self.b.catalog()), {"experiments"})
        self.assertEqual(database.read_bytes(), original)


if __name__ == "__main__":
    unittest.main()
