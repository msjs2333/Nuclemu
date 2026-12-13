"""Instrument-local commands cannot follow another page's device switch."""

from base64 import b64encode
from copy import deepcopy
import json
from math import sqrt
from tempfile import TemporaryDirectory
import unittest

from nuclemu.core import Device, Experiment, Parameter, SignalOutput
from nuclemu.web_session import Application


class InstrumentTargetTests(unittest.TestCase):
    def setUp(self):
        self.folder = TemporaryDirectory()
        self.addCleanup(self.folder.cleanup)
        self.now = 0
        rates = ((2, 4), (8, 12), (4, 2))

        def model(settings, start, end, rng):
            left, right = rates[settings["phase"]]
            return {"left": (int(left * (end - start)),), "right": (int(right * (end - start)),)}

        definition = Experiment("two", "Two counters", "", (Parameter("phase", "Phase", "", 0, 0, 2, True),),
                                tuple(Device(device, "counter", device, input=device) for device in ("left", "right")), model,
                                outputs=tuple(SignalOutput(device, device) for device in ("left", "right")))
        self.definitions = {"two": definition}
        self.app = Application(self.definitions, self.folder.name, clock=lambda: self.now)
        self.app.open({"experiment": "two"})
        for device in ("left", "right"):
            self.call("output", output=device, enabled=True)

    def call(self, action, **data):
        return self.app.request("/api/action", dict(session=self.app.lab.id, action=action, **data))

    def collect(self):
        for device in ("left", "right"):
            self.call("device", device=device)
            for phase, duration in ((0, 1), (1, 2), (2, 1)):
                self.call("configure", values={"phase": phase})
                self.call("start", device=device, duration=duration)
                self.now += duration
                self.call("snapshot", device=device)
                clear = self.call("begin_clear", device=device)["clear_confirmation"]
                self.call("finish_clear", device=device, token=clear["token"], choice="discard")
        self.call("device", device="left")
        self.call("analysis", device="left", background=0, reference=2, rate_axis=True)
        self.call("select", device="left", index=1)
        left = deepcopy(self.app.lab.state()["readout"])
        self.call("device", device="right")
        self.call("analysis", device="right", background=5, reference=3)
        self.call("select", device="right", index=4)
        right = deepcopy(self.app.lab.state()["readout"])
        self.assertEqual((left["net_rate"], left["uncertainty"]), (6, sqrt(6)))
        self.assertEqual((right["net_rate"], right["uncertainty"]), (10, sqrt(8)))
        return left, right

    def test_all_analysis_fields_and_history_selection_reject_stale_or_missing_target(self):
        left, right = self.collect()
        saved = deepcopy(self.app.lab.exchange.document)
        analysis = deepcopy(self.app.lab.analysis)
        for field, value in (("roi", [0, 0]), ("reference", 2), ("background", 0),
                             ("physical_axis", True), ("rate_axis", True)):
            for target in ({}, {"device": "left"}, {"device": "missing"}, {"device": None}):
                with self.subTest(field=field, target=target), self.assertRaises(ValueError):
                    self.call("analysis", **{field: value}, **target)
                self.assertEqual(self.app.lab.analysis, analysis)
                self.assertEqual(self.app.lab.work.lab.background, 5)
                self.assertEqual(self.app.lab.work.lab.selected, 4)
                self.assertEqual(self.app.lab.state()["readout"], right)
                self.assertEqual(self.app.lab.exchange.document, saved)
        for index in (0, None):
            for target in ({}, {"device": "left"}, {"device": None}):
                with self.subTest(index=index, target=target), self.assertRaises(ValueError):
                    self.call("select", index=index, **target)
                self.assertEqual(self.app.lab.analysis, analysis)
                self.assertEqual(self.app.lab.state()["readout"], right)
        # A rejected command must not poison the next properly targeted command.
        state = self.call("analysis", device="right", background=3)
        self.assertEqual(state["readout"]["net_rate"], 8)
        self.assertEqual(self.app.lab.analysis["left"], analysis["left"])
        self.call("device", device="left")
        self.assertEqual(self.app.lab.state()["readout"], left)
        self.call("select", device="left", index=None)
        self.assertIsNone(self.app.lab.analysis["left"]["selected"])
        self.assertEqual(self.app.lab.analysis["right"]["selected"], 4)

    def test_saved_analysis_background_and_selected_records_survive_rejection_and_reopen(self):
        left, right = self.collect()
        before = deepcopy(self.app.lab.analysis)
        for action, data in (("analysis", {"background": 0}), ("select", {"index": 0})):
            with self.assertRaises(ValueError):
                self.call(action, device="left", **data)
        payload = self.app.lab.portable_download()[2]
        reader = Application(self.definitions, self.folder.name, clock=lambda: self.now)
        state = reader.request("/api/open_package", {"file": b64encode(payload).decode()})
        self.assertEqual(reader.lab.analysis, before)
        self.assertEqual(state["readout"], right)
        self.assertEqual(state["selected"], 4)
        state = reader.request("/api/action", dict(session=reader.lab.id, action="device", device="left"))
        self.assertEqual(state["readout"], left)
        self.assertEqual(state["analysis"]["background"], 0)
        self.assertEqual(state["selected"], 1)

    def test_single_instrument_can_infer_target_and_rejects_wrong_device(self):
        definition = Experiment("one", "One counter", "",
            (Parameter("source_present", "Source", "", 1, 0, 1, True),),
            (Device("counter", "counter", "Counter", background_conditions={"source_present": 0},
                    input="detector"),),
            lambda settings, start, end, rng: {"detector": (int(10 * (end - start)),)},
            outputs=(SignalOutput("detector", "Detector"),))
        self.app = Application({"one": definition}, self.folder.name, clock=lambda: self.now)
        self.app.open({"experiment": "one"})
        self.call("output", output="detector", enabled=True)
        self.call("configure", values={"source_present": 0})
        self.call("start", device="counter", duration=1)
        self.now = 1
        state = self.call("analysis", device="counter", roi=[0, 0], reference=0, background=0,
                          rate_axis=True)
        self.assertEqual(state["analysis"]["reference"], 0)
        self.assertTrue(state["analysis"]["rate_axis"])
        self.call("select", index=0)
        self.assertEqual(self.call("analysis", rate_axis=False)["selected"], 0)
        before = deepcopy(self.app.lab.analysis)
        for action, data in (("analysis", {"background": None}), ("select", {"index": None})):
            for target in ({"device": None}, {"device": "left"}, {"device": ""}):
                with self.subTest(action=action, target=target), self.assertRaises(ValueError):
                    self.call(action, **target, **data)
                self.assertEqual(self.app.lab.analysis, before)

    def test_session_controls_and_explicit_other_device_exports_keep_their_existing_scope(self):
        self.collect()
        # Export already has an explicit device and can target an unselected instrument.
        content = self.app.request("/api/export", dict(session=self.app.lab.id, device="left",
            kind="measurement", format="json", indices=[1]))
        product = json.loads(content)
        self.assertEqual(product["segments"][0]["readings"], {"left": [16]})
        self.call("configure", values={"phase": 2})
        self.call("speed", speed=2)
        self.call("start", device="right", duration=3)
        self.call("pause", paused=True)
        self.now += 5
        self.assertEqual(self.app.state()["remaining_s"], 3)
        self.call("pause", paused=False)
        running = self.app.state()
        self.call("stop", device="right", acquisition=running["active_acquisition"],
                  cycle=running["instrument"]["cycle"])
        self.assertFalse(self.app.lab.work.session.running)


if __name__ == "__main__":
    unittest.main()
