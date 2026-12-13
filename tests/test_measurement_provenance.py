"""Measurement provenance survives independently transferred files and loaded prefixes."""

from copy import deepcopy
from dataclasses import replace
from pathlib import Path
from tempfile import TemporaryDirectory
import unittest

from nuclemu.core import Session
from nuclemu.exchange import (capture_session, decode_measurement, export_item,
    import_item, load_item, load_package, package_bytes, reopen_session)
from tests.test_exchange_restore_definition import profiles, saved


SHARED = {"input": "first", "consumers": ["a", "b"]}


class MeasurementProvenanceTests(unittest.TestCase):
    def assert_shared(self, product, counts=30, exposure=3):
        for row in [*product["segments"], *(p for w in product.get("windows", ()) for p in w["parts"])]:
            self.assertEqual(row["signal"], SHARED)
        device = product["snapshot"]["device"]
        self.assertEqual(sum(sum(s["readings"][device]) for s in product["segments"]), counts)
        self.assertEqual(product["snapshot"]["exposure_s"], exposure)

    def test_separately_transferred_items_keep_shared_contract_without_source_file(self):
        shared, _ = profiles()
        source = saved(shared)
        before = deepcopy(source)
        for fmt in ("json", "csv"):
            for original in source["items"]:
                device = original["document"]["snapshot"]["device"]
                with self.subTest(format=fmt, device=device):
                    receiving = capture_session(Session(shared))
                    identity = import_item(receiving, source, original["id"])
                    with TemporaryDirectory() as folder:
                        path = Path(folder) / ("transferred." + fmt)
                        path.write_bytes(export_item(receiving, identity, fmt))
                        restored = load_item(path)
                    item = restored["items"][0]
                    self.assertEqual(item["source"], original["source"])
                    self.assertEqual(item["response_context"], original["response_context"])
                    self.assert_shared(item["document"])
                    decoded = decode_measurement(restored, shared, device)
                    self.assertEqual(decoded.snapshot.segments[0].signal.document(), SHARED)
                    whole = load_package(package_bytes(receiving))
                    second = capture_session(Session(shared))
                    copied = import_item(second, whole, identity)
                    again = load_item(export_item(second, copied, fmt))["items"][0]
                    self.assertEqual(again["source"], original["source"])
                    self.assert_shared(again["document"])
        self.assertEqual(source, before)

    def test_shared_prefix_keeps_origin_and_window_parts_through_continuation_and_reloads(self):
        shared, _ = profiles()
        source = saved(shared)
        for fmt in ("json", "csv"):
            with self.subTest(format=fmt):
                session = Session(shared)
                for item in source["items"]:
                    device = item["document"]["snapshot"]["device"]
                    decoded = decode_measurement(export_item(source, item["id"], fmt), shared, device)
                    session.load_measurement(device, decoded.snapshot)
                session.set_output("first", True)
                session.start_group(("a", "b"))
                session.advance(1)
                for device in ("a", "b"):
                    session.snapshot(device)
                with TemporaryDirectory() as folder:
                    path = Path(folder) / "continued.nuclemu"
                    path.write_bytes(package_bytes(capture_session(session)))
                    doc = load_package(path)
                restored = reopen_session(doc, shared)
                self.assertEqual([s.counts for s in restored.snapshots], [(40,), (40,)])
                again = Session(shared)
                for item, original in zip(doc["items"], source["items"], strict=True):
                    device = item["document"]["snapshot"]["device"]
                    bundle = load_item(export_item(doc, item["id"], fmt))
                    product = bundle["items"][0]["document"]
                    self.assert_shared(product, counts=40, exposure=4)
                    source_ref = original["source"]
                    self.assertEqual(product["segments"][0]["origin"],
                                     f"{source_ref['package']}:{source_ref['item']}")
                    self.assertNotIn("origin", product["segments"][-1])
                    self.assertEqual(len(product["windows"]), 4)
                    decoded = decode_measurement(bundle, shared, device)
                    again.load_measurement(device, decoded.snapshot)
                    again.snapshot(device)
                roundtrip = reopen_session(load_package(package_bytes(capture_session(again))), shared)
                for snapshot in roundtrip.snapshots:
                    self.assertEqual(snapshot.segments[0].signal.document(), SHARED)
                    self.assertEqual(snapshot.segments[-1].signal.consumers, ("a", "b"))
                    self.assertEqual(snapshot.counts, (40,))

    def test_missing_foreign_signal_is_rejected_without_inferring_current_binding(self):
        shared, _ = profiles()
        source = saved(shared)
        original = source["items"][1]
        target = capture_session(Session(shared))
        identity = import_item(target, source, original["id"])
        product = target["items"][0]["document"]
        for row in [*product["segments"], *(p for w in product["windows"] for p in w["parts"])]:
            del row["signal"]
        for purpose in ("record", "continuation"):
            with self.subTest(purpose=purpose), self.assertRaises(ValueError):
                decode_measurement(target, shared, "b", identity, purpose=purpose)

    def test_aggregate_csv_preserves_original_binding(self):
        shared, _ = profiles()
        source = saved(shared)
        for item in source["items"]:
            item["document"].pop("windows")
        receiving = capture_session(Session(shared))
        identity = import_item(receiving, source, source["items"][1]["id"])
        item = load_item(export_item(receiving, identity, "csv"))["items"][0]
        self.assertEqual(item["source"], source["items"][1]["source"])
        self.assertEqual(item["response_context"], source["items"][1]["response_context"])
        self.assert_shared(item["document"])

    def test_equal_counts_keep_distinct_input_and_package_identities(self):
        shared, separate = profiles()
        separate = replace(separate, model=lambda settings, start, end, rng: {
            "first": (17,), "second": (17,),
        })
        session = Session(separate)
        session.set_output("first", True)
        session.set_output("second", True)
        session.start(1)
        session.advance(1)
        snapshots = [session.snapshot(d) for d in ("a", "b")]
        self.assertEqual([s.counts for s in snapshots], [(17,), (17,)])
        items = capture_session(session)["items"]
        self.assertNotEqual(items[0]["document"]["segments"][0]["signal"]["input"],
                            items[1]["document"]["segments"][0]["signal"]["input"])
        first, second = saved(shared), saved(shared)
        self.assertNotEqual(first["items"][0]["source"]["package"], second["items"][0]["source"]["package"])
        self.assertEqual(first["items"][0]["document"], second["items"][0]["document"])


if __name__ == "__main__":
    unittest.main()
