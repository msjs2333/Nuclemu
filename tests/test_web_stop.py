"""A delayed stop owns one acquisition, while parameter edits merge by field."""

from copy import deepcopy
from tempfile import TemporaryDirectory
import unittest

from nuclemu.catalog import discover
from nuclemu.core import Device, Experiment, Parameter, Session, SignalOutput
from nuclemu.physics import poisson
from nuclemu.web_session import Application


class StopOwnershipTests(unittest.TestCase):
    def setUp(self):
        self.folder = TemporaryDirectory()
        self.addCleanup(self.folder.cleanup)
        self.now = 0
        self.definition = Experiment("controls", "Controls", "", (
            Parameter("gain", "Gain", "", 1, 0, 9, True),
            Parameter("threshold", "Threshold", "", 1, 0, 9, True)),
            (Device("counter", "counter", "Counter", input="detector"),),
            lambda settings, start, end, rng: {"detector": (
                poisson((10 * settings["gain"] + settings["threshold"]) * (end - start), rng),)},
            outputs=(SignalOutput("detector", "Detector"),))
        self.open()

    def open(self):
        self.app = Application({"controls": self.definition}, self.folder.name, clock=lambda: self.now)
        self.app.open({"experiment": "controls", "seed": 187})
        self.call("output", output="detector", enabled=True)

    def call(self, action, **data):
        if action in ("start", "stop") and self.app.lab.work.current == "controls":
            data.setdefault("device", "counter")
            if action == "stop":
                data.setdefault("cycle", self.app.lab.work.session.instrument("counter").cycle)
        return self.app.request("/api/action", dict(session=self.app.lab.id, action=action, **data))

    def test_course_stop_binds_device_acquisition_and_gate_cycle(self):
        self.app = Application(discover(), self.folder.name, clock=lambda: self.now)
        self.app.open({"experiment": "beta", "seed": 187})
        self.call("output", output="beta_detector", enabled=True)
        first = self.call("start", device="counter", duration=2)
        acquisition = first["active_acquisition"]
        cycle = first["instrument"]["cycle"]
        self.now = .25
        self.call("stop", device="counter", acquisition=acquisition, cycle=cycle)
        resumed = self.call("start", device="counter", duration=2)
        self.assertEqual(resumed["active_acquisition"], acquisition)
        self.assertNotEqual(resumed["instrument"]["cycle"], cycle)
        self.now = .5
        with self.assertRaisesRegex(ValueError, "采集门"):
            self.call("stop", device="counter", acquisition=acquisition, cycle=cycle)
        self.assertEqual(self.app.lab.time_s(), .25)
        with self.assertRaises(ValueError):
            self.call("stop", device="counter_b", acquisition=acquisition,
                      cycle=resumed["instrument"]["cycle"])
        with self.assertRaises(ValueError):
            self.call("stop", acquisition=acquisition, cycle=resumed["instrument"]["cycle"])
        stopped = self.call("stop", device="counter", acquisition=acquisition,
                            cycle=resumed["instrument"]["cycle"])
        self.assertFalse(stopped["running"])
        self.assertEqual(stopped["measurement_end_s"], .5)
        self.assertEqual(sum(row.exposure_s for row in self.app.lab.work.session.records), .5)

    def test_old_stop_does_not_settle_or_stop_the_next_gate_and_valid_stop_closes_its_tail(self):
        first = self.call("start", duration=10)["active_acquisition"]
        self.now = .25
        self.call("stop", acquisition=first)
        clear = self.call("begin_clear", device="counter")["clear_confirmation"]
        self.call("finish_clear", device="counter", token=clear["token"], choice="discard")
        second = self.call("start", duration=10)["active_acquisition"]
        self.assertNotEqual(second, first)
        self.now = .5
        before = deepcopy(self.app.state())
        rng = self.app.lab.work.session._rng.getstate()
        self.now = 1
        with self.assertRaisesRegex(ValueError, "采集轮次"):
            self.call("stop", acquisition=first)
        self.assertEqual(self.app.lab.time_s(), .5)
        self.assertEqual(self.app.lab.work.session.remaining_s, before["remaining_s"])
        self.assertEqual(self.app.lab.work.session.active_acquisition, second)
        self.assertEqual(self.app.lab.work.product(), before["product"])
        self.assertEqual(self.app.lab.work.session._rng.getstate(), rng)
        stopped = self.call("stop", acquisition=second)
        self.assertIsNone(stopped["active_acquisition"])
        self.assertFalse(stopped["running"])
        self.assertEqual(stopped["measurement_end_s"], 1)
        rows = self.app.lab.work.session.records
        self.assertEqual([(r.acquisition, r.exposure_s) for r in rows], [(first, .25), (second, .75)])
        reference = Session(self.definition, seed=187)
        reference.set_output("detector", True)
        reference.start(10, device="counter")
        reference.advance(.25)
        reference.stop(device="counter")
        reference.clear(device="counter")
        reference.start(10, device="counter")
        reference.advance(.75)
        reference.stop(device="counter")
        self.assertEqual(rows, reference.records)

    def test_missing_invalid_or_finished_acquisition_is_rejected_before_clock_advance(self):
        acquisition = self.call("start", duration=2)["active_acquisition"]
        self.now = .25
        for invalid in (None, True, "1", 0, acquisition + 1):
            with self.subTest(invalid=invalid), self.assertRaisesRegex(ValueError, "采集轮次"):
                self.call("stop", acquisition=invalid)
            self.assertEqual(self.app.lab.time_s(), 0)
            self.assertEqual(self.app.lab.work.session.records, [])
        with self.assertRaisesRegex(ValueError, "采集轮次"):
            self.call("stop")
        self.call("stop", acquisition=acquisition)
        self.now = 1
        with self.assertRaises(ValueError):
            self.call("stop", acquisition=acquisition)
        self.assertEqual(self.app.lab.time_s(), .25)

    def test_timed_completion_during_valid_stop_sync_does_not_create_extra_exposure(self):
        acquisition = self.call("start", duration=.25)["active_acquisition"]
        self.now = 1
        state = self.call("stop", acquisition=acquisition)
        self.assertIsNone(state["active_acquisition"])
        self.assertEqual(state["time_s"], 1)
        self.assertEqual(state["measurement_end_s"], .25)
        self.assertEqual(len(self.app.lab.work.session.records), 1)
        self.assertEqual(self.app.lab.work.session.records[0].exposure_s, .25)

    def test_configure_splits_conditions_without_replacing_the_active_acquisition(self):
        acquisition = self.call("start", duration=2)["active_acquisition"]
        self.now = .25
        changed = self.call("configure", values={"gain": 2})
        self.assertEqual(changed["active_acquisition"], acquisition)
        self.assertEqual(changed["remaining_s"], 1.75)
        self.now = .375
        changed = self.call("configure", values={"threshold": 3})
        self.assertEqual(changed["active_acquisition"], acquisition)
        self.assertEqual(changed["settings"], {"gain": 2, "threshold": 3})
        self.now = .5
        self.call("stop", acquisition=acquisition)
        rows = self.app.lab.work.session.records
        self.assertEqual([row.acquisition for row in rows], [acquisition] * 3)
        self.assertEqual([(row.settings["gain"], row.settings["threshold"]) for row in rows],
                         [(1, 1), (2, 1), (2, 3)])
        self.assertEqual(sum(row.exposure_s for row in rows), .5)
        with self.assertRaises(AttributeError):
            self.app.lab.work.session.active_acquisition = 99

    def test_disjoint_configure_subsets_merge_with_or_without_an_intervening_poll(self):
        for poll in (False, True):
            with self.subTest(poll=poll):
                self.open()
                # A edits gain locally; B changes threshold before A submits.
                self.call("configure", values={"threshold": 3})
                if poll:
                    self.app.state()
                state = self.call("configure", values={"gain": 2})
                self.assertEqual(state["settings"], {"gain": 2, "threshold": 3})
                # An explicit same-field edit retains ordinary last-application semantics.
                self.call("configure", values={"gain": 4})
                state = self.call("configure", values={"gain": 2})
                self.assertEqual(state["settings"], {"gain": 2, "threshold": 3})
                from nuclemu.exchange import load_package
                saved = load_package(self.app.lab.portable_download()[2])
                self.assertEqual(saved["configuration"]["settings"], {"gain": 2, "threshold": 3})


if __name__ == "__main__":
    unittest.main()
