"""Portable files and deterministic clocks exercise Web session behavior."""

from base64 import b64encode
from copy import deepcopy
from dataclasses import replace
import json
from tempfile import TemporaryDirectory
import unittest
from unittest.mock import patch

from nuclemu.catalog import discover
from nuclemu.core import Axis, Device, Experiment, Parameter, Session, SignalOutput
from nuclemu.exchange import load_package
from nuclemu.results import collect
from nuclemu.web_session import Application


class Clock:
    def __init__(self):
        self.now = 0

    def __call__(self):
        return self.now


class WebSessionTests(unittest.TestCase):
    def setUp(self):
        self.folder = TemporaryDirectory()
        self.addCleanup(self.folder.cleanup)
        self.clock = Clock()
        self.definitions = discover()
        self.app = Application(self.definitions, self.folder.name, self.clock)

    def download(self):
        return self.app.request("/api/download", dict(session=self.app.lab.id, scope="experiment"))[2]

    def reopen(self, payload):
        self.app = Application(self.definitions, self.folder.name, self.clock)
        return self.app.request("/api/open_package", {"file": b64encode(payload).decode()})

    def open(self, name="beta", **kwargs):
        state = self.app.open(dict(experiment=name, seed=187, **kwargs))
        for output in self.app.lab.work.session.experiment.outputs:
            self.action("output", output=output.id, enabled=True)
        return state

    def action(self, action, **kwargs):
        work = self.app.lab.work
        if action in ("start", "analysis", "select", "snapshot", "cache_calibration"):
            kwargs.setdefault("device", work.device.id)
        if action == "start":
            instrument = work.session.instrument(work.device.id)
            if instrument.stop_reason is not None:
                work.clear(device=work.device.id)
        if action in ("continue", "discard"):
            if not self.app.lab.frozen:
                self.action("freeze")
            kwargs.setdefault("confirmation_id", self.app.lab.confirmation_id)
        if action in ("calibrate", "load_calibration", "cache_calibration"):
            kwargs.setdefault("calibration_context", self.app.lab.calibration_context())
        return self.app.request("/api/action", dict(session=self.app.lab.id, action=action, **kwargs))

    def acquire(self, duration, **settings):
        if settings:
            self.action("configure", values=settings)
        self.action("start", duration=duration)
        self.clock.now += duration
        return self.app.state(session=self.app.lab.id)

    def test_boolean_duration_and_speed_leave_web_state_unchanged(self):
        self.open()
        state = self.action("speed", speed="1.5")
        self.assertEqual(state["speed"], 1.5)
        for value in (False, True):
            for action, inputs in (("start", {"duration": value}), ("speed", {"speed": value})):
                with self.subTest(action=action, value=value):
                    before = deepcopy(self.app.state())
                    with self.assertRaises(ValueError):
                        self.action(action, **inputs)
                    self.assertEqual(self.app.state(), before)

    def test_numeric_strings_and_boolean_parameter_batch(self):
        self.open()
        state = self.action("configure", values={"source_present": "1", "foil_count": "4"})
        self.assertEqual(state["settings"]["source_present"], 1)
        self.assertEqual(state["settings"]["foil_count"], 4)
        state = self.action("start", duration="1.5")
        self.assertTrue(state["running"])
        self.assertEqual(state["remaining_s"], 1.5)
        self.clock.now = .5
        session = self.app.lab.work.session
        for value in (True, False):
            with self.subTest(foil_count=value):
                before = deepcopy(self.app.state())
                rng = session._rng.getstate()
                with self.assertRaises(ValueError):
                    self.action("configure", values={"source_present": 0, "foil_count": value})
                self.assertEqual(self.app.state(), before)
                self.assertEqual(session._rng.getstate(), rng)

    def test_failed_download_at_14_5_of_60_can_resume_original_rng_and_endpoint(self):
        self.open("alpha")
        self.action("configure", values={"source_present": 1})
        self.action("start", duration=60)
        self.clock.now = 14.5
        self.action("snapshot")
        self.action("freeze")
        before = deepcopy(self.app.lab.state())
        rng_state = self.app.lab.work.session._rng.getstate()

        def fail(document):
            self.clock.now += 100
            raise OSError("disk full")

        with patch('nuclemu.web_exchange.package_download', side_effect=fail):
            with self.assertRaisesRegex(OSError, "disk full"):
                self.download()
        after = self.app.lab.state()
        self.assertEqual(after["product"], before["product"])
        self.assertEqual(after["snapshots"], before["snapshots"])
        self.assertEqual(self.app.lab.work.session._rng.getstate(), rng_state)
        self.assertTrue(after["running"])
        self.assertTrue(after["frozen"])
        self.assertEqual(after["time_s"], 14.5)
        self.assertEqual(after["remaining_s"], 45.5)
        self.action("continue")
        self.clock.now += 45.5
        final = self.app.state()
        reference = Session(self.definitions["alpha"], seed=187)
        reference.set("source_present", 1)
        reference.set_output(self.definitions["alpha"].outputs[0].id, True)
        reference.start(60, device="mca")
        reference.advance(60)
        self.assertEqual(final["product"], collect(reference.experiment, reference.records, 187))
        self.assertFalse(final["running"])
        self.assertEqual(final["time_s"], 60)

    def test_frozen_download_reopens_the_cached_measurement(self):
        self.open("alpha")
        self.action("configure", values={"source_present": 1})
        self.action("start", duration=60)
        self.clock.now = 14.5
        cached = self.action("snapshot")["snapshots"][0]
        self.action("freeze")
        payload = self.download()
        self.assertIsNone(self.action("discard"))
        restored = self.reopen(payload)
        self.assertEqual(restored["snapshots"][0]["exposure_s"], cached["exposure_s"])
        self.assertFalse(restored["any_running"])
        self.assertTrue(restored["portable_loaded"])

    def test_manual_stop_then_cache_preserves_partial_exposure(self):
        self.open("alpha")
        self.action("configure", values={"source_present": 1})
        self.action("start", duration=60)
        self.clock.now = 14.5
        state = self.app.state()
        self.action("stop", device="mca", acquisition=state["active_acquisition"],
                    cycle=state["instrument"]["cycle"])
        self.action("snapshot")
        payload = self.download()
        item = load_package(payload)["items"][0]
        self.assertEqual(item["document"]["snapshot"]["exposure_s"], 14.5)
        restored = self.reopen(payload)
        self.assertEqual(restored["measurement_end_s"], 14.5)
        self.assertEqual(restored["selected_observation"]["segments"], item["document"]["segments"])

    def test_snapshot_captures_only_readable_exposure_and_counts_do_not_regress(self):
        self.open("alpha")
        self.action("configure", values={"source_present": 1})
        self.action("start", duration=2)
        self.clock.now = 0.75
        state = self.app.state()
        session = self.app.lab.work.session
        rng = session._rng.getstate()
        self.assertEqual(state["remaining_s"], 1.25)
        self.assertEqual(state["instrument"]["readable_exposure_s"], 0)
        self.assertEqual(load_package(self.download())["items"], [])
        self.assertEqual(session._rng.getstate(), rng)
        self.clock.now = 1.75
        cached = self.action("snapshot")["snapshots"][0]
        self.assertEqual(cached["exposure_s"], 1)
        closed = load_package(self.download())["items"][0]["document"]
        self.clock.now = 2
        finished = self.app.state()
        saved_counts = closed["segments"][0]["readings"]["mca"]
        final_counts = finished["product"]["segments"][0]["readings"]["mca"]
        self.assertTrue(all(after >= before for before, after in zip(saved_counts, final_counts)))
        self.assertEqual(load_package(self.download())["items"][0]["document"], closed)
        self.assertEqual(finished["unsaved"]["measurements"][0]["end_s"], 2)

    def test_restart_preserves_background_reference_and_net_rate(self):
        self.open()
        for duration, settings in ((2.5, {"source_present": 0}), (4.25, {}),
                                   (3.5, {"source_present": 1, "foil_count": 4})):
            self.acquire(duration, **settings)
            self.action("snapshot")
        self.action("analysis", background=1, reference=0)
        before = deepcopy(self.action("select", index=2))
        payload = self.download()
        restored = self.reopen(payload)
        self.assertEqual(restored["analysis"]["background"], 1)
        self.assertEqual(restored["analysis"]["reference"], 0)
        self.assertEqual(restored["selected"], 2)
        self.assertEqual(restored["readout"], before["readout"])

    def test_multi_instrument_roi_and_gain_bound_calibration_roundtrip(self):
        definition = Experiment("two", "Two spectra", "", (Parameter("gain", "Gain", "", 1, 1, 2),),
            tuple(Device(device, "spectrum", device, 8, ("gain",),
                         input=device, axis=Axis("energy", "MeV")) for device in ("left", "right")),
            lambda settings, start, end, rng: {"left": (0, 3, 0, 0, 0, 0, 0, 0),
                                              "right": (0, 0, 0, 5, 0, 0, 0, 0)},
            outputs=tuple(SignalOutput(device, device, 8) for device in ("left", "right")))
        self.definitions = {"two": definition}
        self.app = Application(self.definitions, self.folder.name, self.clock)
        self.open("two")
        self.acquire(1)
        self.action("calibrate", points=[0, 0, 7, 7])
        self.action("cache_calibration")
        self.action("snapshot")
        self.action("analysis", device="left", roi=[0, 2], reference=0)
        self.acquire(1, gain=2)
        self.assertIsNone(self.app.lab.state()["calibration"])
        old = self.action("select", device="left", index=0)
        self.assertEqual(old["settings"]["gain"], 2)
        self.assertEqual(old["spectrum_settings"]["gain"], 1)
        calculated = self.action('calculate_roi', device='left', roi=[0, 2], roi_context=old['roi_context'])
        self.assertEqual(calculated['roi_result']['readout']["coordinate"], 1)
        self.action("device", device="right")
        self.acquire(1)
        self.action("snapshot")
        self.action("analysis", device="right", roi=[2, 4], reference=2)
        self.action("select", device="right", index=2)
        self.action("calibrate", points=[0, 0, 7, 14])
        before = deepcopy(self.app.lab.state())
        self.action("cache_calibration")
        restored = self.reopen(self.download())
        app = self.app
        self.assertEqual(restored["readout"], before["readout"])
        self.assertEqual(restored["analysis"]["roi"], [2, 4])
        self.assertEqual(restored["analysis"]["reference"], 1)
        self.assertEqual(restored["device"], "right")
        switched = app.request("/api/action", dict(session=app.lab.id, action="device", device="left"))
        self.assertEqual(switched["analysis"]["roi"], [0, 2])
        self.assertEqual(switched["selected"], 0)
        calculated = app.request('/api/action', dict(session=app.lab.id, action='calculate_roi',
            device='left', roi=[0, 2], roi_context=switched['roi_context']))
        self.assertEqual(calculated['roi_result']['readout']["coordinate"], 1)

    def test_export_subset_keeps_unconfirmed_download_and_other_products_unsaved(self):
        self.open("alpha")
        self.acquire(1)
        self.acquire(1)
        self.action("calibrate", points=[0, 0, 1000, 6])
        before = deepcopy(self.app.lab.state()["unsaved"])
        exported = self.app.request("/api/export", dict(session=self.app.lab.id,
            format="json", device="mca", kind="measurement", indices=[0]))
        self.assertEqual(len(json.loads(exported)["segments"]), 1)
        state = self.app.lab.state()
        self.assertEqual(state["unsaved"], before)
        self.assertEqual(len(state["unsaved"]["measurements"]), 1)
        self.assertEqual(state["unsaved"]["calibrations"], ["mca"])
        self.assertIn("未确认", state["export_notice"])
        self.action("snapshot")
        self.action("cache_calibration")
        self.action("analysis", roi=[800, 900])
        state = self.app.lab.state()
        self.assertEqual(state["unsaved"]["measurements"], [])
        self.assertEqual(state["unsaved"]["calibrations"], [])
        self.assertTrue(state["unsaved"]["analysis"])

    def test_old_or_missing_session_cannot_operate_or_tick_a_new_lab(self):
        old = self.open()["id"]
        self.action("discard")
        current = self.open("alpha")
        self.clock.now += 5
        for supplied in ({}, {"session": old}):
            with self.subTest(supplied=supplied), self.assertRaises(ValueError):
                self.app.request("/api/action", dict(action="start", duration=10, **supplied))
        with self.assertRaises(ValueError):
            self.app.state(session=old)
        self.assertEqual(self.app.lab.time_s(), current["time_s"])
        self.assertFalse(self.app.lab.work.session.running)

    def test_exports_include_windows_completed_by_the_delivery_request(self):
        for route in ("/api/export", "/api/download"):
            with self.subTest(route=route):
                self.clock.now = 0
                self.app = Application(self.definitions, self.folder.name, self.clock)
                self.open()
                self.acquire(1)
                self.action("start", duration=2)
                self.clock.now += 1
                product = dict(format="json", kind="measurement", device="counter", indices=[1])
                fields = product if route == "/api/export" else {"products": [product]}
                self.app.request(route, dict(session=self.app.lab.id, **fields))
                state = self.app.state()
                self.assertTrue(state["running"])
                self.assertEqual(state["measurement_end_s"], self.clock.now)
                self.assertEqual(len(state["product"]["segments"]), 2)
                self.assertEqual(state["snapshots"], [])

    def test_pagehide_does_not_freeze_or_cancel_an_explicit_confirmation(self):
        self.open()
        self.action("start", duration=60)
        self.clock.now = 14.5
        leaving_page = self.action("suspend")
        self.assertFalse(leaving_page["frozen"])
        self.assertTrue(leaving_page["running"])
        self.assertEqual(leaving_page["measurement_end_s"], 14)
        self.clock.now = 15.5
        another_page = self.app.state(session=leaving_page["id"])
        self.assertEqual(another_page["time_s"], 15.5)
        self.assertEqual(another_page["remaining_s"], 44.5)
        self.action("freeze")
        self.clock.now += 20
        checkpoint = self.action("suspend")
        self.assertTrue(checkpoint["frozen"])
        self.assertEqual(checkpoint["time_s"], 15.5)
        reloaded = self.app.state(session=leaving_page["id"])
        self.assertTrue(reloaded["frozen"])
        self.assertEqual(reloaded["remaining_s"], 44.5)

    def test_poll_delta_replaces_only_changed_tail_and_no_spectra_when_unchanged(self):
        full = deepcopy(self.open("alpha"))
        cursor = full["product_cursor"]
        quiet = self.app.state(product_cursor=cursor)
        self.assertNotIn("product", quiet)
        self.assertEqual(quiet["product_delta"], {"start": 0, "segments": []})
        for duration in (1, 1, 1):
            self.acquire(duration)
            delta = self.app.state(product_cursor=cursor)
            tail = delta["product_delta"]
            full["product"]["segments"][tail["start"]:] = deepcopy(tail["segments"])
            self.assertEqual(full["product"], self.app.lab.work.product())
            cursor = delta["product_cursor"]
        self.action("start", duration=2)
        self.clock.now += 1
        delta = self.app.state(product_cursor=cursor)
        self.assertEqual(delta["product_delta"]["start"], 3)
        self.assertEqual(len(delta["product_delta"]["segments"]), 1)
        for bad in (None, "bad", "other:0:0", f"{self.app.lab.id}:999:999"):
            self.assertIn("product", self.app.state(product_cursor=bad))

    def test_unchanged_poll_does_not_scan_history(self):
        self.open("alpha")
        for _ in range(3):
            self.acquire(1)
        state = self.app.lab.state()

        class HistoryWithoutIteration(list):
            def __iter__(self):
                raise AssertionError("Polling must not scan historical spectra")

        product = self.app.lab.work.product()
        product["segments"] = HistoryWithoutIteration(product["segments"])
        quiet = self.app.state(session=state["id"], product_cursor=state["product_cursor"])
        self.assertNotIn("product", quiet)
        self.assertEqual(quiet["product_delta"], {"start": 3, "segments": []})

    def test_background_declaration_and_same_gate_nonoverlapping_segments(self):
        self.open()
        self.action("configure", values={"source_present": 0})
        self.action("start", duration=5)
        self.clock.now += 2
        self.action("configure", values={"source_present": 1})
        self.clock.now += 3
        self.app.state()
        state = self.action("analysis", background=0)
        self.assertIsNone(state["readout"])
        self.assertIn("同一段曝光", state["readout_error"])
        state = self.action("select", index=1)
        self.assertIn("net_rate", state["readout"])
        self.assertEqual(len(state["product"]["segments"]), 2)
        self.assertEqual(state["product"]["segments"][0]["acquisition"],
                         state["product"]["segments"][1]["acquisition"])
        selected = self.action("select", index=0)
        self.assertTrue(selected["readout"]["background_reference"])
        with self.assertRaisesRegex(ValueError, "本底工况"):
            self.action("analysis", background=1)

    def test_calibration_without_measurements_uses_reopened_current_settings(self):
        base = self.definitions["alpha"]
        definition = replace(base, parameters=(*base.parameters, Parameter("gain", "Gain", "", 1, 1, 2)),
                             devices=(replace(base.devices[0], calibration_parameters=("gain",)),),
                             components=(), connections=())
        self.definitions = {definition.id: definition}
        self.app = Application(self.definitions, self.folder.name, self.clock)
        self.open(definition.id)
        self.action("configure", values={"gain": 2})
        self.action("calibrate", points=[0, 0, 1000, 6])
        self.action("cache_calibration")
        restored = self.reopen(self.download())
        app = self.app
        self.assertEqual(restored["spectrum_settings"]["gain"], 2)
        self.assertIsNotNone(restored["calibration"])
        self.assertEqual(restored["calibrated_devices"], ["mca"])


if __name__ == "__main__":
    unittest.main()
