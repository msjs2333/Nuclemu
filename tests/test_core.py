"""Contracts for modular discovery and the single-clock acquisition model."""

from dataclasses import replace
from decimal import Decimal
from math import nextafter
from pathlib import Path
from random import Random
from statistics import mean, variance
from tempfile import TemporaryDirectory
import unittest

from nuclemu.catalog import describe, discover
from nuclemu.core import Axis, Component, Connection, Device, Experiment, Parameter, Session, SignalOutput
from nuclemu.physics import AluminumFoil, poisson


def split_counter(settings, start, end, rng):
    n = poisson(settings["rate"] * (end - start), rng)
    return {"detector": [n]}


def experiment(model=split_counter):
    return Experiment(
        "split", "Split signal", "One measured count shared by two instruments.",
        (Parameter("rate", "Rate", "1/s", 120, 0, 1000),),
        (Device("a", "counter", "A", input="detector"), Device("b", "counter", "B", input="detector")), model,
        outputs=(SignalOutput("detector", "Shared detector"),),
    )


def running_session(definition=None, seed=0):
    session = Session(experiment() if definition is None else definition, seed=seed)
    session.set_output("detector", True)
    return session


def records_for(session, device="a"):
    return [record for record in session.records if device in record.readings]


class SessionTests(unittest.TestCase):
    def test_seed_is_read_only_and_reproduces_the_random_stream(self):
        session = running_session(experiment(), seed=187)
        self.assertEqual(session.seed, 187)
        with self.assertRaises(AttributeError):
            session.seed = 42
        with self.assertRaisesRegex(ValueError, "seed must be an integer"):
            running_session(experiment(), seed=None)
        reference = running_session(experiment(), seed=session.seed)
        for item in (session, reference):
            item.start(1.25, device="a")
            item.advance(1.25)
        self.assertEqual(session.records, reference.records)

    def test_unresolvable_gate_and_advance_do_not_create_zero_exposure(self):
        session = running_session(experiment())
        session.start(1, device="a")
        session.advance(1)
        original = session.records.copy()
        with self.assertRaisesRegex(ValueError, "clock resolution"):
            session.clear(device="a")
            session.start(1e-17, device="a")
        self.assertFalse(session.running)
        self.assertEqual(session.records, original)
        with self.assertRaisesRegex(ValueError, "clock resolution"):
            session.advance(1e-17)
        self.assertEqual(session.time_s, 1)
        session.start(0.25, device="a")
        session.advance(0.25)
        self.assertFalse(session.running)
        self.assertTrue(all(row.exposure_s > 0 for row in session.records))
        self.assertEqual(session.records[-1].exposure_s, 0.25)

    def test_small_resolvable_exposure_at_origin_remains_valid(self):
        session = running_session(experiment())
        session.start(1e-17, device="a")
        session.advance(1e-17)
        self.assertFalse(session.running)
        self.assertEqual(session.records[0].exposure_s, 1e-17)

    def test_large_world_time_cannot_open_an_unresolvable_one_second_window(self):
        session = Session(experiment())
        session = Session.reopen(session.experiment, settings=session.settings, time_s=1e30)
        with self.assertRaisesRegex(ValueError, "clock resolution"):
            session.start(device="a")
        self.assertFalse(session.running)
        session.advance(0)
        self.assertEqual(session.time_s, 1e30)
        self.assertEqual(session.records, [])

    def test_timed_gate_stops_exposure_while_world_time_continues(self):
        reference = running_session(experiment(), seed=442)
        reference.advance(5)
        reference.start(duration_s=2.25, device="a")
        reference.advance(10)
        self.assertEqual(reference.time_s, 15)
        self.assertFalse(reference.running)
        self.assertEqual([(r.start_s, r.end_s) for r in reference.records],
                         [(5, 6), (6, 7), (7, 7.25)])
        self.assertEqual(sum(r.exposure_s for r in reference.records), 2.25)
        other = running_session(experiment(), seed=442)
        other.advance(5)
        other.start(2.25, device="a")
        for _ in range(100):
            other.advance(0.1)
        self.assertEqual(reference.records, other.records)
        other.clear(device="a")
        other.start(0.25, device="a")
        other.advance(1)
        self.assertEqual(other.records[-1].exposure_s, 0.25)

    def test_gate_rejects_invalid_duration_without_opening(self):
        session = running_session(experiment())
        for duration in (0, -1, float("nan"), float("inf"), True, "1"):
            with self.subTest(duration=duration), self.assertRaises(ValueError):
                session.start(duration, device="a")
            self.assertFalse(session.running)
        session.start(device="a")
        session.start(device="a")
        with self.assertRaisesRegex(ValueError, "Stop the current gate"):
            session.start(1, device="a")

    def test_one_clock_and_shared_output_are_independent_of_chunk_size(self):
        reference = running_session(seed=442)
        reference.start_group(("a", "b"))
        reference.advance(3.7)
        reference.stop_group(("a", "b"))
        other = running_session(seed=442)
        other.start_group(("a", "b"))
        for _ in range(37):
            other.advance(0.1)
        other.stop_group(("a", "b"))
        self.assertEqual(other.time_s, reference.time_s)
        self.assertEqual(other.records, reference.records)
        a, b = records_for(other), records_for(other, "b")
        self.assertEqual(len(a), 4)
        self.assertEqual([row.readings["a"] for row in a], [row.readings["b"] for row in b])
        self.assertEqual([row.signal.consumers for row in a], [("a", "b")] * 4)

    def test_condition_change_splits_window_and_stopping_closes_gate(self):
        session = running_session(experiment())
        session.advance(2)
        session.start(device="a")
        session.advance(0.25)
        session.set("rate", 0)
        session.advance(0.75)
        session.stop()
        session.advance(1)
        self.assertEqual(session.time_s, 4)
        self.assertEqual(
            [(row.start_s, row.end_s, row.settings["rate"]) for row in session.records],
            [(2, 2.25, 120), (2.25, 3, 0)],
        )
        self.assertEqual(session.records[-1].readings["a"], (0,))

    def test_invalid_commands_do_not_sample_or_move_time(self):
        session = running_session(experiment())
        session.start(device="a")
        session.advance(0.5)
        with self.assertRaises(ValueError):
            session.set("rate", float("nan"))
        with self.assertRaises(ValueError):
            session.advance(-1)
        self.assertEqual(session.time_s, 0.5)
        self.assertEqual(session.records, [])

    def test_decimal_advance_uses_the_same_gate_and_validates_its_duration(self):
        session = running_session(experiment())
        session.start(0.3, device="a")
        session.advance(Decimal("0.1"))
        invalid = (
            True, "0.2", Decimal("NaN"), Decimal("sNaN"), Decimal("Infinity"),
            Decimal("-0.2"), Decimal("1e-100"), Decimal("1e1000000"),
        )
        for duration in invalid:
            with self.subTest(duration=duration), self.assertRaises(ValueError):
                session.advance(duration)
            self.assertEqual(session.time_s, 0.1)
            self.assertTrue(session.running)
            self.assertEqual(session.records, [])
        session.advance(Decimal("0.3") - Decimal("0.1"))
        self.assertFalse(session.running)
        self.assertEqual([(row.start_s, row.end_s) for row in session.records], [(0, 0.3)])

    def test_setting_change_just_after_a_window_at_the_same_physical_time(self):
        session = running_session(experiment(), seed=42)
        session.start(2, device="a")
        previous = Decimal(str(nextafter(1, 0)))
        session.advance(previous)
        self.assertEqual(session.time_s, float(previous))
        self.assertEqual(session.records, [])

        session.advance(Decimal("1.00000000000000001") - previous)
        self.assertEqual(session.time_s, 1)
        session.set("rate", 0)
        session.advance(1)
        self.assertFalse(session.running)
        self.assertEqual([(r.start_s, r.end_s, r.settings["rate"]) for r in session.records],
                         [(0, 1, 120), (1, 2, 0)])

    def test_bad_output_is_rejected_without_committing_measurement(self):
        session = running_session(experiment(lambda *args: {"a": [1]}))
        session.start(device="a")
        with self.assertRaisesRegex(ValueError, "output ids"):
            session.advance(1)
        self.assertEqual(session.time_s, 0)
        self.assertEqual(session.records, [])

    def test_sessions_and_saved_settings_are_independent(self):
        definition = experiment()
        left, right = running_session(definition, seed=42), running_session(definition, seed=42)
        left.start(device="a")
        left.advance(1)
        saved = left.records[0]
        left.set("rate", 0)
        left.advance(1)
        self.assertEqual(saved.settings["rate"], 120)
        self.assertEqual(right.settings["rate"], 120)
        self.assertEqual(right.time_s, 0)
        self.assertEqual(right.records, [])
        right.start(device="a")
        right.advance(1)
        self.assertEqual(saved, right.records[0])
        with self.assertRaises(TypeError):
            saved.settings["rate"] = 3
        with self.assertRaises(TypeError):
            saved.readings["a"] = (3,)

    def test_failed_sample_can_retry_without_consuming_randomness(self):
        fail_once = [True]

        def transient(settings, start, end, rng):
            result = split_counter(settings, start, end, rng)
            if fail_once:
                fail_once.pop()
                return {"detector": (-1,)}
            return result

        session = running_session(experiment(transient), seed=42)
        session.start(0.25, device="a")
        with self.assertRaisesRegex(ValueError, "nonnegative integer"):
            session.advance(1)
        self.assertEqual(session.time_s, 0)
        self.assertEqual(session.records, [])
        session.advance(1)
        reference = running_session(experiment(), seed=42)
        reference.start(0.25, device="a")
        reference.advance(1)
        self.assertEqual(session.records, reference.records)


