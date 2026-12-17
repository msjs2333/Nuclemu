"""Desktop silver activation, physical clock, raw windows and saved records."""

import json
from pathlib import Path
import unittest

from nuclemu.exchange import decode_measurement, load_item, load_package, reopen_session
from nuclemu.experiments.activation import EXPERIMENT, OUTPUT, RESPONSE
import test_catalog_records_browser as fixtures
import test_relativistic_browser as rel
import test_spectrum_workspace_browser as spectrum

if fixtures.sync_playwright:
    from playwright.sync_api import expect


@unittest.skipUnless(fixtures.sync_playwright, "Install Playwright to run desktop checks")
class ActivationBrowserTests(unittest.TestCase):
    setUp = fixtures.CatalogRecordsBrowserTests.setUp
    stop_server = fixtures.CatalogRecordsBrowserTests.stop_server
    enter = fixtures.CatalogRecordsBrowserTests.enter
    screenshot = fixtures.CatalogRecordsBrowserTests.screenshot
    state = spectrum.SpectrumWorkspaceBrowserTests.state
    set_part = spectrum.SpectrumWorkspaceBrowserTests.set_part
    action = rel.RelativisticBrowserTests.action

    def save_counter(self, title):
        self.page.locator("#save-current").click()
        self.page.locator("#measurement-name").fill(title)
        state = self.action("commit_snapshot_group", self.page.locator("#measurement-save-confirm").click)
        return state["snapshots"][-1]["item_id"]

    def phase(self, value):
        expect(self.page.locator("#apparatus [data-phase]")).to_have_attribute("data-phase", value)
        self.assertEqual(self.state()["particle_flow"]["phase"], value)

    def test_phases_cover_public_state_and_reader(self):
        page = self.page
        card = page.locator(".course").filter(has=page.locator("[data-experiment=activation]"))
        cover = card.locator(".illustration img")
        expect(card.locator("h3")).to_have_text("活化与半衰期")
        expect(cover).to_have_attribute("src", "/cover-activation-half-life.webp")
        self.assertEqual(cover.evaluate("async img => { await img.decode(); return [img.naturalWidth, img.naturalHeight] }"),
                         [960, 600])
        self.screenshot("ahl-course-catalogue")
        self.enter("activation")
        self.phase("removed")
        expect(page.locator("#apparatus [data-part]")).to_have_count(4)
        expect(page.locator("#apparatus [data-wire]")).to_have_count(1)
        self.set_part("sample", {"sample": 2, "position": 1})
        self.phase("irradiating")
        self.screenshot("ahl-irradiation")
        page.locator("#menu-simulation").click()
        self.action("pause", page.locator("#pause-world").click)
        self.now += 40
        self.assertEqual(self.state()["time_s"], 0)
        expect(page.locator("#lab-clock")).to_contain_text("已暂停")
        self.action("pause", page.locator("#pause-world").click)
        self.now += 120
        self.phase("irradiated")
        self.set_part("sample", {"position": 2})
        self.phase("transferring")
        self.screenshot("ahl-transfer")
        self.now += 3
        self.phase("waiting")
        self.screenshot("ahl-waiting")
        self.now += 2
        self.phase("ready")
        self.screenshot("ahl-counting-station")
        state = self.state()
        self.assertEqual(state["particle_flow"], {
            "kind": "activation", "sample": 2, "position": 2, "phase": "ready",
            "path": ["sample", "detector"], "phase_remaining_s": 0,
            "irradiation_end_s": 120, "cooling_s": 5,
        })
        self.assertNotIn(RESPONSE, json.dumps(state))
        self.assertRegex(state["definition"]["outputs"][0]["response"], r"^sha256:[0-9a-f]{64}$")
        page.locator("#show-connections").click()
        expect(page.locator("#connections .markdown-body")).to_contain_text("GM")
        self.screenshot("ahl-connections")
        page.keyboard.press("Escape")
        page.locator("[data-page=materials]").click()
        reader = page.locator("#student-page-body")
        expect(reader.locator("h2").first).to_have_text("实验简介与目的")
        expect(reader.locator("table").first).to_be_visible()
        expect(reader).to_contain_text("计数就绪")
        for private in ("24.6 s", "142.92 s", "2.4 s⁻¹", "SATURATION"):
            self.assertNotIn(private, reader.inner_text())
        self.screenshot("ahl-student-reader")
        self.set_part("sample", {"sample": 1, "position": 0})
        pending = self.state()["unsaved"]
        self.assertFalse(pending["settings"])
        self.assertTrue(pending["physical_progress"])

    def test_reopened_irradiation_progress_warns_and_is_saved_from_exit(self):
        page = self.page
        self.enter("activation")
        self.set_part("sample", {"sample": 2, "position": 1})
        self.now += 4
        page.locator("#menu-file").click()
        with page.expect_download() as download:
            page.locator("#save").click()
        path = Path(self.folder.name, "AHL-irradiating.nuclemu")
        download.value.save_as(path)
        self.assertEqual(reopen_session(load_package(path), EXPERIMENT).time_s, 4)
        page.locator("#menu-file").click()
        page.locator("#leave").click()
        page.locator("#discard").click()
        fixtures.open_package(self, path)
        state = self.state()
        self.assertEqual(state["particle_flow"]["phase_remaining_s"], 116)
        self.assertFalse(state["dirty"])
        page.locator("#menu-simulation").click()
        self.action("pause", page.locator("#pause-world").click)
        page.locator("#menu-simulation").click()
        self.now += 116
        self.assertEqual(self.state()["time_s"], 4)
        page.locator("#menu-file").click()
        page.locator("#leave").click()
        notice = page.locator("#confirm").get_by_text("尚有未保存的样品进度", exact=False)
        expect(notice).to_have_count(0)
        page.locator("#cancel").click()
        page.locator("#menu-simulation").click()
        self.action("pause", page.locator("#pause-world").click)
        self.now += 116
        state = self.state()
        self.assertEqual(state["particle_flow"]["phase"], "irradiated")
        self.assertEqual(state["gates"], {"counter": False})
        self.assertEqual(state["output_enabled"], {OUTPUT: False})
        self.assertFalse(state["unsaved"]["settings"])
        self.assertFalse(state["unsaved"]["measurements"])
        self.assertTrue(state["unsaved"]["physical_progress"])
        page.locator("#menu-file").click()
        page.locator("#leave").click()
        expect(notice).to_be_visible()
        expect(page.locator("#exit-message")).to_have_count(0)
        self.screenshot("ahl-reopened-unsaved-progress")
        with page.expect_download() as download:
            page.locator("#save-exit").click()
        advanced = Path(self.folder.name, "AHL-irradiated.nuclemu")
        download.value.save_as(advanced)
        self.assertTrue(self.state()["unsaved"]["physical_progress"])
        page.locator("#exit-after-download").click()
        fixtures.open_package(self, advanced)
        state = self.state()
        self.assertEqual(state["time_s"], 120)
        self.assertEqual(state["particle_flow"]["phase"], "irradiated")
        self.assertFalse(state["dirty"])

    def test_background_closed_gate_gap_package_and_channel_zero_exchange(self):
        page = self.page
        self.enter("activation")
        self.action("output", page.locator(f"#output-{OUTPUT}").check)
        fixtures.start_collection(self, 20)
        self.now += 20
        expect(page.locator("#stop")).to_be_disabled()
        background_id = self.save_counter("独立本底")
        self.set_part("sample", {"sample": 2, "position": 1})
        self.now += 120
        self.set_part("sample", {"position": 2})
        self.now += 5
        fixtures.start_collection(self, 12)
        self.now += 4
        self.action("stop", page.locator("#stop").click)
        self.assertEqual(self.state()["instrument"]["exposure_s"], 4)
        self.now += 9
        self.assertEqual(self.state()["particle_flow"]["cooling_s"], 18)
        expect(page.locator("#start")).to_have_text("继续采集")
        self.action("start", page.locator("#start").click)
        self.now += 8
        expect(page.locator("#stop")).to_be_disabled()
        rows = page.locator(".window-ledger tbody tr")
        expect(rows).to_have_count(2)
        expect(rows.first.locator("td").last).to_contain_text("145–149")
        expect(rows.first.locator("td").last).to_contain_text("158–164")
        self.screenshot("ahl-physical-window-gap")
        sample_id = self.save_counter("天然银箔")
        page.locator("[data-page=records]").click()
        record = page.locator(f'[data-key="r/{sample_id}"]')
        record.locator("input").check()
        exchanges = []
        for extension in ("csv", "json"):
            record.locator("select").select_option(extension)
            with page.expect_download() as download:
                page.locator("#export").click()
            path = Path(self.folder.name, f"AHL-windows.{extension}")
            download.value.save_as(path)
            exchanges.append(decode_measurement(load_item(path), EXPERIMENT, "counter").snapshot)
        self.assertEqual(exchanges[0].windows, exchanges[1].windows)
        self.assertEqual(exchanges[0].exposure_s, 12)
        self.assertEqual([len(window.counts) for window in exchanges[0].windows], [1, 1])
        with page.expect_download() as download:
            page.locator("#download-experiment").click()
        path = Path(self.folder.name, "AHL-session.nuclemu")
        download.value.save_as(path)
        doc = load_package(path)
        reopened = reopen_session(doc, EXPERIMENT)
        self.assertEqual({row["id"] for row in doc["items"]}, {background_id, sample_id})
        self.assertEqual(reopened.snapshots[-1].windows, exchanges[0].windows)
        page.locator("#menu-file").click()
        page.locator("#leave").click()
        page.locator("#discard").click()
        expect(page.locator("#catalog")).to_be_visible()
        fixtures.open_package(self, path)
        state = self.state()
        self.assertEqual(state["gates"], {"counter": False})
        self.assertEqual(state["output_enabled"], {OUTPUT: False})
        self.assertEqual(state["particle_flow"]["phase"], "ready")
        self.assertEqual(state["time_s"], 166)
        self.screenshot("ahl-reopened")
