"""Run the counting course through the desktop workbench and its portable file."""

from pathlib import Path
import unittest

from nuclemu.exchange import load_package
import test_catalog_records_browser as fixtures
import test_web_counter_group_browser as counter_fixtures

if fixtures.sync_playwright:
    from playwright.sync_api import expect


@unittest.skipUnless(fixtures.sync_playwright, 'Install Playwright to run desktop checks')
class CountingBrowserTests(unittest.TestCase):
    setUp = fixtures.CatalogRecordsBrowserTests.setUp
    stop_server = fixtures.CatalogRecordsBrowserTests.stop_server
    enter = fixtures.CatalogRecordsBrowserTests.enter
    screenshot = fixtures.CatalogRecordsBrowserTests.screenshot
    action = counter_fixtures.CounterGroupBrowserTests.action

    def test_course_materials_and_five_second_observation_roundtrip(self):
        page = self.page
        card = page.locator('article').filter(has=page.locator('[data-experiment=counting]'))
        expect(card.locator('h3')).to_have_text('放射性计数统计')
        expect(card.locator('.illustration > img')).to_have_attribute('src', '/cover-counting-statistics.webp')
        self.screenshot('counting-catalog')
        self.enter('counting')
        expect(page.locator('button[data-part]')).to_have_count(3)
        expect(page.locator('[data-part=foil]')).to_have_count(0)
        expect(page.locator('[data-loaded]')).to_have_attribute('data-loaded', 'false')
        expect(page.locator('[data-asset=counter-dual]')).to_be_visible()
        expect(page.locator('[data-wire=counter]')).to_have_attribute('data-powered', 'false')
        page.locator('#show-connections').click()
        overview = page.locator('#connections .markdown-body')
        expect(overview).to_contain_text('独立')
        self.screenshot('counting-apparatus')
        page.keyboard.press('Escape')
        page.locator('[data-page=materials]').click()
        reader = page.locator('#student-page-body')
        expect(reader).to_contain_text('简介与目的')
        expect(reader).to_contain_text('曝光')
        expect(reader).to_contain_text('连续性修正')
        expect(reader).to_contain_text('不能直接叠加原始概率密度')
        self.screenshot('counting-reader')
        reader.get_by_role('button', name='图形实验台', exact=True).click()
        expect(page.locator('#student-page-title')).to_have_text('图形操作说明')
        background = reader.locator('p').filter(has_text='用于测量本底')
        expect(background).to_contain_text('放射性计数统计')
        expect(background).to_contain_text('空源座')
        expect(reader).to_contain_text('放射性计数统计为 RCS')
        page.locator('#reader-back-to-lesson').click()
        expect(reader).to_contain_text('简介与目的')
        page.locator('#student-page-back').click()

        page.locator('#operation-tab').click()
        page.locator('[name=source_present]').select_option('1')
        self.action('configure', lambda: page.get_by_role('button', name='应用参数').click())
        expect(page.locator('[data-loaded]')).to_have_attribute('data-loaded', 'true')
        fixtures.enable_output(self)
        page.locator('#window-size-counter_b').fill('5')
        self.action('window_config', lambda: page.locator('#window-size-counter_b').press('Tab'))
        self.action('start_group', lambda: page.locator('#start').click())
        self.now = 5
        panels = [page.locator(f'.counter-window[data-device={device}]') for device in ('counter', 'counter_b')]
        for panel, exposures in zip(panels, (['1'] * 5, ['5']), strict=True):
            expect(panel.locator('tbody tr td:nth-child(2)')).to_have_text(exposures)
        self.action('stop_group', lambda: page.locator('#stop').click())
        observed = {panel.get_attribute('data-device'): panel.locator('tbody tr td:last-child').all_text_contents()
                    for panel in panels}
        self.screenshot('counting-five-seconds')
        page.locator('#save-current').click()
        page.locator('#measurement-name').fill('参考源五秒')
        self.action('commit_snapshot_group', lambda: page.locator('#measurement-save-confirm').click())
        page.locator('[data-page=records]').click()
        expect(page.locator('#products .product')).to_have_count(1)
        expect(page.locator('#products .product')).to_contain_text('参考源五秒')
        self.screenshot('counting-records')
        with page.expect_download() as pending:
            page.locator('#download-experiment').click()
        self.assertTrue(pending.value.suggested_filename.startswith('RCS_'))
        path = Path(self.folder.name, pending.value.suggested_filename)
        pending.value.save_as(path)
        package = load_package(path)
        self.assertEqual(package['definition']['id'], 'counting')
        measurements = {item['document']['snapshot']['device']: item['document']
                     for item in package['items'] if item['kind'] == 'measurement'}
        self.assertEqual({key: len(value['windows']) for key, value in measurements.items()},
                         {'counter': 5, 'counter_b': 1})
        page.locator('#menu-file').click()
        page.locator('#leave').click()
        page.locator('#discard').click()
        expect(page.locator('#catalog')).to_be_visible()
        page.locator('#open-package').set_input_files(path)
        expect(page.locator('#workspace')).to_be_visible()
        reopened = page.request.get(self.url + '/api/state').json()
        self.assertFalse(reopened['any_running'])
        for output in ('counting_detector', 'counting_detector_b'):
            self.assertFalse(reopened['output_enabled'][output])
        page.locator('[data-page=instrument]').click()
        expect(page.locator('#window-size-counter')).to_have_value('1')
        expect(page.locator('#window-size-counter_b')).to_have_value('5')
        fixtures.measurement_operation(page, 'cache')
        page.locator('#measurement-confirm').click()
        for panel, count in zip(panels, (5, 1), strict=True):
            expect(panel.locator('tbody tr')).to_have_count(count)
        restored = page.request.get(self.url + '/api/state').json()
        for device, measurement in measurements.items():
            counts = [window['counts'][0] for window in measurement['windows']]
            self.assertTrue(all(window['complete'] for window in measurement['windows']))
            self.assertEqual(counts, [int(value.replace(',', '')) for value in observed[device]])
            self.assertEqual(restored['instruments'][device]['counts'], [sum(counts)])
            self.assertEqual(restored['instruments'][device]['exposure_s'], 5)
        fixtures.enable_output(self)
        self.action('start_group', lambda: page.locator('#start').click())
        self.now = 8
        b_exposures = panels[1].locator('tbody tr td:nth-child(2)')
        expect(b_exposures).to_have_text(['5', '3'])
        window_b = page.locator('#window-size-counter_b')
        window_b.fill('2')
        self.action('window_config', lambda: window_b.press('Tab'))
        self.now = 12
        expect(b_exposures).to_have_text(['5', '5', '2'])
        expect(panels[0].locator('tbody tr')).to_have_count(12)
        self.screenshot('counting-restored-and-retimed')
