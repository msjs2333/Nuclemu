"""Saved references keep their response context without authorizing continuation."""

from base64 import b64encode
from dataclasses import replace
from tempfile import TemporaryDirectory
import unittest
from unittest.mock import patch

from nuclemu.core import Session
from nuclemu.exchange import capture_session, export_item, package_bytes
from nuclemu.experiments import beta
from nuclemu.web_session import Application


def sample(course):
    session = Session(course, seed=187)
    session.configure({"source_present": 1})
    session.set_output(beta.DETECTOR_OUTPUT, True)
    session.start(1, device="counter")
    session.advance(1)
    snapshot = session.snapshot("counter")
    return capture_session(session), snapshot.counts


class MeasurementBindingTests(unittest.TestCase):
    def setUp(self):
        folder = TemporaryDirectory()
        self.addCleanup(folder.cleanup)
        self.course = beta.EXPERIMENT
        self.app = Application({"beta": self.course}, folder.name, lambda: 0)
        self.app.open({"experiment": "beta", "seed": 187})

    def file_request(self, route, raw, **data):
        return self.app.request("/api/" + route, dict(session=self.app.lab.id,
            file=b64encode(raw).decode(), **data))

    def act(self, action, **data):
        return self.app.request("/api/action", dict(session=self.app.lab.id, action=action, **data))

    def test_different_response_survives_import_and_is_rejected_for_continuation(self):
        other = replace(self.course, outputs=tuple(
            replace(output, response=output.response + " (different response)")
            if output.id == beta.DETECTOR_OUTPUT else output for output in self.course.outputs))
        source, counts = sample(other)
        item = source["items"][0]
        lab = self.app.lab
        for fmt in ("json", "csv", "whole"):
            with self.subTest(format=fmt):
                raw = package_bytes(source) if fmt == "whole" else export_item(source, item["id"], fmt)
                pending = self.file_request("inspect_import", raw)
                self.act("import_item", token=pending["token"], item_id=item["id"])
                cached = lab.exchange.document["items"][-1]
                imported = cached["id"]
                self.assertEqual(cached["response_context"], item["response_context"])
                self.assertEqual(lab.saved_measurement(imported, "counter").snapshot.counts, counts)
                confirmation = self.app.request("/api/inspect_measurement",
                    dict(session=lab.id, device="counter"))
                before = (lab.work.session.instrument("counter"), lab.exchange.document, lab.edits)
                with self.assertRaisesRegex(ValueError, "input or response"):
                    self.act("load_measurement", token=confirmation["token"], item_id=imported,
                             overwrite=True)
                self.assertEqual((lab.work.session.instrument("counter"), lab.exchange.document, lab.edits), before)

    def test_current_record_file_is_parsed_once_and_loads_original_counts(self):
        doc, counts = sample(self.course)
        item = doc["items"][0]
        for fmt in ("json", "csv", "whole"):
            with self.subTest(format=fmt):
                raw = package_bytes(doc) if fmt == "whole" else export_item(doc, item["id"], fmt)
                from nuclemu import web_exchange
                parser = "load_package" if fmt == "whole" else "load_item"
                with patch.object(web_exchange, parser, wraps=getattr(web_exchange, parser)) as parse:
                    choice = self.file_request("inspect_measurement", raw, component="counter")
                    self.act("load_measurement", token=choice["token"], item_id=item["id"],
                             overwrite=choice["overwrite_required"])
                parse.assert_called_once_with(raw)
                live = self.app.lab.work.session.instrument("counter")
                self.assertEqual((live.counts, live.readable_exposure_s), (counts, 1))


if __name__ == "__main__":
    unittest.main()
