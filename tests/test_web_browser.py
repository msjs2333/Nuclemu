"""Optional browser regression for a course supplied through --path."""

import os
from pathlib import Path
from tempfile import TemporaryDirectory
from threading import Thread
import unittest
from types import SimpleNamespace

from nuclemu.web import make_server

import test_catalog_records_browser as fixtures

try:
    from playwright.sync_api import expect, sync_playwright
except ImportError:
    sync_playwright = None


EXTERNAL = """
from nuclemu.core import Device, Experiment, Parameter, SignalOutput

def readings(settings, start, end, rng):
    return {"left": [int(end) - int(start)], "right": [int(9 * end) - int(9 * start)]}

EXPERIMENT = Experiment("parallel", "双计数器", "同时读取两台仪器",
    (Parameter("foil", "箔片", "", 0, 0, 8, True),),
    (Device("left", "counter", "左计数器", input="left"),
     Device("right", "counter", "右计数器", input="right")),
    readings, outputs=(SignalOutput("left", "左输入"), SignalOutput("right", "右输入")))
"""


@unittest.skipUnless(sync_playwright, "Install Playwright and Chromium to run the browser test")
class BrowserPluginTests(unittest.TestCase):
    def test_two_external_instruments_keep_distinct_readings_after_reopening(self):
        with TemporaryDirectory() as folder, sync_playwright() as playwright:
            executable = Path(os.environ.get("NUCLEMU_TEST_BROWSER", playwright.chromium.executable_path))
            if not executable.is_file():
                self.skipTest("Install Playwright Chromium or set NUCLEMU_TEST_BROWSER to a Chromium browser")
            Path(folder, "parallel.py").write_text(EXTERNAL, encoding="utf-8")
            now = 0.0
            with make_server([folder], directory=folder, clock=lambda: now) as server:
                worker = Thread(target=server.serve_forever, kwargs={"poll_interval": .02})
                worker.start()
                try:
                    with playwright.chromium.launch(executable_path=executable) as browser:
                        page = browser.new_page(viewport={"width": 1366, "height": 768}, accept_downloads=True)
                        url = f"http://127.0.0.1:{server.server_port}"
                        lab = SimpleNamespace(page=page, url=url, folder=SimpleNamespace(name=folder),
                                              assertTrue=self.assertTrue)
                        page.goto(url)
                        course = page.locator("article").filter(has_text="双计数器")
                        course.get_by_role("button", name="进入实验").click()
                        expect(page.locator("header h1")).to_have_text("双计数器")
                        expect(page.get_by_text("A Virtual Nuclear Physics Lab", exact=True)).to_have_count(0)
                        instrument = page.locator('[data-part]').filter(has_text='右计数器')
                        instrument.focus()
                        instrument.press("Enter")
                        expect(page.locator('#component h2')).to_have_text('右计数器')
                        page.locator('#open-instrument').focus()
                        page.locator('#open-instrument').press('Enter')
                        expect(page.locator("#device")).to_have_value("right")
                        expect(page.locator("#device")).to_be_focused()
                        page.locator('#mode').select_option('timed')
                        expect(page.locator("#duration")).to_be_visible()
                        page.locator("#menu-simulation").click()
                        page.keyboard.press("Escape")
                        expect(page.locator("#menu-simulation")).to_be_focused()
                        for device, counts in (("right", 9), ("left", 1)):
                            fixtures.select_counter(page, device)
                            fixtures.start_collection(lab, 1)
                            state = page.request.get(url + '/api/state').json()
                            self.assertEqual(state['gates'], {key: key == device for key in ('left', 'right')})
                            now += 1
                            expect(page.locator("#stop")).to_be_disabled()
                            expect(page.locator("#current-readout")).to_have_text(f"{counts} 次")
                            expect(page.locator('#exposure')).to_have_text('1 s')
                            fixtures.measurement_operation(page, "save")
                        path = fixtures.save_and_exit(lab, "parallel.nuclemu")
                        fixtures.open_package(lab, path)
                        page.locator("[data-page=instrument]").click()
                        for device, counts in (("left", 1), ("right", 9)):
                            fixtures.select_counter(page, device)
                            expect(page.locator('#exposure')).to_have_text('0 s')
                            fixtures.measurement_operation(page, "cache")
                            expect(page.locator('#measurement-choice option')).to_have_count(1)
                            page.locator("#measurement-confirm").click()
                            expect(page.locator('#measurement-load')).not_to_be_visible()
                            expect(page.locator("#current-readout")).to_have_text(f"{counts} 次")
                            expect(page.locator('#exposure')).to_have_text('1 s')
                finally:
                    server.shutdown()
                    worker.join()
