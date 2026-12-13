"""Independent acquisition checks for provisional saves and apparatus bindings."""

from pathlib import Path
from tempfile import TemporaryDirectory
import unittest

from nuclemu.catalog import describe, discover
from nuclemu.core import Device, Experiment, Session, SignalOutput
from nuclemu.results import save_product, snapshot_product


class SessionPreviewTests(unittest.TestCase):
    def test_repeated_snapshots_read_completed_data_without_consuming_rng(self):
        for name in ("alpha", "beta"):
            with self.subTest(experiment=name):
                definition = discover()[name]
                device = definition.devices[0]
                session = Session(definition, seed=187)
                session.set("source_present", 1)
                session.set_output(device.input, True)
                session.start(2.25, device=device.id)
                session.advance(1.375)
                before = (list(session.records), session._rng.getstate(), session.instrument(device.id))
                first = session.snapshot(device.id, cache=False)
                self.assertEqual(first, session.snapshot(device.id, cache=False))
                self.assertEqual(before, (session.records, session._rng.getstate(), session.instrument(device.id)))
                self.assertEqual(first.exposure_s, 1)
                self.assertEqual(session.remaining_s, 0.875)
                self.assertTrue(session.running)
                with self.assertRaises(TypeError):
                    first.segments[0].readings[device.id] = (0,)
                session.stop(device=device.id)
                self.assertEqual(session.snapshot(device.id, cache=False).exposure_s, 1.375)
                self.assertIsNone(session.remaining_s)

    def test_failed_partial_stop_leaves_live_gate_and_rng_retriable(self):
        for failure in ("exception", "binding", "counts"):
            with self.subTest(failure=failure):
                fault = [False]

                def model(settings, start, end, rng):
                    count = rng.randrange(1000000)
                    if fault[0]:
                        if failure == "exception":
                            raise RuntimeError("injected acquisition failure")
                        if failure == "counts":
                            return {"out": (-1,)}
                        return {"wrong-output": (count,)}
                    return {"out": (count,)}

                definition = Experiment("preview", "Preview", "", (),
                                        (Device("counter", "counter", "Counter", input="out"),), model,
                                        outputs=(SignalOutput("out", "Output"),))
                session, reference = Session(definition, seed=42), Session(definition, seed=42)
                for item in (session, reference):
                    item.set_output("out", True)
                    item.start(2.25, device="counter")
                    item.advance(1.375)
                fault[0] = True
                with self.assertRaisesRegex(ValueError, "sampling"):
                    session.stop(device="counter")
                self.assertEqual(session.records, reference.records)
                self.assertEqual(session._rng.getstate(), reference._rng.getstate())
                self.assertEqual(session.remaining_s, 0.875)
                self.assertTrue(session.running)
                self.assertEqual(session.time_s, 1.375)
                fault[0] = False
                for item in (session, reference):
                    item.advance(1)
                self.assertEqual(session.records, reference.records)
                self.assertEqual(session.records[-1].end_s, 2.25)

    def test_independent_courses_use_completed_snapshots_and_failed_save_keeps_live_sampling(self):
        for name, device in (("alpha", "mca"), ("beta", "counter")):
            with self.subTest(experiment=name):
                definition = discover()[name]
                session, reference = Session(definition, seed=442), Session(definition, seed=442)
                for item in (session, reference):
                    self.assertFalse(any(item.output_enabled.values()))
                    item.set_output(definition.devices[0].input, True)
                    item.advance(5)
                    item.start(2.25, device=device)
                    item.advance(1.375)
                state = session.instrument(device)
                records = session.records.copy()
                rng = session._rng.getstate()
                readable = session.snapshot(device, cache=False)
                self.assertEqual(readable.exposure_s, 1)
                self.assertEqual(state.exposure_s, 1.375)
                self.assertEqual(state.remaining_s, .875)
                self.assertEqual(session._rng.getstate(), rng)
                self.assertEqual(session.records, records)
                with TemporaryDirectory() as directory:
                    destination = Path(directory) / "missing" / "measurement.json"
                    def writer(snapshot):
                        save_product(destination, snapshot_product(definition, snapshot, session.seed))
                    with self.assertRaises(OSError):
                        session.snapshot(device, writer=writer)
                self.assertEqual(session.snapshots, ())
                self.assertEqual(session.instrument(device), reference.instrument(device))
                self.assertEqual(session.records, reference.records)
                self.assertEqual(session._rng.getstate(), reference._rng.getstate())
                for item in (session, reference):
                    item.advance(2)
                    self.assertFalse(item.instrument(device).running)
                    self.assertEqual(item.instrument(device).exposure_s, 2.25)
                self.assertEqual(session.records, reference.records)
                self.assertEqual(session._rng.getstate(), reference._rng.getstate())


class ApparatusIntegrationTests(unittest.TestCase):
    def test_controls_and_signal_links_reach_the_same_real_instrument(self):
        for name, controls in (("alpha", {"foil_spec_um": 1, "foil_count": 5}),
                               ("beta", {"source_present": 0, "foil_count": 4})):
            with self.subTest(experiment=name):
                definition = discover()[name]
                entry = describe(definition)
                parts = {p["id"]: p for p in entry["components"]}
                session, reference = Session(definition, seed=187), Session(definition, seed=187)
                for key, value in controls.items():
                    owner = next(p for p in parts.values() if key in p["parameters"])
                    session.set(next(k for k in owner["parameters"] if k == key), value)
                    reference.set(key, value)
                signal = next(link for link in entry["connections"] if link["kind"] == "signal")
                detector = parts[signal["source"]]
                instrument = parts[signal["target"]]
                device = instrument["device"]
                declared = next(d for d in entry["devices"] if d["id"] == device)
                self.assertEqual(detector["output"], declared["input"])
                self.assertIsNone(detector["device"])
                session.set_output(detector["output"], True)
                reference.set_output(definition.devices[0].input, True)
                for item in (session, reference):
                    item.start(1.25, device=device)
                    item.advance(0.375)
                session.stop(device=device)
                reference.stop(device=device)
                self.assertEqual(len(session.records[0].readings[device]), declared["channels"])
                self.assertEqual(session.snapshot(device, cache=False).exposure_s, .375)
                self.assertTrue(all(set(row.readings) == {device} for row in session.records))
                self.assertEqual(session.records, reference.records)
                # Describe is catalogue metadata and must not sample or run a gate.
                self.assertEqual(entry, describe(definition))

    def test_explicit_multiple_instruments_keep_distinct_bindings(self):
        definition = Experiment("two-counters", "Two counters", "", (),
                                (Device("left", "counter", "Left", input="left-out"),
                                 Device("right", "counter", "Right", input="right-out")),
                                lambda *args: {"left-out": (3,), "right-out": (7,)},
                                outputs=(SignalOutput("left-out", "Left"), SignalOutput("right-out", "Right")))
        entry = describe(definition)
        bindings = [part["device"] for part in entry["components"] if part["device"]]
        self.assertEqual(bindings, ["left", "right"])
        session = Session(definition)
        for output in definition.outputs:
            session.set_output(output.id, True)
        session.start_group(bindings)
        session.advance(0.25)
        with self.assertRaisesRegex(ValueError, "no readable exposure"):
            session.snapshot_group(bindings, cache=False)
        session.stop_group(bindings)
        self.assertEqual([session.snapshot(key, cache=False).counts for key in bindings], [(3,), (7,)])


if __name__ == "__main__":
    unittest.main()
