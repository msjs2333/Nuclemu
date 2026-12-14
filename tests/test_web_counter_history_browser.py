"""Saved aggregate counts remain visible without inventing window readings."""
from pathlib import Path
from dataclasses import replace
import os
import unittest
import test_catalog_records_browser as fixtures
from nuclemu.core import Session
from nuclemu.exchange import capture_session, export_item, load_item, load_package
from nuclemu.experiments.beta import EXPERIMENT as BETA
if fixtures.sync_playwright:
    from playwright.sync_api import expect


@unittest.skipUnless(fixtures.sync_playwright, 'Install Playwright')
class CounterHistoryBrowserTests(unittest.TestCase):
    setUp = fixtures.CatalogRecordsBrowserTests.setUp
    stop_server = fixtures.CatalogRecordsBrowserTests.stop_server
    enter = fixtures.CatalogRecordsBrowserTests.enter
    screenshot = fixtures.CatalogRecordsBrowserTests.screenshot

    def state(self):
        return self.page.request.get(self.url + '/api/state').json()

    def retain(self, path, name):
        if output := os.environ.get('NUCLEMU_REVIEW_OUTPUT'):
            directory = Path(output)
            directory.mkdir(parents=True, exist_ok=True)
            (directory / name).write_bytes(path.read_bytes())

    def load_file(self, path):
        with self.page.expect_file_chooser() as choosing:
            self.page.get_by_role('button', name='从文件选择', exact=True).click()
        choosing.value.set_files(path)
        expect(self.page.locator('#measurement-load')).to_be_visible()

    def test_aggregate_prefix_zero_new_window_file_and_cache(self):
        session = Session(BETA, seed=187)
        session.set_output('beta_detector_b', True)
        session.start(3, device='counter_b')
        session.advance(3)
        snapshot = session.snapshot('counter_b')
        counts = snapshot.counts[0]
        self.assertGreater(counts, 0)
        source = capture_session(session)
        item = source['items'][0]
        item['document'].pop('windows')
        path = Path(self.folder.name, 'saved-aggregate.csv')
        path.write_bytes(export_item(source, item['id'], 'csv'))
        self.retain(path, 'historical-aggregate.csv')
        self.enter('beta')
        self.page.locator('[data-page=instrument]').click()
        self.load_file(path)
        self.page.locator('#measurement-confirm').click()
        expect(self.page.locator('#measurement-load')).not_to_be_visible()
        panel = self.page.locator('.counter-window[data-device=counter_b]')
        expect(panel.locator('.counter-history')).to_have_text(f'含历史累计：{counts} 次 / 3 s（无逐窗明细）')
        expect(panel.locator('.counter-total')).to_have_text(f'累计读数：{counts} 次 / 3 s')
        expect(panel.locator('.window-reading strong')).to_have_text('—')
        expect(panel.locator('tbody')).to_contain_text('暂无逐窗读数')
        self.screenshot('historical-aggregate-loaded')
        with self.page.expect_response(lambda r: r.url.endswith('/api/action') and
                                       r.request.post_data_json.get('action') == 'start_group') as started:
            self.page.locator('#start').click()
        self.assertTrue(started.value.ok, started.value.text())
        self.now = 1
        expect(panel.locator('.window-reading strong')).to_have_text('0')
        with self.page.expect_response(lambda r: r.url.endswith('/api/action') and
                                       r.request.post_data_json.get('action') == 'stop_group') as stopped:
            self.page.locator('#stop').click()
        self.assertTrue(stopped.value.ok, stopped.value.text())
        expect(panel.locator('.counter-total')).to_have_text(f'累计读数：{counts} 次 / 4 s')
        expect(panel.locator('.counter-history')).to_have_text(f'含历史累计：{counts} 次 / 3 s（无逐窗明细）')
        expect(panel.locator('tbody tr')).to_have_count(1)
        self.assertEqual(panel.locator('tbody tr td').all_text_contents(), ['1', '1', '0'])
        current = self.state()['instruments']['counter_b']
        self.assertEqual((current['counts'], current['readable_exposure_s']), ([counts], 4))
        self.screenshot('historical-prefix-plus-zero-window')
        # Importing the original aggregate as a record must leave the live round intact.
        self.page.locator('[data-page=records]').click()
        with self.page.expect_file_chooser() as choosing:
            self.page.locator('#choose-import').click()
        choosing.value.set_files(path)
        expect(self.page.locator('#import-choice')).to_be_visible()
        self.page.locator('#confirm-import').click()
        expect(self.page.locator('#import-choice')).not_to_be_visible()
        self.page.locator('[data-page=instrument]').click()
        self.page.get_by_role('button', name='从本场实验记录选择', exact=True).click()
        expect(self.page.locator('#measurement-load')).to_be_visible()
        self.page.locator('#measurement-cancel').click()
        self.assertEqual(self.state()['instruments']['counter_b']['counts'], [counts])
        # Real downloads preserve the original aggregate, without invented windows.
        self.page.locator('[data-page=records]').click()
        self.page.locator('#products .product input').check()
        with self.page.expect_download() as downloading:
            self.page.locator('#export').click()
        copy = Path(self.folder.name, downloading.value.suggested_filename)
        downloading.value.save_as(copy)
        self.retain(copy, 'historical-aggregate-roundtrip.csv')
        doc = load_item(copy.read_bytes())
        product = doc['items'][0]['document']
        self.assertEqual(product['snapshot']['exposure_s'], 3)
        self.assertEqual(sum(s['readings']['counter_b'][0] for s in product['segments']), counts)
        self.assertFalse(product.get('windows'))
        with self.page.expect_download() as downloading:
            self.page.locator('#download-experiment').click()
        whole = Path(self.folder.name, 'whole.nuclemu')
        downloading.value.save_as(whole)
        self.retain(whole, 'historical-aggregate-roundtrip.nuclemu')
        reopened = load_package(whole.read_bytes())
        self.assertEqual(len(reopened['items']), 1)
        self.assertEqual(reopened['items'][0]['document'], product)
        self.page.locator('[data-page=instrument]').click()
        self.load_file(copy)
        self.page.locator('#measurement-confirm').click()
        expect(self.page.locator('#measurement-load')).not_to_be_visible()
        expect(panel.locator('.counter-total')).to_have_text(f'累计读数：{counts} 次 / 3 s')
        expect(panel.locator('.window-reading strong')).to_have_text('—')
        self.assertEqual(self.state()['counter_windows']['counter_b'], [])

    def test_different_response_can_be_imported_but_cannot_overwrite_current_readings(self):
        a, b = BETA.outputs
        definition = replace(BETA, outputs=(a, replace(b, response='Different detector response')))
        session = Session(definition, seed=187)
        session.start(3, device='counter_b')
        session.advance(3)
        session.snapshot('counter_b')
        doc = capture_session(session)
        path = Path(self.folder.name, 'different-response.json')
        path.write_bytes(export_item(doc, doc['items'][0]['id'], 'json'))

        self.enter('beta')
        self.page.locator('[data-page=instrument]').click()
        self.page.locator('#start').click()
        expect(self.page.locator('#stop')).to_be_enabled()
        self.now = 1
        fixtures.expect_counter_exposure(self.page, 1, 'counter_b')
        self.page.locator('#stop').click()
        expect(self.page.locator('#start')).to_be_enabled()
        before_import = self.state()

        self.page.locator('[data-page=records]').click()
        with self.page.expect_file_chooser() as choosing:
            self.page.locator('#choose-import').click()
        choosing.value.set_files(path)
        expect(self.page.locator('#import-choice')).to_be_visible()
        self.page.locator('#confirm-import').click()
        expect(self.page.locator('#products .product')).to_have_count(1)

        self.page.locator('[data-page=instrument]').click()
        before = self.state()
        self.assertEqual(before['imported_items'][0]['source'], doc['items'][0]['source'])
        for key in ('instruments', 'counter_windows', 'settings', 'time_s'):
            self.assertEqual(before[key], before_import[key], key)

        load_requests = []
        self.page.on('request', lambda request: load_requests.append(request)
                     if request.url.endswith('/api/action')
                     and request.post_data_json.get('action') == 'load_measurement' else None)
        with self.page.expect_file_chooser() as choosing:
            self.page.get_by_role('button', name='从文件选择', exact=True).click()
        with self.page.expect_response(lambda r: r.url.endswith('/api/inspect_measurement')) as preview:
            choosing.value.set_files(path)
        message = 'Saved measurement input or response does not match the current instrument'
        self.assertEqual(preview.value.status, 400)
        self.assertEqual(preview.value.json(), {'error': message})
        alert = self.page.get_by_role('alert').filter(has_text=message)
        expect(alert).to_be_visible()
        expect(self.page.locator('#measurement-load')).not_to_be_visible()
        expect(self.page.locator('#measurement-overwrite')).not_to_be_visible()
        after = self.state()
        self.assertEqual(load_requests, [])
        for key in ('instruments', 'counter_windows', 'product', 'records', 'settings', 'time_s'):
            self.assertEqual(after[key], before[key], key)

    def test_window_enter_then_start_applies_the_displayed_length(self):
        self.enter('beta')
        self.page.locator('#output-beta_detector').check()
        self.page.locator('[data-page=instrument]').click()
        received = []
        self.page.on('request', lambda request: received.append(request.post_data_json)
                     if request.url.endswith('/api/action') else None)
        field = self.page.locator('#window-size-counter_b')
        field.fill('10')
        field.press('Enter')
        with self.page.expect_response(lambda r: r.url.endswith('/api/action') and
                                       r.request.post_data_json.get('action') == 'start_group') as started:
            self.page.locator('#start').click()
        self.assertTrue(started.value.ok)
        self.assertEqual(self.state()['instruments']['counter_b']['window_s'], 10, received)
        self.now = 30
        expect(self.page.locator('.counter-window[data-device=counter_b] tbody tr')).to_have_count(3)
        self.assertEqual(self.state()['instruments']['counter_b']['window_s'], 10)



if __name__ == '__main__': unittest.main()
