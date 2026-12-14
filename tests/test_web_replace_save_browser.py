"""The replacement dialog must honor save, failure, discard and download return."""
from pathlib import Path
import unittest

import test_catalog_records_browser as fixtures
from nuclemu.core import Session
from nuclemu.exchange import capture_session, load_package, package_bytes

if fixtures.sync_playwright:
    from playwright.sync_api import expect


@unittest.skipUnless(fixtures.sync_playwright, 'Install Playwright for desktop checks')
class ReplaceSaveBrowserTests(unittest.TestCase):
    setUp = fixtures.CatalogRecordsBrowserTests.setUp
    stop_server = fixtures.CatalogRecordsBrowserTests.stop_server
    enter = fixtures.CatalogRecordsBrowserTests.enter

    def state(self):
        return self.page.request.get(self.url + '/api/state').json()

    def replacement(self):
        path = Path(self.folder.name, 'beta.nuclemu')
        path.write_bytes(package_bytes(capture_session(Session(self.server.app.definitions['beta']))))
        self.page.locator('#menu-file').click()
        with self.page.expect_file_chooser() as choosing:
            self.page.locator('#load-experiment').click()
        choosing.value.set_files(path)
        expect(self.page.locator('#exit-title')).to_have_text('载入前是否保存实验？')

    def test_save_before_replacement_reopens_the_downloaded_session(self):
        self.enter('alpha')
        fixtures.start_collection(self, 2)
        self.now = 1
        expect(self.page.locator('#exposure')).to_have_text('1 s')
        fixtures.measurement_operation(self.page, 'save')
        self.page.get_by_role('tab', name='谱分析', exact=True).click()
        self.page.locator('#first').fill('12')
        self.page.locator('#last').fill('34')
        self.page.locator('#roi button').click()
        expect(self.page.locator('#roi-result')).to_contain_text('ROI 12–34')
        before = self.state()
        self.replacement()
        with self.page.expect_download() as downloading:
            self.page.locator('#save-exit').click()
        path = Path(self.folder.name, 'before-replacement.nuclemu')
        downloading.value.save_as(path)
        self.assertEqual(self.state()['id'], before['id'])
        doc = load_package(path)
        self.assertEqual(doc['analysis']['mca']['roi'], [12, 34])
        self.assertEqual(doc['rounds'][0]['exposure_s'], 1)
        self.page.locator('#exit-after-download').click()
        expect(self.page.locator('#lab-title')).to_contain_text('β')
        self.assertNotEqual(self.state()['id'], before['id'])

        self.page.locator('#menu-file').click()
        self.page.locator('#leave').click()
        self.page.locator('#discard').click()
        expect(self.page.locator('#catalog')).to_be_visible()
        fixtures.open_package(self, path)
        self.assertEqual(self.state()['analysis']['roi'], [12, 34])
        self.assertEqual([s['exposure_s'] for s in self.state()['snapshots']], [1])

    def test_failed_download_can_return_then_discard_before_replacement(self):
        self.enter('alpha')
        fixtures.start_collection(self, 2)
        self.now = 1
        expect(self.page.locator('#exposure')).to_have_text('1 s')
        before = self.state()
        self.replacement()
        self.page.route('**/api/download', lambda route: route.fulfill(
            status=500, json={'error': 'controlled download failure'}))
        self.page.locator('#save-exit').click()
        expect(self.page.locator('#exit-error')).to_contain_text('controlled download failure')
        self.assertEqual(self.state()['product'], before['product'])
        self.assertEqual(self.state()['id'], before['id'])
        self.page.locator('#cancel').click()
        expect(self.page.locator('#confirm')).not_to_be_visible()
        self.assertTrue(self.state()['running'])
        self.replacement()
        self.page.locator('#discard').click()
        expect(self.page.locator('#lab-title')).to_contain_text('β')
        self.assertNotEqual(self.state()['id'], before['id'])
        self.assertEqual(self.state()['snapshots'], [])

    def test_modern_replacement_download_cancel_keeps_the_original_session(self):
        self.enter('alpha')
        self.page.locator('[data-page=instrument]').click()
        self.page.locator('#start').click()
        expect(self.page.locator('#stop')).to_be_enabled()
        self.now = 1
        expect(self.page.locator('#exposure')).to_have_text('1 s')
        fixtures.measurement_operation(self.page, 'save')
        self.assertEqual(len(self.state()['snapshots']), 1)
        before = self.state()
        self.replacement()
        self.page.route('**/api/download', lambda route: route.fulfill(status=500, json={'error': 'download failed'}))
        self.page.locator('#save-exit').click()
        expect(self.page.locator('#exit-error')).to_contain_text('download failed')
        self.assertEqual(self.state()['id'], before['id'])
        self.page.unroute('**/api/download')
        with self.page.expect_download() as downloading:
            self.page.locator('#save-exit').click()
        downloading.value.cancel()
        expect(self.page.locator('#exit-download-status')).to_contain_text('请确认文件已保存')
        self.assertEqual(self.state()['id'], before['id'])
        self.page.locator('#cancel').click()
        expect(self.page.locator('#confirm')).not_to_be_visible()
        self.assertEqual(self.state()['id'], before['id'])
        self.assertTrue(self.state()['running'])
        self.assertEqual(self.state()['snapshots'], before['snapshots'])
