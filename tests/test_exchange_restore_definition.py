"""Reopen and continuation bind to the registered instrument contracts."""

from copy import deepcopy
import csv
from dataclasses import replace
from io import StringIO
import json
import unittest

from nuclemu.core import Axis, Device, Experiment, Session, SignalOutput
from nuclemu.exchange import (capture_session, decode_measurement, export_item,
                             load_item, load_package, package_bytes, reopen_session)


def profiles():
    shared = Experiment(
        "port-binding", "Shared input", "", (),
        (Device("a", "counter", "A", input="first"), Device("b", "counter", "B", input="first")),
        lambda settings, start, end, rng: {"first": (round(10 * (end - start)),)},
        outputs=(SignalOutput("first", "Shared", response="fixed first response"),),
    )
    separate = replace(
        shared, title="Separate inputs",
        devices=(shared.devices[0], replace(shared.devices[1], input="second")),
        outputs=(*shared.outputs, SignalOutput("second", "Separate", response="fixed second response")),
        model=lambda settings, start, end, rng: {
            "first": (round(10 * (end - start)),), "second": (round(20 * (end - start)),),
        },
    )
    return shared, separate


def saved(experiment):
    source = Session(experiment)
    for output in experiment.outputs:
        source.set_output(output.id, True)
    source.start(3)
    source.advance(3)
    source.snapshot("a")
    source.snapshot("b")
    return capture_session(source)


class RestoredDefinitionTests(unittest.TestCase):
    def test_missing_output_contract_fields_are_rejected(self):
        shared, _ = profiles()
        doc = saved(shared)
        for field in ("channels", "unit", "time_unit", "response"):
            with self.subTest(field=field):
                incomplete = deepcopy(doc)
                incomplete["definition"]["outputs"][0].pop(field)
                with self.assertRaises(ValueError):
                    reopen_session(incomplete, shared)

    def test_declared_shared_input_reopens_and_continues_with_matching_definition(self):
        shared, separate = profiles()
        doc = load_package(package_bytes(saved(shared)))
        original = deepcopy(doc)
        with self.assertRaises(ValueError):
            reopen_session(doc, separate)
        restored = reopen_session(doc, shared)
        self.assertIs(restored.experiment, shared)
        self.assertEqual([s.counts for s in restored.snapshots], [(30,), (30,)])
        restored.set_output("first", True)
        restored.start(1)
        restored.advance(1)
        self.assertEqual(restored.snapshot("a").counts, (10,))
        self.assertEqual(restored.snapshot("b").counts, (10,))
        self.assertEqual(doc, original)

    def test_different_input_rejects_continuation_and_retains_saved_record_provenance(self):
        shared, separate = profiles()
        doc = saved(shared)
        item = doc["items"][1]
        for fmt in ("json", "csv"):
            with self.subTest(format=fmt):
                raw = export_item(doc, item["id"], fmt)
                with self.assertRaises(ValueError):
                    decode_measurement(raw, separate, "b")
                record = decode_measurement(raw, separate, "b", purpose="record")
                self.assertEqual(record.snapshot.counts, (30,))
                self.assertEqual(record.snapshot.exposure_s, 3)
                self.assertEqual(record.source, item["source"])
                self.assertEqual(record.snapshot.segments[0].signal.document(),
                                 {"input": "first", "consumers": ["a", "b"]})

    def test_old_single_exports_reject_intact_windows_and_counts(self):
        shared, _ = profiles()
        doc = saved(shared)
        identity = doc["items"][1]["id"]
        for fmt in ("json", "csv"):
            with self.subTest(format=fmt):
                raw = export_item(doc, identity, fmt)
                if fmt == "csv":
                    metadata, body = raw.decode().split("\n", 1)
                    bundle = json.loads(metadata[2:])
                else:
                    bundle = json.loads(raw)
                bundle["format"] = "nuclemu.item/1"
                for device in bundle["definition"]["devices"]:
                    del device["axis"]
                product = bundle["items"][0]["document"]
                product["format"] = "nuclemu.measurement/1"
                for device in product["devices"].values():
                    for field in ("axis", "unit", "time_unit"):
                        del device[field]
                if fmt == "csv":
                    rows = csv.DictReader(StringIO(body))
                    output = StringIO(newline="")
                    fields = ("experiment", "device", "window", "channel", "counts", "exposure_s", "parts")
                    writer = csv.DictWriter(output, fields, extrasaction="ignore")
                    writer.writeheader()
                    writer.writerows(rows)
                    legacy = ("# " + json.dumps(bundle) + "\n" + output.getvalue()).encode()
                else:
                    legacy = json.dumps(bundle).encode()
                with self.assertRaises(ValueError):
                    load_item(legacy)
                for purpose in ("continuation", "record"):
                    with self.assertRaises(ValueError):
                        decode_measurement(legacy, shared, "b", purpose=purpose)

    def test_unknown_saved_input_and_incompatible_target_shape_are_rejected(self):
        _, separate = profiles()
        doc = saved(separate)
        identity = doc["items"][1]["id"]
        invalid = deepcopy(doc)
        invalid["definition"]["devices"][1]["input"] = "unknown"
        with self.assertRaises(ValueError):
            reopen_session(invalid, separate)
        with self.assertRaises(ValueError):
            decode_measurement(invalid, separate, "b", identity)
        a, b = separate.devices
        first, second = separate.outputs
        wrong_shape = replace(
            separate,
            devices=(a, replace(b, kind="spectrum", channels=2, axis=Axis("energy", "MeV"))),
            outputs=(first, replace(second, channels=2)),
        )
        for purpose in ("record", "continuation"):
            with self.subTest(purpose=purpose), self.assertRaises(ValueError):
                decode_measurement(doc, wrong_shape, "b", identity, purpose=purpose)


if __name__ == "__main__":
    unittest.main()