class CatalogTests(unittest.TestCase):
    def test_explicit_outputs_expose_controls_and_distinct_counter_instances(self):
        entry = describe(experiment())
        parts = entry["components"]
        self.assertEqual([p["device"] for p in parts if p["device"]], ["a", "b"])
        self.assertEqual([key for p in parts for key in p["parameters"]], ["rate"])
        self.assertEqual([(link["source"], link["target"]) for link in entry["connections"]],
                         [("output-detector", "device-a"), ("output-detector", "device-b")])

    def test_diagram_controls_and_detector_open_the_declared_model_and_device(self):
        for name, key, value, meter in (("alpha", "foil_count", 8, "mca"),
                                         ("beta", "foil_count", 4, "counter")):
            with self.subTest(experiment=name):
                definition = discover()[name]
                parts = {p["id"]: p for p in describe(definition)["components"]}
                session = Session(definition)
                session.set(key, value)
                session.set_output(parts["detector"]["output"], True)
                session.start(1, device=meter)
                session.advance(1)
                row = session.records[0]
                self.assertEqual(row.settings["foil_count"], value)
                self.assertIn(meter, row.readings)

    def test_invalid_diagram_points_to_the_bad_binding(self):
        base = discover()["alpha"]
        for part, reason in (
            (Component("gain", "knob", "Gain", parameters=("gain",)), "unknown parameter 'gain'"),
            (Component("adc", "instrument", "ADC", device="missing"), "unknown device 'missing'"),
        ):
            with self.subTest(part=part.id), self.assertRaisesRegex(ValueError, reason):
                replace(base, components=(*base.components, part))
        with self.assertRaisesRegex(ValueError, "broken"):
            replace(base, connections=(Connection("detector", "broken", "signal", "Pulse"),))

    def test_definition_rejects_invalid_parameter_and_device_bindings(self):
        def define(parameters, devices):
            return Experiment("invalid", "Invalid", "", parameters, devices, split_counter,
                              outputs=(SignalOutput("detector", "Detector"),))

        parameter = Parameter("rate", "Rate", "1/s", 120, 0, 1000)
        counter = Device("a", "counter", "A", input="detector")
        with self.assertRaisesRegex(ValueError, "duplicate parameter"):
            define((parameter, parameter), (counter,))
        with self.assertRaisesRegex(ValueError, "rate"):
            define((Parameter("rate", "Rate", "1/s", -1, 0, 1000),), (counter,))
        with self.assertRaisesRegex(ValueError, "distinct id"):
            define((), (counter, counter))
        with self.assertRaisesRegex(ValueError, "one channel"):
            define((), (Device("a", "counter", "A", channels=2),))

    def test_builtins_share_discovery_and_chunk_invariant_acquisition(self):
        definitions = discover()
        self.assertTrue({"alpha", "beta"} <= definitions.keys())
        for name in ("alpha", "beta"):
            with self.subTest(experiment=name):
                left = Session(definitions[name], seed=2026)
                right = Session(definitions[name], seed=2026)
                for session in (left, right):
                    for output in session.experiment.outputs:
                        session.set_output(output.id, True)
                    session.start(1.25)
                left.advance(2)
                for _ in range(20):
                    right.advance(0.1)
                self.assertEqual(left.records, right.records)
                device = left.experiment.devices[0].id
                self.assertEqual(sum(r.exposure_s for r in left.records if device in r.readings), 1.25)

    def test_teacher_directory_loads_explicit_native_axis_and_measures(self):
        source = (
            "from nuclemu.core import Axis, Device, Experiment, SignalOutput\n"
            "def measure(settings, start, end, rng): return {'out': (7, 3)}\n"
            "EXPERIMENT = Experiment('teacher-course', 'Teacher course', '', (),\n"
            "    (Device('m', 'spectrum', 'Meter', 2, input='out', axis=Axis('velocity', 'mm/s')),),\n"
            "    measure, outputs=(SignalOutput('out', 'Output', 2),))\n"
        )
        with TemporaryDirectory() as directory:
            path = Path(directory)
            (path / "course.py").write_text(source, encoding="utf-8")
            (path / "_helper.py").write_text("raise AssertionError('Private module')", encoding="utf-8")
            definitions = discover(iter([path]))
            self.assertIn("alpha", definitions)
            course = definitions["teacher-course"]
            self.assertEqual(course.short_code, "teacher-course")
            self.assertEqual(describe(course)["devices"][0]["axis"], {"quantity": "velocity", "unit": "mm/s"})
            session = Session(course)
            session.set_output("out", True)
            session.start(1, device="m")
            session.advance(1)
            self.assertEqual(session.instrument("m").counts, (7, 3))

            (path / "duplicate.py").write_text(source, encoding="utf-8")
            with self.assertRaisesRegex(ValueError, r"duplicate experiment 'teacher-course'.*duplicate\.py.*course\.py"):
                discover([str(path)])

    def test_invalid_teacher_directory_module_and_definition_report_their_origin(self):
        with TemporaryDirectory() as directory:
            path = Path(directory)
            with self.assertRaisesRegex(ValueError, "Experiment directory does not exist: .*missing"):
                discover([path / "missing"])
            file = path / "broken_course.py"
            for source, message in (
                ("EXPERIMENT = None", "expected an Experiment"),
                ("raise RuntimeError('module failed')", "module failed"),
                ("from nuclemu.core import Device, Experiment, SignalOutput\n"
                 "EXPERIMENT = Experiment('broken', 'Broken', '', (),\n"
                 "    (Device('m', 'spectrum', 'Meter', 2, input='out'),), lambda *args: {},\n"
                 "    outputs=(SignalOutput('out', 'Output', 2),))", "explicit axis"),
                ("from dataclasses import replace\n"
                 "from nuclemu.experiments.alpha import EXPERIMENT as alpha\n"
                 "EXPERIMENT = replace(alpha)", "nuclemu.experiments.alpha"),
            ):
                with self.subTest(message=message):
                    file.write_text(source, encoding="utf-8")
                    with self.assertRaisesRegex(ValueError, rf"broken_course\.py.*{message}"):
                        discover([path])

    def test_experiment_requires_outputs_explicit_inputs_and_spectrum_axis(self):
        base = experiment()
        with self.assertRaisesRegex(ValueError, "at least one detector output"):
            replace(base, outputs=())
        with self.assertRaisesRegex(ValueError, "input must name"):
            replace(base, devices=(replace(base.devices[0], input=None),))
        with self.assertRaisesRegex(ValueError, "spectrum requires an explicit axis"):
            replace(base, devices=(replace(base.devices[0], kind="spectrum"),))
        axis = Axis("velocity", "mm/s")
        with self.assertRaisesRegex(ValueError, "counter cannot"):
            replace(base, devices=(replace(base.devices[0], axis=axis),))
        spectrum = replace(base, devices=(replace(base.devices[0], kind="spectrum", axis=axis),))
        self.assertEqual(describe(spectrum)["devices"][0]["axis"], {"quantity": "velocity", "unit": "mm/s"})


class PhysicsTests(unittest.TestCase):
    def test_foil_unit_conversion_and_invalid_thickness(self):
        self.assertAlmostEqual(AluminumFoil(0.1).areal_density_g_cm2, 0.027)
        self.assertEqual(AluminumFoil(0).areal_density_g_cm2, 0)
        for thickness in (-1, float("inf"), float("nan")):
            with self.assertRaises(ValueError):
                AluminumFoil(thickness)

    def test_poisson_moments_across_sampler_branches(self):
        for expected in (0.1, 5, 29, 30, 120, 10000):
            with self.subTest(mean=expected):
                rng = Random(42)
                values = [poisson(expected, rng) for _ in range(12000)]
                self.assertAlmostEqual(mean(values), expected,
                                       delta=6 * (expected / len(values)) ** 0.5)
                self.assertAlmostEqual(variance(values), expected,
                                       delta=0.1 * expected)
        self.assertEqual(poisson(0, Random(42)), 0)
        for expected in (-1, float("inf"), float("nan")):
            with self.assertRaises(ValueError):
                poisson(expected, Random(42))


if __name__ == "__main__":
    unittest.main()
