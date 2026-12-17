"""PALS desktop apparatus, prompt calibration and portable spectra."""

from pathlib import Path
import unittest

from nuclemu.catalog import discover
from nuclemu.exchange import decode_measurement, load_package
import test_catalog_records_browser as fixtures
import test_compton_browser as compton
import test_spectrum_workspace_browser as spectrum

if fixtures.sync_playwright:
    from playwright.sync_api import expect


@unittest.skipUnless(fixtures.sync_playwright, "Install Playwright to run desktop checks")
class PalsBrowserTests(unittest.TestCase):
    setUp = fixtures.CatalogRecordsBrowserTests.setUp
    stop_server = fixtures.CatalogRecordsBrowserTests.stop_server
    enter = fixtures.CatalogRecordsBrowserTests.enter
    screenshot = fixtures.CatalogRecordsBrowserTests.screenshot
    state = spectrum.SpectrumWorkspaceBrowserTests.state
    set_part = spectrum.SpectrumWorkspaceBrowserTests.set_part
    analysis = spectrum.SpectrumWorkspaceBrowserTests.analysis
    roi = spectrum.SpectrumWorkspaceBrowserTests.roi
    save_current = spectrum.SpectrumWorkspaceBrowserTests.save_current
    action = compton.ComptonBrowserTests.action

    def configure(self, **settings):
        self.set_part("source", settings)

    def instrument_from_apparatus(self, device):
        self.page.locator("[data-page=setup]").click()
        self.page.locator(f"[data-part={device}]").click()
        self.page.locator("#open-instrument").click()
        expect(self.page.locator(f"[data-instrument={device}]")).to_have_attribute("aria-current", "true")

    def select_instrument(self, device):
        self.action("device", self.page.locator(f"[data-instrument={device}]").click)

    def output(self, enabled):
        self.page.locator("[data-page=setup]").click()
        self.page.locator("#operation-tab").click()
        switch = self.page.locator("#output-pals_time")
        state = self.action("output", lambda: switch.set_checked(enabled))
        self.assertEqual(state["output_enabled"], {"pals_start": enabled, "pals_stop": enabled, "pals_time": enabled})

    def collect_prompt(self, delay, window):
        self.configure(source_mode=2, reference_delay_ns=delay)
        self.instrument_from_apparatus("time_mca")
        self.start_collection(10)
        self.now += 10
        expect(self.page.locator("#gate-status")).to_have_attribute("data-running", "false")
        return self.roi(*window)["centroid"]

    def start_collection(self, seconds):
        self.page.locator("#acquisition-tool-tab").click()
        fixtures.start_collection(self, seconds)

    def test_coincidence_apparatus_cover_and_reader(self):
        page = self.page
        card = page.locator(".course").filter(has=page.locator("[data-experiment=pals]"))
        cover = card.locator(".illustration img")
        expect(cover).to_have_attribute("src", "/cover-positron-annihilation-lifetime.webp")
        self.assertEqual(cover.evaluate("async image => {await image.decode(); return [image.naturalWidth, image.naturalHeight, getComputedStyle(image).objectFit]}"), [960, 600, "contain"])
        self.enter("pals")
        setup = page.locator("#apparatus")
        expect(setup).to_have_attribute("data-plane", "coincidence-plane")
        self.assertEqual(self.state()["particle_flow"], {
            "kind": "pals", "path": [], "source_mode": 0, "sample": 0,
        })
        expect(setup.locator("[data-radiation]")).to_have_count(0)
        expect(setup.locator("[data-reference]")).to_have_count(0)
        self.configure(source_mode=1, sample=2, start_half_width_kev=80, stop_half_width_kev=45)
        self.assertEqual(self.state()["particle_flow"], {
            "kind": "pals", "path": ["source", "start_detector", "stop_detector"], "source_mode": 1, "sample": 2,
        })
        expect(setup.locator("[data-sample='2']")).to_be_visible()
        expect(setup.locator("[data-reference]")).to_have_count(0)
        rays = setup.locator("[data-radiation]").evaluate_all(
            "paths => paths.map(path => path.getAttribute('d').split('L'))")
        self.assertEqual(len(rays), 2)
        self.assertEqual(rays[0][0], rays[1][0])
        self.assertNotEqual(rays[0][1], rays[1][1])
        self.output(True)
        expect(setup.locator('[data-wire][data-powered="true"]')).to_have_count(3)
        self.screenshot("pals-dual-arm-apparatus")
        self.configure(source_mode=2)
        self.assertEqual(self.state()["particle_flow"], {
            "kind": "pals", "path": ["source", "start_detector", "stop_detector"], "source_mode": 2, "sample": 2,
        })
        expect(setup.locator("[data-radiation]")).to_have_count(0)
        expect(setup.locator("[data-sample]")).to_have_count(0)
        expect(setup.locator("[data-reference]")).to_have_count(2)
        reference = setup.locator("[data-reference]").evaluate_all(
            "paths => paths.map(path => path.getAttribute('d').split('L'))")
        self.assertEqual(reference, rays)
        expect(setup.locator("[data-part=source]")).to_contain_text("提示参考")
        self.set_part("timing", {"reference_delay_ns": 4})
        expect(setup.locator("[data-part=timing]")).to_contain_text("4 ns 延迟")
        self.screenshot("pals-prompt-reference-apparatus")
        page.locator("#show-connections").click()
        overview = page.locator("#connections .markdown-body")
        expect(overview).to_contain_text("共同参考脉冲发生器")
        expect(overview).to_contain_text("定时链路施加停止参考延迟")
        page.locator("#close-connections").click()

        page.locator("[data-page=materials]").click()
        reader = page.locator("#student-page-body")
        expect(reader.locator("h2").first).to_have_text("实验简介与目的")
        for term in ("起始臂能谱仪", "停止臂能谱仪", "两点线性时间刻度", "负时间侧带",
                     "非辐射双臂参考信号", "有效寿命估计值", "不要求逐道整数相等"):
            expect(reader).to_contain_text(term)
        aluminum = reader.locator("li").filter(has_text="短寿命样品（如铝）")
        expect(aluminum).to_contain_text("单独交付铝的有效寿命估计值")
        expect(aluminum).to_contain_text("必须结合实测快定时提示响应做高斯-指数卷积拟合")
        for private in ("24000", "0.165 ns", "0.380 ns", "_TRUE_PAIR_RATE", "_SAMPLE_LIFETIMES_NS"):
            self.assertNotIn(private, reader.inner_text())
        self.assertEqual(page.evaluate("document.documentElement.scrollWidth"), 1366)
        self.screenshot("pals-reader")

    def test_wide_gate_labels_clear_timing_box_at_desktop_scales(self):
        page = self.page
        self.enter("pals")
        self.configure(source_mode=2)
        self.set_part("timing", {"reference_delay_ns": 4})
        setup = page.locator("#apparatus")
        expect(setup.locator("[data-part=start_gate] small")).to_have_text("1275 ± 1536 keV")
        expect(setup.locator("[data-part=stop_gate] small")).to_have_text("511 ± 1536 keV")
        expect(setup.locator("[data-part=timing] small")).to_contain_text("4 ns 延迟")
        page.evaluate("document.fonts.ready")
        for width, height in ((1366, 768), (1093, 614)):
            with self.subTest(width=width, height=height):
                page.set_viewport_size({"width": width, "height": height})
                gaps = setup.evaluate("""scene => {
                    const part = id => scene.querySelector(`[data-part="${id}"]`);
                    const box = id => part(id).querySelector('.hit').getBoundingClientRect();
                    const text = (id, selector) => {
                        const range = document.createRange();
                        range.selectNodeContents(part(id).querySelector(selector));
                        return range.getBoundingClientRect();
                    };
                    const timing = box('timing');
                    return {
                        startToTiming: timing.left - text('start_gate', 'small').right,
                        stopToTiming: timing.left - text('stop_gate', 'small').right,
                        startToOwnFrame: text('start_gate', '.part-caption').top - box('start_gate').bottom,
                        stopToOwnFrame: text('stop_gate', '.part-caption').top - box('stop_gate').bottom,
                        timingToOwnFrame: text('timing', '.part-caption').top - timing.bottom,
                        timingToStopFrame: text('timing', '.part-caption').left - box('stop_gate').right,
                    };
                }""")
                # Leave room for the SVG stroke outside each device box.
                self.assertGreaterEqual(min(gaps.values()), 5, gaps)
                self.screenshot(f"pals-wide-gate-labels-{width}")

    def test_time_scale_independent_gates_export_and_reopen(self):
        page = self.page
        self.enter("pals")
        self.output(True)
        early = self.collect_prompt(0, (100, 155))
        delayed = self.collect_prompt(4, (260, 315))
        self.assertAlmostEqual(delayed - early, 160, delta=.3)

        page.locator(".calibration-tools summary").click()
        expect(page.locator(".calibration-tools summary")).to_have_text("两点时间刻度")
        for name, value in zip(("c1", "e1", "c2", "e2"), (early, 0, delayed, 4)):
            page.locator(f"#calibrate [name={name}]").fill(str(value))
        calibration = self.action("calibrate", page.get_by_role("button", name="应用刻度").click)["calibration"]
        self.assertEqual((calibration["quantity"], calibration["unit"], calibration["conditions"]), ("time", "ns", {}))
        page.locator("#save-calibration").click()
        page.locator("#calibration-name").fill("提示参考时间刻度")
        self.action("cache_calibration", page.locator("#calibration-save-confirm").click)
        expect(page.locator("#calibration-save-dialog")).to_be_hidden()
        self.action("analysis", page.locator("#energy").check)
        expect(page.locator("#plot")).to_have_attribute("aria-label", "道谱，显示 0 至 1023 道。横轴为时间 / ns。可在谱分析中输入选区道号。")
        self.screenshot("pals-prompt-time-calibrated")

        self.configure(source_mode=1, sample=2, timing_profile=1, start_half_width_kev=80, stop_half_width_kev=45)
        self.instrument_from_apparatus("time_mca")
        self.start_collection(5)
        self.select_instrument("start_mca")
        self.start_collection(4)
        self.select_instrument("stop_mca")
        self.start_collection(3)
        state = self.state()
        self.assertEqual(state["gates"], {"start_mca": True, "stop_mca": True, "time_mca": True})
        self.assertIsNone(state["calibration"])
        self.now += 5
        expect(page.locator("#gate-status")).to_have_attribute("data-running", "false")
        observations = {}
        for device, exposure in (("start_mca", 4), ("stop_mca", 3), ("time_mca", 5)):
            if self.state()["device"] != device:
                self.select_instrument(device)
            expected = calibration if device == "time_mca" else None
            state = self.state()
            self.assertEqual(state["calibration"], expected)
            self.assertEqual(state["instrument"]["exposure_s"], exposure)
            counts = state["instrument"]["counts"]
            self.assertGreater(sum(counts), 0)
            snapshot = self.save_current()
            identity = next(row["item_id"] for row in self.state()["snapshots"] if row["id"] == snapshot)
            observations[device] = identity, counts, exposure, expected

        page.locator("[data-page=records]").click()
        definition = discover()["pals"]
        for device, (identity, counts, exposure, expected) in observations.items():
            row = page.locator(f'[data-key="r/{identity}"]')
            row.locator("input").check()
            for fmt in ("csv", "json"):
                row.locator("select").select_option(fmt)
                with page.expect_download() as download:
                    page.locator("#export").click()
                path = Path(self.folder.name, f"{device}.{fmt}")
                download.value.save_as(path)
                data = decode_measurement(path.read_bytes(), definition, device)
                self.assertEqual(list(data.snapshot.counts), counts)
                self.assertEqual(data.snapshot.exposure_s, exposure)
                self.assertEqual(data.calibration.document() if data.calibration else None, expected)
            row.locator("input").uncheck()

        package = fixtures.save_and_exit(self, "PALS-browser.nuclemu")
        self.assertEqual(load_package(package)["definition"]["short_code"], "PALS")
        fixtures.open_package(self, package)
        self.assertFalse(any(self.state()["gates"].values()))
        self.assertFalse(any(self.state()["output_enabled"].values()))
        page.locator("[data-page=instrument]").click()
        self.analysis()
        for device, (identity, counts, exposure, expected) in observations.items():
            if self.state()["device"] != device:
                self.select_instrument(device)
            result = self.action("select", lambda: page.locator("#sample").select_option(identity))
            self.assertEqual(result["selected_observation"]["counts"], counts)
            self.assertEqual(result["selected_observation"]["exposure_s"], exposure)
            self.assertEqual(result["calibration"], expected)
        self.screenshot("pals-portable-time-spectrum")
