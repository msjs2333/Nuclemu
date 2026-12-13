"""Delayed commands must keep the exit round and spectrum the user actually saw."""

from copy import deepcopy
from tempfile import TemporaryDirectory
import unittest

from nuclemu.catalog import discover
from nuclemu.core import Axis, Device, Experiment, Parameter, SignalOutput
from nuclemu.results import Calibration
from nuclemu.web_session import Application


class WebContextTests(unittest.TestCase):
    def setUp(self):
        self.folder = TemporaryDirectory()
        self.addCleanup(self.folder.cleanup)
        self.now = 0
        self.app = Application(discover(), self.folder.name, lambda: self.now)

    def call(self, action, **data):
        return self.app.request("/api/action", dict(session=self.app.lab.id, action=action, **data))

    def open(self, **data):
        state = self.app.open(dict(experiment="beta", seed=42, **data))
        self.call("output", output="beta_detector", enabled=True)
        return state

    def test_old_round_cannot_touch_resumed_measurements_or_a_new_confirmation(self):
        self.open()
        self.call("start", device="counter", duration=60)
        self.now = 14.5
        first = self.call("freeze")["confirmation_id"]
        self.assertEqual(self.call("freeze")["confirmation_id"], first)
        self.call("continue", confirmation_id=first)
        self.now += 1
        resumed = deepcopy(self.app.state())
        self.now += 10
        for action in ("continue", "discard"):
            with self.subTest(action=action), self.assertRaisesRegex(ValueError, "已过期"):
                self.call(action, confirmation_id=first)
            self.assertEqual(self.app.lab.time_s(), resumed["time_s"])
            self.assertEqual(self.app.lab.work.product(), resumed["product"])
        second = self.call("freeze")["confirmation_id"]
        self.assertNotEqual(second, first)
        with self.assertRaisesRegex(ValueError, "已过期"):
            self.call("continue", confirmation_id=first)
        self.assertEqual(self.app.lab.confirmation_id, second)
        self.assertTrue(self.app.lab.frozen)

    def test_course_confirmation_keeps_measurement_live_without_saving(self):
        self.open()
        self.call("start", device="counter", duration=60)
        self.now = 14.5
        token = self.call("freeze")["confirmation_id"]
        self.call("continue", confirmation_id=token)
        self.now += 1
        state = self.app.state()
        self.assertTrue(state["running"])
        self.assertEqual(state["remaining_s"], 44.5)
        self.assertEqual(state["snapshots"], [])
        with self.assertRaisesRegex(ValueError, "已过期"):
            self.call("discard", confirmation_id=token)
        self.assertFalse(self.app.store.database_path.exists())

    def test_missing_or_boolean_confirmation_is_not_a_valid_round(self):
        self.open()
        self.call("freeze")
        for token in (None, True, "1", 999):
            with self.subTest(token=token), self.assertRaisesRegex(ValueError, "已过期"):
                self.call("discard", confirmation_id=token)
        self.assertTrue(self.app.lab.frozen)

    def test_obsolete_save_request_preserves_the_frozen_confirmation(self):
        self.open()
        self.call("start", device="counter", duration=60)
        self.now = 14.5
        token = self.call("freeze")["confirmation_id"]
        before = deepcopy(self.app.state())
        with self.assertRaises(ValueError):
            self.call("save", exit=True, confirmation_id=token)
        self.assertEqual(self.app.state(), before)
        self.call("continue", confirmation_id=token)
        self.now += 1
        self.assertEqual(self.app.state()["remaining_s"], 44.5)

    def test_completed_round_cannot_delete_a_new_session(self):
        opened = self.open()
        token = self.call("freeze")["confirmation_id"]
        self.call("discard", confirmation_id=token)
        self.open()
        self.call("start", device="counter", duration=2)
        self.now = 1
        before = deepcopy(self.app.state())
        new_id = self.app.lab.id
        for session in (opened["id"], new_id):
            with self.subTest(session=session), self.assertRaises(ValueError):
                self.app.request("/api/action", dict(session=session, action="discard", confirmation_id=token))
        self.assertEqual(self.app.lab.id, new_id)
        self.assertEqual(self.app.state(), before)

    def open_spectra(self):
        definition = Experiment("two", "Two spectra", "", (Parameter("gain", "Gain", "", 1, 1, 2),),
            tuple(Device(device, "spectrum", device, 8, ("gain",),
                         input=device, axis=Axis("velocity", "mm/s"))
                  for device in ("left", "right")),
            lambda settings, start, end, rng: {"left": (0, 3, 0, 0, 0, 0, 0, 0),
                                              "right": (0, 0, 0, 5, 0, 0, 0, 0)},
            outputs=tuple(SignalOutput(device, device, 8) for device in ("left", "right")))
        self.app = Application({definition.id: definition}, self.folder.name, lambda: self.now)
        self.app.open({"experiment": "two", "seed": 42})
        self.call("output", output="left", enabled=True)

    def spectra(self):
        self.open_spectra()
        for index, gain in enumerate((1, 2)):
            self.call("configure", values={"gain": gain})
            if index:
                clear = self.call("begin_clear", device="left")["clear_confirmation"]
                self.call("finish_clear", device="left", token=clear["token"], choice="discard")
            self.call("start", device="left", duration=1)
            self.now += 1
            self.app.state()

    def test_calibration_context_rejects_another_device_record_and_applicable_gain(self):
        self.spectra()
        self.call("select", device="left", index=0)
        context = deepcopy(self.app.lab.state()["calibration_context"])
        self.assertEqual({key: context[key] for key in ("device", "selected", "record_id", "settings")},
                         {"device": "left", "selected": 0, "record_id": None, "settings": {"gain": 1}})
        calibration = Calibration("two", "left", 8, 0, 0, 7, 7, quantity="velocity", unit="mm/s", conditions=(("gain", 1),))
        for action, payload in (("calibrate", {"points": [0, 0, 7, 7]}),
                                ("load_calibration", {"calibration": calibration.document()})):
            self.call("device", device="right")
            before = deepcopy(self.app.lab.analysis)
            tick, time_s = self.app.lab.last_tick, self.app.lab.time_s()
            self.now += 1
            with self.subTest(action=action), self.assertRaisesRegex(ValueError, "刻度所用"):
                self.call(action, calibration_context=context, **payload)
            self.assertEqual(self.app.lab.work.lab.calibrations, {})
            self.assertEqual(self.app.lab.analysis, before)
            self.assertEqual((self.app.lab.last_tick, self.app.lab.time_s()), (tick, time_s))
            self.assertEqual(self.app.state()['time_s'], self.now)
            self.call("device", device="left")
        self.call("select", device="left", index=1)
        with self.assertRaisesRegex(ValueError, "刻度所用"):
            self.call("calibrate", points=[0, 0, 7, 7], calibration_context=context)
        self.assertEqual(self.app.lab.work.lab.calibrations, {})

    def test_historical_calibration_uses_its_record_conditions_not_current_gain(self):
        self.spectra()
        self.call("select", device="left", index=0)
        context = deepcopy(self.app.lab.state()["calibration_context"])
        self.assertEqual(self.app.lab.settings()["gain"], 2)
        state = self.call("calibrate", points=[0, -5, 7, 2], calibration_context=context)
        state = self.call('calculate_roi', device='left', roi=[0, 7], roi_context=state['roi_context'])
        readout = state["roi_result"]["readout"]
        self.assertEqual((readout["coordinate"], readout["quantity"], readout["unit"]),
                         (-4, "velocity", "mm/s"))
        self.assertEqual(state["calibration"]["conditions"], {"gain": 1})
        state = self.call("select", device="left", index=1)
        self.assertIsNone(state["calibration"])

    def test_mixed_conditions_retain_channels_in_live_and_cached_spectra(self):
        self.open_spectra()
        state = self.app.state()
        self.call("calibrate", points=[0, -5, 7, 2], calibration_context=state["calibration_context"])
        self.call("start", device="left", duration=2)
        self.now = 1
        self.call("configure", values={"gain": 2})
        self.now = 2
        state = self.app.state()
        self.assertEqual(state["instrument"]["counts"], (0, 6, 0, 0, 0, 0, 0, 0))
        self.assertEqual(state["analysis"]["roi"], [0, 7])
        self.assertIsNone(state["calibration_context"]["settings"])
        self.assertIsNone(state["calibration"])
        with self.assertRaises(ValueError):
            self.call("calibrate", points=[0, -5, 7, 2], calibration_context=state["calibration_context"])
        result = self.call("calculate_roi", device="left", roi=[0, 7], roi_context=state["roi_context"])
        live = result["roi_result"]["readout"]
        self.assertEqual((live["centroid"], live["roi_counts"]), (1, 6))
        self.assertEqual((live["coordinate"], live["quantity"], live["unit"]), (None, "velocity", "mm/s"))

        state = self.call("snapshot", device="left")
        identity = state["snapshots"][0]["item_id"]
        state = self.call("select", device="left", item_id=identity)
        self.assertEqual(state["selected_observation"]["counts"], (0, 6, 0, 0, 0, 0, 0, 0))
        self.assertIsNone(state["calibration_context"]["settings"])
        result = self.call("calculate_roi", device="left", roi=[0, 7], roi_context=state["roi_context"])
        self.assertEqual(result["roi_result"]["readout"], live)

        clear = self.call("begin_clear", device="left")["clear_confirmation"]
        self.call("finish_clear", device="left", token=clear["token"], choice="discard")
        state = self.call("start", device="left", duration=1)
        self.assertIsNone(state["selected_observation"])
        self.assertEqual(state["instrument"]["counts"], (0,) * 8)
        self.assertEqual(state["calibration_context"]["settings"], {"gain": 2})
        self.assertIsNone(state["readout"])

    def test_analysis_device_rejects_stale_roi_without_changing_either_instrument(self):
        self.spectra()
        self.call("analysis", device="left", roi=[1, 2])
        self.call("device", device="right")
        before = deepcopy(self.app.lab.analysis)
        with self.assertRaisesRegex(ValueError, "所用设备"):
            self.call("analysis", roi=[2, 3])
        self.assertEqual(self.app.lab.analysis, before)
        with self.assertRaisesRegex(ValueError, "所用设备已改变"):
            self.call("analysis", device="left", roi=[2, 3])
        self.assertEqual(self.app.lab.analysis, before)
        state = self.call("analysis", device="right", roi=[2, 3])
        self.assertEqual(state["analysis"]["roi"], [2, 3])
        self.assertEqual(self.app.lab.analysis["left"]["roi"], [1, 2])

    def test_saved_reference_changes_validate_the_whole_request_before_editing(self):
        self.open_spectra()
        self.call("output", output="right", enabled=True)
        references = {}
        for device in ("left", "right"):
            self.call("device", device=device)
            self.call("start", device=device, duration=1)
            self.now += 1
            state = self.call("snapshot", device=device)
            identity = next(item["id"] for item in state["saved_measurements"] if item["device"] == device)
            references[device] = identity
            state = self.call("analysis", device=device, reference_item_id=identity)

        lab = self.app.lab
        before = deepcopy((lab.analysis, lab.saved_selection, lab.saved_analysis, lab.edits, lab.time_s()))
        self.now += 1
        for payload, error in (
            (dict(device="left", reference_item_id=references["left"]), "设备已改变"),
            (dict(device="left", reference_item_id=None), "设备已改变"),
            (dict(reference_item_id=None), "明确所用设备"),
            (dict(device="right", reference_item_id=None, roi=[2, 1]), "ROI"),
            (dict(device="right", reference_item_id=None, rate_axis=1), "坐标轴"),
            (dict(device="right", reference_item_id=None, background=0), "只有计数器"),
            (dict(device="right", reference_item_id=[]), "请选择已保存"),
        ):
            with self.subTest(payload=payload), self.assertRaisesRegex(ValueError, error):
                self.call("analysis", **payload)
            self.assertEqual((lab.analysis, lab.saved_selection, lab.saved_analysis, lab.edits, lab.time_s()), before)
            self.assertEqual(lab.state()["reference_item_id"], references["right"])

        index = len(state["product"]["segments"]) - 1
        state = self.call("analysis", device="right", reference_item_id=None, reference=index, roi=[1, 4])
        self.assertIsNone(state["reference_item_id"])
        self.assertEqual(state["analysis"]["reference"], index)
        self.assertEqual(state["analysis"]["roi"], [1, 4])
        state = self.call("analysis", device="right", reference_item_id=references["right"])
        self.assertEqual(state["reference_item_id"], references["right"])
        self.assertIsNone(state["analysis"]["reference"])
        self.assertEqual(self.call("device", device="left")["reference_item_id"], references["left"])

    def test_no_record_context_is_invalid_after_gain_change_or_first_completed_spectrum(self):
        self.spectra()
        # Reopen a new empty session using the same declared instruments.
        definition = self.app.lab.work.session.experiment
        self.app = Application({"two": definition}, self.folder.name, lambda: self.now)
        state = self.app.open({"experiment": "two"})
        context = deepcopy(state["calibration_context"])
        self.assertIsNone(context["selected"])
        self.call("configure", values={"gain": 2})
        with self.assertRaisesRegex(ValueError, "刻度所用"):
            self.call("calibrate", points=[0, 0, 7, 7], calibration_context=context)
        context = deepcopy(self.app.lab.state()["calibration_context"])
        self.call("output", output="left", enabled=True)
        self.call("start", device="left", duration=1)
        self.now += 1
        # The context refers to the idle instrument before this round began.
        with self.assertRaisesRegex(ValueError, "刻度所用"):
            self.call("calibrate", points=[0, 0, 7, 7], calibration_context=context)
        self.assertEqual(self.app.lab.work.lab.calibrations, {})

    def test_open_rejoins_only_the_same_live_identity_without_unfreezing(self):
        opened = self.open()
        token = self.call("freeze")["confirmation_id"]
        repeated = self.app.open({"experiment": "beta"})
        self.assertEqual(repeated["id"], opened["id"])
        self.assertEqual(repeated["confirmation_id"], token)
        self.assertTrue(repeated["frozen"])
        for other in ({"experiment": "alpha"}, {"experiment": "beta", "seed": 1},
                      {"archive": opened["id"]}, {"draft": True}):
            with self.subTest(other=other), self.assertRaises(ValueError):
                self.app.open(other)
        self.assertEqual(self.app.lab.confirmation_id, token)
        self.call("discard", confirmation_id=token)
        self.assertIsNone(self.app.lab)

if __name__ == "__main__":
    unittest.main()
