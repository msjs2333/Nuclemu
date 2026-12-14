"""PR review regressions for joining pages and preserving visible operation targets."""

import json
from pathlib import Path
import unittest
from uuid import UUID

import test_catalog_records_browser as fixtures
from nuclemu.catalog import discover
from nuclemu.exchange import load_package

if fixtures.sync_playwright:
    from playwright.sync_api import expect


SPECTRA = """
from nuclemu.core import Axis, Device, Experiment, Parameter, SignalOutput
def measure(settings, start, end, rng):
    return {'left': [0, 4, 0, 0], 'right': [0, 0, 6, 0]}
EXPERIMENT = Experiment('spectra-review', '两台谱仪', '核对刻度目标',
    (Parameter('gain', '增益', '', 1, 1, 4, True),),
    (Device('left', 'spectrum', '左谱仪', 4, ('gain',), input='left', axis=Axis('energy', 'MeV')),
     Device('right', 'spectrum', '右谱仪', 4, ('gain',), input='right', axis=Axis('energy', 'MeV'))), measure,
    outputs=(SignalOutput('left', '左输入', channels=4), SignalOutput('right', '右输入', channels=4)))
"""


@unittest.skipUnless(fixtures.sync_playwright, "Install Playwright to run browser checks")
class WebReviewBrowserTests(unittest.TestCase):
    setUp = fixtures.CatalogRecordsBrowserTests.setUp
    stop_server = fixtures.CatalogRecordsBrowserTests.stop_server
    screenshot = fixtures.CatalogRecordsBrowserTests.screenshot
    enter = fixtures.CatalogRecordsBrowserTests.enter
    collect = fixtures.CatalogRecordsBrowserTests.collect

    def peer(self):
        page = self.browser.new_page(viewport={"width": 1366, "height": 768})
        self.addCleanup(page.close)
        page.goto(self.url)
        expect(page.locator("#catalog")).to_be_visible()
        return page

    def state(self):
        return self.page.request.get(self.url + "/api/state").json()

    def exit_dialog(self, page):
        page.locator("#menu-file").click()
        page.locator("#leave").click()
        expect(page.locator("#confirm")).to_be_visible()

    def analysis_tab(self, page=None):
        (page or self.page).get_by_role('tab', name='谱分析', exact=True).click()

    def start(self, seconds):
        fixtures.start_collection(self, seconds)

    @staticmethod
    def hold_poll(page, snapshot):
        # Freeze only this page's displayed snapshot, leaving actual operations and
        # the explicit stale-confirmation refresh free to reach the real server.
        active = [True]
        def route(request):
            if "product_cursor=" in request.request.url and active[0]:
                request.fulfill(json=snapshot)
            else:
                active[0] = False
                request.continue_()
        page.route("**/api/state?*", route)
        return lambda: (active.__setitem__(0, False), page.unroute("**/api/state?*", route))

    def test_two_catalogues_join_same_live_session_but_not_other_experiments(self):
        peer, other = self.peer(), self.peer()
        self.enter("alpha")
        self.collect(1.25)
        self.start(10)
        self.now += .5
        before = self.state()
        peer.locator("[data-experiment='alpha']").click()
        expect(peer.locator("#workspace")).to_be_visible()
        expect(peer.locator("#lab-title")).to_be_focused()
        joined = self.state()
        self.assertEqual(joined["id"], before["id"])
        self.assertEqual(joined["product"], before["product"])
        self.assertTrue(joined["running"])
        self.assertEqual(joined["remaining_s"], 9.5)
        expect(peer.locator("#recovered")).to_have_count(0)
        other.locator("[data-experiment='beta']").click()
        expect(other.locator("#error")).to_be_visible()
        expect(other.locator("#catalog")).to_be_visible()
        self.assertEqual(self.state()["id"], before["id"])
        self.page.reload()
        expect(self.page.locator("#stop")).to_be_enabled()
        self.assertEqual(self.state()["id"], before["id"])

    def test_download_failure_keeps_confirmation_for_retry(self):
        self.enter('alpha')
        self.start(10)
        self.now = 1.5
        expect(self.page.locator('#exposure')).to_have_text('1.5 s')
        self.exit_dialog(self.page)
        before = self.state()
        self.page.route('**/api/download', lambda route: route.fulfill(
            status=500, json={'error': 'browser review save failure'}))
        self.page.locator('#save-exit').click()
        expect(self.page.locator('#exit-error')).to_contain_text('save failure')
        self.now = 2
        after = self.state()
        for key in ('confirmation_id', 'frozen', 'running', 'remaining_s', 'product'):
            self.assertEqual(after[key], before[key], key)
        self.page.unroute('**/api/download')
        with self.page.expect_download() as pending:
            self.page.locator('#save-exit').click()
        path = Path(self.folder.name, 'retry.nuclemu')
        pending.value.save_as(path)
        self.assertEqual(load_package(path)['rounds'][0]['exposure_s'], 1.5)
        self.page.locator('#exit-after-download').click()
        expect(self.page.locator("[data-experiment='alpha']")).to_be_focused()
        self.assertIsNone(self.state())

    def test_visible_old_confirmation_does_not_adopt_a_new_round_from_polling(self):
        peer = self.peer()
        self.enter("alpha")
        peer.locator("[data-experiment='alpha']").click()
        expect(peer.locator("#workspace")).to_be_visible()
        self.start(10)
        self.exit_dialog(self.page)
        expect(peer.locator("#confirm")).to_be_visible()
        first = self.state()
        release = self.hold_poll(peer, first)
        self.page.locator("#cancel").click()
        expect(self.page.locator("#confirm")).not_to_be_visible()
        self.exit_dialog(self.page)
        second = self.state()
        self.assertNotEqual(first["confirmation_id"], second["confirmation_id"])
        release()
        peer.wait_for_timeout(700)
        with peer.expect_request(lambda r: r.url.endswith("/api/action") and
                                 r.post_data_json.get("action") == "continue") as pending:
            peer.locator("#cancel").click()
        self.assertEqual(pending.value.post_data_json["confirmation_id"], first["confirmation_id"])
        expect(peer.locator("#error")).to_contain_text("过期")
        current = self.state()
        self.assertEqual(current["confirmation_id"], second["confirmation_id"])
        self.assertTrue(current["frozen"])
        # The page can explicitly open the current confirmation and continue safely.
        self.exit_dialog(peer)
        peer.locator("#cancel").click()
        expect(peer.locator("#confirm")).not_to_be_visible()
        self.assertFalse(self.state()["frozen"])

    def spectra(self):
        Path(self.folder.name, "spectra.py").write_text(SPECTRA, encoding="utf-8")
        self.server.app.definitions = discover([self.folder.name])
        self.page.reload()
        peer = self.peer()
        self.enter("spectra-review")
        self.collect(1)
        peer.locator("[data-experiment='spectra-review']").click()
        expect(peer.locator("#workspace")).to_be_visible()
        peer.locator("[data-page='instrument']").click()
        return peer

    def save_and_reopen_analysis(self):
        path = fixtures.save_and_exit(self, 'analysis.nuclemu')
        fixtures.open_package(self, path)
        self.page.locator("[data-page='instrument']").click()
        expect(self.page.locator("#device")).to_be_visible()

    def test_explicit_apparatus_device_click_reasserts_displayed_instrument(self):
        peer = self.spectra()
        product = self.state()['product']
        for keyboard in (False, True):
            self.page.locator("[data-page='setup']").click()
            release = self.hold_poll(self.page, self.state())
            peer.locator('#device').select_option('right')
            expect(peer.locator('#device')).to_have_value('right')
            part = self.page.locator("[data-part='device-left']")
            if keyboard:
                part.focus()
                part.press('Enter')
            else:
                part.click()
            expect(self.page.locator("#component h2")).to_have_text("左谱仪")
            expect(self.page.locator("[data-page='setup']")).to_have_attribute('aria-current', 'page')
            self.assertEqual(self.state()['device'], 'right')
            with self.page.expect_response(lambda r: r.url.endswith('/api/action') and
                                           r.request.post_data_json.get('action') == 'device') as selected:
                self.page.locator('#open-instrument').click()
            self.assertTrue(selected.value.ok)
            self.assertEqual(selected.value.request.post_data_json['device'], 'left')
            expect(self.page.locator('#device')).to_be_focused()
            expect(self.page.locator('#device')).to_have_value('left')
            release()
            expect(peer.locator('#device')).to_have_value('left')
            current = self.state()
            self.assertEqual(current['device'], 'left')
            self.analysis_tab()
            self.page.locator('#roi button').click()
            expect(self.page.locator('#roi-result')).to_contain_text('重心')
            self.assertEqual(self.state()['roi_result']['readout']['centroid'], 1)
            self.assertEqual(current['product'], product)
        self.page.locator("[data-page='setup']").click()
        self.page.route('**/api/action', lambda route: route.fulfill(
            status=400, json={'error': 'device selection failed'}))
        self.page.locator('#open-instrument').click()
        expect(self.page.locator('#error')).to_contain_text('device selection failed')
        expect(self.page.locator("[data-page='setup']")).to_have_attribute('aria-current', 'page')
        expect(self.page.locator('#setup')).to_be_visible()
        self.assertEqual(self.state()['product'], product)

    def test_counter_visible_snapshot_keeps_stale_device_target_and_window_settings(self):
        from test_web_counter_identity_browser import ordered_counter_course
        course = ordered_counter_course()
        self.server.app.definitions[course.id] = course
        self.page.reload()
        peer = self.peer()
        self.enter(course.id)
        self.collect(2)
        fixtures.measurement_operation(self.page, 'save')
        expect(self.page.locator("#snapshot-notice")).not_to_be_visible()
        peer.locator(f"[data-experiment='{course.id}']").click()
        peer.locator("[data-page='instrument']").click()
        before = self.state()
        release = self.hold_poll(self.page, before)
        peer.locator("[data-instrument=solo-instrument]").click()
        expect(peer.locator("#device")).to_have_value("solo")
        with self.page.expect_response(lambda r: r.url.endswith('/api/action') and
                r.request.post_data_json.get('action') == 'begin_snapshot_group') as pending:
            self.page.locator('#save-current').click()
        self.assertEqual(pending.value.status, 200, pending.value.text())
        self.assertEqual(pending.value.request.post_data_json['device'], before['device'])
        self.assertEqual(pending.value.request.post_data_json['component'], 'counter')
        # The peer switched views, but the displayed chassis and its rounds
        # are still valid. Never substitute the peer's instrument here.
        response = pending.value.json()
        self.assertEqual(response['device'], 'solo')
        self.assertEqual(set(response['pending_snapshot']['devices']), {'counter', 'counter_b'})
        dialog = self.page.locator('#measurement-save')
        expect(dialog).to_be_visible()
        dialog.get_by_role('button', name='取消').click()
        expect(dialog).to_be_hidden()
        after = self.state()
        self.assertEqual(after['instruments'], before['instruments'])
        self.assertEqual(after['snapshots'], before['snapshots'])
        self.assertEqual(after['product'], before['product'])
        release()
        expect(self.page.locator("#device")).to_have_value("solo")
        self.page.locator("[data-instrument=counter]").click()
        expect(self.page.locator("#device")).to_have_count(0)
        for device, window in (("counter_b", "5"), ("counter", "3")):
            field = self.page.locator("#window-size-" + device)
            field.fill(window)
            with self.page.expect_response(lambda r: r.url.endswith('/api/action') and
                    r.request.post_data_json.get('action') == 'window_config') as configured:
                field.press("Tab")
            self.assertTrue(configured.value.ok, configured.value.text())
            self.assertEqual(configured.value.request.post_data_json['device'], device)
        self.page.locator("[data-page='records']").click()
        with self.page.expect_download() as saved:
            self.page.locator("#download-experiment").click()
        path = Path(self.folder.name) / "counter-settings.nuclemu"
        saved.value.save_as(path)
        document = load_package(path)
        self.assertEqual(document['instruments']['counter']['window_s'], 3)
        self.assertEqual(document['instruments']['counter_b']['window_s'], 5)
        self.exit_dialog(self.page)
        self.page.locator("#discard").click()
        expect(self.page.locator("#catalog")).to_be_visible()
        self.page.locator("#open-package").set_input_files(path)
        expect(self.page.locator("#workspace")).to_be_visible()
        reopened = self.state()
        self.assertEqual(reopened['instruments']['counter']['window_s'], 3)
        self.assertEqual(reopened['instruments']['counter_b']['window_s'], 5)
        self.assertEqual(len(reopened['records']), 1)
        self.assertEqual({member['device'] for member in reopened['records'][0]['measurements']},
                         {'counter', 'counter_b'})

    def test_saved_spectrum_uuid_selection_survives_real_package_reopen(self):
        self.enter("alpha")
        self.page.locator("#operation-tab").click()
        self.page.locator("#component select[name='source_present']").select_option("1")
        with self.page.expect_response(lambda r: r.url.endswith('/api/action') and
                r.request.post_data_json.get('action') == 'configure') as configured:
            self.page.locator("#component form button").click()
        self.assertTrue(configured.value.ok, configured.value.text())
        self.assertEqual(self.state()['settings']['source_present'], 1)
        self.collect(1)
        fixtures.measurement_operation(self.page, 'save')
        expect(self.page.locator("#snapshot-notice")).not_to_be_visible()
        self.collect(2)
        fixtures.measurement_operation(self.page, 'save')
        expect(self.page.locator("#snapshot-notice")).not_to_be_visible()
        saved = self.state()['saved_measurements']
        self.assertEqual(len(saved), 2)
        first, second = (item['id'] for item in saved)
        self.assertNotEqual(first, second)
        self.assertEqual(str(UUID(first)), first)
        self.analysis_tab()
        self.page.locator("#sample").select_option(second)
        self.page.locator("#reference").select_option(first)
        self.page.locator("#rate").check()
        expect(self.page.locator("#sample")).to_have_value(second)
        expect(self.page.locator("#reference")).to_have_value(first)
        observations = self.state()
        self.assertEqual(observations['selected_observation']['exposure_s'], 2)
        self.assertEqual(observations['reference_observation']['exposure_s'], 1)
        self.assertGreater(sum(observations['selected_observation']['counts']), 0)
        self.assertGreater(sum(observations['reference_observation']['counts']), 0)
        self.assertNotEqual(observations['selected_observation']['counts'],
                            observations['reference_observation']['counts'])
        self.page.locator("[data-page='materials']").click()
        self.page.locator("[data-page='instrument']").click()
        expect(self.page.locator("#sample")).to_have_value(second)
        expect(self.page.locator("#rate")).to_be_checked()
        before = self.state()
        self.page.locator("[data-page='records']").click()
        with self.page.expect_download() as pending:
            self.page.locator("#download-experiment").click()
        path = Path(self.folder.name) / "spectra-uuid.nuclemu"
        pending.value.save_as(path)
        document = load_package(path)
        self.assertEqual(document['analysis']['mca']['selected'], second)
        self.assertEqual(document['analysis']['mca']['reference'], first)
        self.exit_dialog(self.page)
        self.page.locator("#discard").click()
        expect(self.page.locator("#catalog")).to_be_visible()
        self.page.locator("#open-package").set_input_files(path)
        expect(self.page.locator("#workspace")).to_be_visible()
        self.analysis_tab()
        expect(self.page.locator("#sample")).to_have_value(second)
        expect(self.page.locator("#reference")).to_have_value(first)
        expect(self.page.locator("#rate")).to_be_checked()
        reopened = self.state()
        self.assertEqual(reopened['selected_observation'], before['selected_observation'])
        self.assertEqual(reopened['reference_observation'], before['reference_observation'])
        self.screenshot("review-saved-spectrum-uuid")

    def test_saved_spectrum_selection_and_display_stay_bound_to_each_device(self):
        peer = self.spectra()

        def select_and_wait(page, selector, value, action):
            with page.expect_response(lambda r: r.url.endswith('/api/action') and
                                      r.request.post_data_json.get('action') == action) as applied:
                if value is None:
                    page.locator(selector).check()
                else:
                    page.locator(selector).select_option(value)
            self.assertTrue(applied.value.ok, applied.value.text())
            if value is not None:
                expect(page.locator(selector)).to_have_value(value)
            return applied.value.json()

        fixtures.measurement_operation(self.page, 'save')
        self.collect(2)
        fixtures.measurement_operation(self.page, 'save')
        select_and_wait(self.page, '#device', 'right', 'device')
        for seconds in (1, 2):
            self.collect(seconds)
            fixtures.measurement_operation(self.page, 'save')
        saved = self.state()['saved_measurements']
        left = [item for item in saved if item['device'] == 'left']
        right = [item for item in saved if item['device'] == 'right']
        self.assertEqual([item['exposure_s'] for item in left], [1, 2])
        self.assertEqual([item['exposure_s'] for item in right], [1, 2])
        left_ids = [item['id'] for item in left]
        right_ids = [item['id'] for item in right]
        select_and_wait(self.page, '#device', 'left', 'device')
        expect(peer.locator('#device')).to_have_value('left')
        self.analysis_tab()
        select_and_wait(self.page, '#reference', left_ids[1], 'analysis')
        release = self.hold_poll(self.page, self.state())
        switched = select_and_wait(peer, '#device', 'right', 'device')
        self.assertEqual(switched['device'], 'right')
        self.analysis_tab(peer)
        reference = select_and_wait(peer, '#reference', right_ids[1], 'analysis')
        self.assertEqual(reference['reference_item_id'], right_ids[1])
        before = json.loads(json.dumps(self.server.app.lab.analysis))
        for selector, value, action in (('#sample', left_ids[0], 'select'),
                                        ('#reference', left_ids[0], 'analysis'),
                                        ('#reference', '', 'analysis'),
                                        ('#rate', None, 'analysis')):
            with self.subTest(selector=selector, value=value):
                reference_before = self.state()['reference_item_id']
                with self.page.expect_response(lambda r: r.url.endswith('/api/action') and
                                              r.request.post_data_json.get('action') == action) as pending:
                    if value is None:
                        self.page.locator(selector).check()
                    else:
                        self.page.locator(selector).select_option(value)
                self.assertEqual(pending.value.status, 400)
                self.assertEqual(pending.value.request.post_data_json['device'], 'left')
                error = pending.value.json()['error']
                expect(self.page.locator('#error')).to_have_text(error)
                self.assertIn('设备已改变', error)
                self.assertEqual(self.server.app.lab.analysis, before)
                self.assertEqual(self.state()['reference_item_id'], reference_before)
        release()
        expect(self.page.locator("#device")).to_have_value("right")
        selected = select_and_wait(self.page, '#sample', right_ids[1], 'select')
        self.assertEqual(selected['selected_item_id'], right_ids[1])
        reference = select_and_wait(self.page, '#reference', right_ids[0], 'analysis')
        self.assertEqual(reference['reference_item_id'], right_ids[0])
        rated = select_and_wait(self.page, '#rate', None, 'analysis')
        self.assertTrue(rated['analysis']['rate_axis'])
        self.assertEqual(rated['selected_observation']['counts'], [0, 0, 12, 0])
        self.assertEqual(rated['selected_observation']['exposure_s'], 2)
        self.assertEqual(rated['reference_observation']['counts'], [0, 0, 6, 0])
        self.assertEqual(rated['reference_observation']['exposure_s'], 1)
        expect(self.page.locator('#legend span')).to_have_count(2)
        expect(self.page.locator("#sample")).to_have_value(right_ids[1])
        self.page.keyboard.press("Escape")
        select_and_wait(self.page, '#device', 'left', 'device')
        self.analysis_tab()
        selected = select_and_wait(self.page, '#sample', left_ids[0], 'select')
        self.assertEqual(selected['selected_item_id'], left_ids[0])
        expect(self.page.locator('#reference')).to_have_value(left_ids[1])
        self.page.keyboard.press("Escape")
        self.save_and_reopen_analysis()
        self.analysis_tab()
        expect(self.page.locator("#sample")).to_have_value(left_ids[0])
        expect(self.page.locator("#reference")).to_have_value(left_ids[1])
        expect(self.page.locator("#rate")).not_to_be_checked()
        self.page.keyboard.press("Escape")
        select_and_wait(self.page, '#device', 'right', 'device')
        self.analysis_tab()
        expect(self.page.locator("#sample")).to_have_value(right_ids[1])
        expect(self.page.locator("#reference")).to_have_value(right_ids[0])
        expect(self.page.locator("#rate")).to_be_checked()
        reopened = self.state()
        self.assertEqual(reopened['selected_observation'], rated['selected_observation'])
        self.assertEqual(reopened['reference_observation'], rated['reference_observation'])
        expect(self.page.locator('#legend span')).to_have_count(2)

    def fill_calibration(self):
        self.analysis_tab()
        if self.page.locator("details.calibration-tools").get_attribute("open") is None:
            self.page.locator("details.calibration-tools > summary").click()
        for name, value in (("c1", 0), ("e1", 0), ("c2", 2), ("e2", 1)):
            self.page.locator(f"[name='{name}']").fill(str(value))

    def test_stale_manual_and_drag_roi_cannot_change_another_instrument(self):
        peer = self.spectra()
        self.analysis_tab()
        self.page.locator("#first").fill("1")
        self.page.locator("#last").fill("2")
        release = self.hold_poll(self.page, self.state())
        peer.locator("#device").select_option("right")
        expect(peer.locator("#device")).to_have_value("right")
        before = json.loads(json.dumps(self.server.app.lab.analysis))
        self.page.locator("#roi button").click()
        expect(self.page.locator("#error")).to_contain_text("所用设备已改变")
        self.assertEqual(self.server.app.lab.analysis, before)
        box = self.page.locator("#plot").bounding_box()
        self.page.mouse.move(box["x"] + box["width"] * .25, box["y"] + box["height"] * .5)
        self.page.mouse.down()
        self.page.mouse.move(box["x"] + box["width"] * .6, box["y"] + box["height"] * .5)
        self.page.mouse.up()
        expect(self.page.locator("#error")).to_contain_text("所用设备已改变")
        self.assertEqual(self.server.app.lab.analysis, before)
        release()
        expect(self.page.locator("#device")).to_have_value("right")
        self.page.locator("#first").fill("1")
        self.page.locator("#last").fill("2")
        self.page.locator("#roi button").click()
        expect(self.page.locator('#roi-result')).to_contain_text('重心')
        self.assertEqual(self.server.app.lab.analysis["right"]["roi"], [1, 2])
        self.assertEqual(self.server.app.lab.analysis["left"]["roi"], [0, 3])

    def pending_calibration_file(self):
        self.fill_calibration()
        self.page.evaluate("""() => {
            delete window.finishFile;
            const text = window.originalFileText ??= File.prototype.text;
            File.prototype.text = function() {
                return new Promise(resolve => { window.finishFile = () => text.call(this).then(resolve) })
            }
        }""")
        document = dict(format="nuclemu.calibration/3", mapping="linear", domain=[0, 3],
                        quantity="energy", unit="MeV", experiment="spectra-review",
                        device="left", channels=4, channel1=0, value1=0, channel2=2, value2=1,
                        conditions={"gain": 1})
        with self.page.expect_file_chooser() as pending:
            self.page.locator("#load-calibration").click()
        pending.value.set_files({"name": "energy.json", "mimeType": "application/json",
                                 "buffer": json.dumps(document).encode()})
        self.page.wait_for_function("typeof window.finishFile === 'function'")

    def set_peer_gain(self, peer):
        peer.locator("[data-page='setup']").click()
        peer.get_by_role('tab', name='操作面板', exact=True).click()
        panel = peer.get_by_role('tabpanel', name='操作面板', exact=True)
        panel.get_by_role('spinbutton', name='增益', exact=True).fill('2')
        apply = panel.get_by_role('button', name='应用参数', exact=True)
        with peer.expect_response(lambda r: r.url.endswith('/api/action') and
                                  r.request.post_data_json.get('action') == 'configure') as configured:
            apply.click()
        self.assertTrue(configured.value.ok, configured.value.text())
        self.assertEqual(configured.value.json()['settings']['gain'], 2)
        expect(apply).to_be_disabled()

    def test_file_read_cannot_write_into_reentered_identical_session(self):
        self.spectra()
        self.pending_calibration_file()
        original = self.state()
        self.exit_dialog(self.page)
        self.page.locator("#discard").click()
        expect(self.page.locator("#catalog")).to_be_visible()
        self.enter("spectra-review")
        self.collect(1)
        current = self.state()
        self.assertNotEqual(current["id"], original["id"])
        self.assertEqual(current["calibration_context"], original["calibration_context"])
        self.page.evaluate("window.finishFile()")
        expect(self.page.locator("#error")).to_contain_text("实验已变更")
        self.assertEqual(self.server.app.lab.work.lab.calibrations, {})
        self.assertEqual(self.state()["product"], current["product"])

    def test_delayed_file_import_succeeds_in_same_session_and_rejects_changed_gain(self):
        peer = self.spectra()
        self.pending_calibration_file()
        with self.page.expect_response(lambda r: r.url.endswith('/api/action') and
                                       r.request.post_data_json.get('action') == 'load_calibration') as imported:
            self.page.evaluate("window.finishFile()")
        self.assertTrue(imported.value.ok, imported.value.text())
        self.assertEqual(dict(self.server.app.lab.work.lab.calibrations["left"].conditions), {"gain": 1})
        self.pending_calibration_file()
        self.set_peer_gain(peer)
        self.page.get_by_role('tab', name='采集', exact=True).click()
        self.collect(1)
        self.assertEqual(self.state()['calibration_context']['settings'], {'gain': 2})
        before = self.server.app.lab.work.lab.calibrations.copy()
        with self.page.expect_response(lambda r: r.url.endswith('/api/action') and
                                       r.request.post_data_json.get('action') == 'load_calibration') as stale:
            self.page.evaluate("window.finishFile()")
        self.assertEqual(stale.value.status, 400)
        self.assertEqual(stale.value.request.post_data_json['calibration_context']['settings'], {'gain': 1})
        expect(self.page.locator("#error")).to_contain_text("适用工况已改变")
        self.assertEqual(self.server.app.lab.work.lab.calibrations, before)

    def test_stale_form_and_file_read_keep_original_device_context(self):
        peer = self.spectra()
        self.fill_calibration()
        release = self.hold_poll(self.page, self.state())
        peer.locator("#device").select_option("right")
        expect(peer.locator("#device")).to_have_value("right")
        self.page.locator("#calibrate button").click()
        expect(self.page.locator("#error")).to_contain_text("改变")
        self.assertEqual(self.server.app.lab.work.lab.calibrations, {})
        release()
        peer.locator("#device").select_option("left")
        expect(self.page.locator("#device")).to_have_value("left")
        # Keep File.text pending while the other page changes the instrument.
        self.page.evaluate("""() => {
            const text = File.prototype.text;
            File.prototype.text = function() {
                return new Promise(resolve => { window.finishFile = () => text.call(this).then(resolve) })
            }
        }""")
        document = dict(format="nuclemu.calibration/3", mapping="linear", domain=[0, 3],
                        quantity="energy", unit="MeV", experiment="spectra-review",
                        device="left", channels=4, channel1=0, value1=0, channel2=2, value2=1,
                        conditions={"gain": 1})
        self.analysis_tab()
        if self.page.locator("details.calibration-tools").get_attribute("open") is None:
            self.page.locator("details.calibration-tools > summary").click()
        with self.page.expect_file_chooser() as pending:
            self.page.locator("#load-calibration").click()
        pending.value.set_files({"name": "energy.json", "mimeType": "application/json",
                                 "buffer": json.dumps(document).encode()})
        self.page.wait_for_function("typeof window.finishFile === 'function'")
        peer.locator("#device").select_option("right")
        expect(peer.locator("#device")).to_have_value("right")
        self.page.evaluate("window.finishFile()")
        expect(self.page.locator("#error")).to_contain_text("改变")
        self.assertEqual(self.server.app.lab.work.lab.calibrations, {})
        self.screenshot("review-calibration-context")

    def test_history_change_rejects_old_form_and_explicit_history_uses_its_gain(self):
        peer = self.spectra()
        fixtures.measurement_operation(self.page, 'save')
        self.set_peer_gain(peer)
        self.collect(1)
        fixtures.measurement_operation(self.page, 'save')
        first, second = self.state()['saved_measurements']
        self.assertEqual(first['settings'], [{'gain': 1}])
        self.assertEqual(second['settings'], [{'gain': 2}])
        sample = self.page.locator('#sample')
        self.analysis_tab()
        sample.select_option(first['id'])
        expect(sample).to_have_value(first['id'])
        self.page.keyboard.press("Escape")
        self.fill_calibration()
        release = self.hold_poll(self.page, self.state())
        peer.locator("[data-page='instrument']").click()
        self.analysis_tab(peer)
        peer.locator("#sample").select_option(second['id'])
        expect(peer.locator("#sample")).to_have_value(second['id'])
        apply = self.page.get_by_role('button', name='应用刻度', exact=True)
        with self.page.expect_response(lambda r: r.url.endswith('/api/action') and
                                       r.request.post_data_json.get('action') == 'calibrate') as stale:
            apply.click()
        self.assertEqual(stale.value.status, 400)
        context = stale.value.request.post_data_json['calibration_context']
        self.assertEqual((context['record_id'], context['settings']), (first['id'], {'gain': 1}))
        expect(self.page.locator('#error')).to_contain_text('测量记录或适用工况已改变')
        self.assertEqual(self.server.app.lab.work.lab.calibrations, {})
        release()
        expect(sample).to_have_value(second['id'])
        # Choose gain=1 history deliberately while the live apparatus remains gain=2.
        self.analysis_tab()
        sample.select_option(first['id'])
        expect(sample).to_have_value(first['id'])
        self.page.keyboard.press("Escape")
        self.fill_calibration()
        with self.page.expect_response(lambda r: r.url.endswith('/api/action') and
                                       r.request.post_data_json.get('action') == 'calibrate') as applied:
            apply.click()
        self.assertTrue(applied.value.ok, applied.value.text())
        expect(self.page.locator("#error")).not_to_be_visible()
        expect(self.page.locator("#energy")).to_be_enabled()
        calibration = self.server.app.lab.work.lab.calibrations["left"]
        self.assertEqual(dict(calibration.conditions), {"gain": 1})
        self.assertEqual(self.state()["settings"]["gain"], 2)
        self.page.get_by_role('button', name='计算 ROI 重心', exact=True).click()
        expect(self.page.locator('#roi-result').get_by_text('能量 0.5 MeV', exact=True)).to_be_visible()
