"""Desktop MUON reference timing, telescope independence and saved measurements."""

from pathlib import Path
import unittest

from nuclemu.exchange import decode_measurement, load_package, reopen_session
from nuclemu.experiments.muon import EXPERIMENT
import test_catalog_records_browser as fixtures
import test_pals_browser as pals

if fixtures.sync_playwright:
    from playwright.sync_api import expect


@unittest.skipUnless(fixtures.sync_playwright, "Install Playwright to run desktop checks")
class MuonBrowserTests(unittest.TestCase):
    setUp = pals.PalsBrowserTests.setUp
    stop_server = pals.PalsBrowserTests.stop_server
    enter = pals.PalsBrowserTests.enter
    state = pals.PalsBrowserTests.state
    set_part = pals.PalsBrowserTests.set_part
    instrument_from_apparatus = pals.PalsBrowserTests.instrument_from_apparatus
    action = pals.PalsBrowserTests.action
    analysis = pals.PalsBrowserTests.analysis
    roi = pals.PalsBrowserTests.roi
    screenshot = pals.PalsBrowserTests.screenshot

    def set_output(self, name):
        page = self.page
        page.locator("[data-page=setup]").click()
        page.locator("#operation-tab").click()
        return self.action("output", page.locator(f"#output-{name}").check)

    def timed(self, duration):
        page = self.page
        if self.state()["device"] == "time_mca":
            page.locator("#acquisition-tool-tab").click()
            fixtures.start_collection(self, duration)
        else:
            page.locator("#mode").select_option("timed")
            page.locator("#duration").fill(str(duration))
            page.locator("#apply-acquisition").click()
            expect(page.locator("#start")).to_be_enabled()
            self.action("start", page.locator("#start").click)

    def save_current(self):
        if self.state()["device"] == "time_mca":
            return pals.PalsBrowserTests.save_current(self)
        state = self.action("commit_snapshot_group", lambda: fixtures.measurement_operation(self.page, "save"))
        return state["snapshots"][-1]["id"]

    def test_rotating_telescope_and_lifetime_reference_with_independent_gates(self):
        page = self.page
        self.enter("muon")
        apparatus = page.locator("#apparatus")
        expect(apparatus).to_have_attribute("data-plane", "muon-bench")
        self.assertEqual(self.state()["particle_flow"]["zenith_deg"], 0)
        expect(apparatus.locator("[data-muon-paddle]")).to_have_count(2)
        stopper = apparatus.locator("[data-muon-stopper]").get_attribute("transform")
        self.set_part("telescope", {"zenith_deg": 60})
        expect(apparatus.locator("[data-zenith-deg]")).to_have_attribute("transform", "rotate(60)")
        self.assertEqual(apparatus.locator("[data-muon-stopper]").get_attribute("transform"), stopper)
        self.screenshot("muon-telescope-60")

        self.set_part("timing", {"lifetime_mode": 2, "reference_delay_us": 2})
        expect(apparatus.locator("[data-part=timing]")).to_contain_text("定时参考")
        state = self.set_output("muon_time")
        self.assertEqual(state["output_enabled"], {"muon_time": True, "muon_angles": False})
        expect(apparatus.locator('[data-wire=counter]')).to_have_attribute("data-powered", "false")
        expect(apparatus.locator('[data-wire=time_mca]')).to_have_attribute("data-powered", "true")
        self.instrument_from_apparatus("time_mca")
        self.timed(10)
        self.now += 10
        expect(page.locator("#gate-status")).to_have_attribute("data-running", "false")
        first = self.roi(50, 72)["centroid"]

        self.set_part("timing", {"reference_delay_us": 10})
        self.instrument_from_apparatus("time_mca")
        self.timed(10)
        self.now += 10
        expect(page.locator("#gate-status")).to_have_attribute("data-running", "false")
        second = self.roi(250, 272)["centroid"]
        self.assertAlmostEqual(second-first, 200, delta=.3)
        page.locator(".calibration-tools summary").click()
        expect(page.locator(".calibration-tools summary")).to_have_text("两点时间刻度")
        for key, value in zip(("c1", "e1", "c2", "e2"), (first, 2, second, 10)):
            page.locator(f"#calibrate [name={key}]").fill(str(value))
        cal = self.action("calibrate", page.get_by_role("button", name="应用刻度").click)["calibration"]
        self.assertEqual((cal["unit"], cal["conditions"]), ("µs", {}))
        page.locator("#save-calibration").click()
        page.locator("#calibration-name").fill("MUON 提示参考时间刻度")
        self.action("cache_calibration", page.locator("#calibration-save-confirm").click)
        self.action("analysis", page.locator("#energy").check)
        expect(page.locator("#plot")).to_have_attribute(
            "aria-label", "道谱，显示 0 至 511 道。横轴为时间 / µs。可在谱分析中输入选区道号。")
        self.screenshot("muon-time-calibrated")

        self.set_part("timing", {"lifetime_mode": 0, "acceptance_us": 8})
        self.set_output("muon_angles")
        self.instrument_from_apparatus("time_mca")
        self.timed(5)
        self.instrument_from_apparatus("counter")
        self.timed(3)
        self.assertEqual(self.state()["gates"], {"time_mca": True, "counter": True})
        self.now += 5
        observations = {}
        for device, duration in (("counter", 3), ("time_mca", 5)):
            self.instrument_from_apparatus(device)
            state = self.state()
            self.assertFalse(any(state["gates"].values()))
            self.assertEqual(state["instrument"]["exposure_s"], duration)
            self.assertGreater(sum(state["instrument"]["counts"]), 0)
            if device == "time_mca":
                self.assertEqual(state["calibration"], cal)
                self.assertFalse(any(state["instrument"]["counts"][212:]))
            snap = self.save_current()
            identity = next(row["item_id"] for row in self.state()["snapshots"] if row["id"] == snap)
            observations[device] = identity, state["instrument"]["counts"], duration

        page.locator("[data-page=records]").click()
        for device, (identity, counts, duration) in observations.items():
            row = page.locator(f'[data-key="r/{identity}"]')
            row.locator("input").check()
            for fmt in ("csv", "json"):
                row.locator("select").select_option(fmt)
                with page.expect_download() as download:
                    page.locator("#export").click()
                path = Path(self.folder.name, f"{device}.{fmt}")
                download.value.save_as(path)
                decoded = decode_measurement(path.read_bytes(), EXPERIMENT, device)
                self.assertEqual(list(decoded.snapshot.counts), counts)
                self.assertEqual(decoded.snapshot.exposure_s, duration)
                self.assertEqual(decoded.snapshot.windows[0].parts[0].settings["zenith_deg"], 60)
            row.locator("input").uncheck()

        archive = fixtures.save_and_exit(self, "MUON-browser.nuclemu")
        restored = reopen_session(load_package(archive), EXPERIMENT)
        for snapshot in restored.snapshots:
            self.assertEqual(list(snapshot.counts), observations[snapshot.device][1])
        fixtures.open_package(self, archive)
        self.assertFalse(any(self.state()["gates"].values()))
        self.assertFalse(any(self.state()["output_enabled"].values()))
        page.locator("[data-page=materials]").click()
        reader = page.locator("#student-page-body")
        expect(reader.locator("h2").first).to_have_text("实验简介与目的")
        expect(reader).to_contain_text("实际曝光")
        expect(reader).to_contain_text("绝对通量")
        self.assertNotIn("2.1969811", reader.inner_text())
        self.screenshot("muon-student-reader")
