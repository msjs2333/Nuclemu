"""MOSS apparatus, conditional velocity scale and portable phase spectra in Edge."""

from pathlib import Path
import unittest

from nuclemu.catalog import discover
from nuclemu.exchange import decode_measurement, load_package
import test_catalog_records_browser as fixtures
import test_compton_browser as compton
import test_spectrum_workspace_browser as spectrum

if fixtures.sync_playwright:
    from playwright.sync_api import expect


@unittest.skipUnless(fixtures.sync_playwright, 'Install Playwright to run desktop checks')
class MossbauerBrowserTests(unittest.TestCase):
    setUp = fixtures.CatalogRecordsBrowserTests.setUp
    stop_server = fixtures.CatalogRecordsBrowserTests.stop_server
    enter = fixtures.CatalogRecordsBrowserTests.enter
    screenshot = fixtures.CatalogRecordsBrowserTests.screenshot
    state = spectrum.SpectrumWorkspaceBrowserTests.state
    set_part = spectrum.SpectrumWorkspaceBrowserTests.set_part
    analysis = spectrum.SpectrumWorkspaceBrowserTests.analysis
    roi = spectrum.SpectrumWorkspaceBrowserTests.roi
    start_collection = spectrum.SpectrumWorkspaceBrowserTests.start_collection
    action = compton.ComptonBrowserTests.action

    def configure(self, **settings):
        self.set_part('source', settings)

    def collect(self, seconds=10):
        self.start_collection(seconds)
        self.now += seconds
        expect(self.page.locator('#gate-status')).to_have_attribute('data-running', 'false')
        expect(self.page.locator('#exposure')).to_have_text(f'{seconds} s')
        counts = self.state()['instrument']['counts']
        self.assertEqual(len(counts), 512)
        self.assertGreater(sum(counts), 0)
        return counts

    def save(self, title):
        self.page.locator('#acquisition-tool-tab').click()
        self.page.locator('#save-current').click()
        self.page.locator('#measurement-name').fill(title)
        result = self.action('commit_snapshot_group', self.page.locator('#measurement-save-confirm').click)
        return next(row['id'] for row in result['saved_measurements'] if row['title'] == title)

    def test_linear_apparatus_and_public_student_content(self):
        page = self.page
        card = page.locator('.course').filter(has=page.locator('[data-experiment=mossbauer]'))
        expect(card.locator('.illustration img')).to_have_attribute('src', '/cover-mossbauer-spectroscopy.webp')
        self.enter('mossbauer')
        self.assertEqual(page.viewport_size, {'width': 1366, 'height': 768})
        apparatus = page.locator('#apparatus')
        expect(apparatus).to_have_attribute('data-plane', 'linear-bench')
        expect(apparatus.locator('[data-axial-drive]')).to_be_visible()
        source = apparatus.locator('[data-part=source] img')
        expect(source).to_have_attribute('src', '/part-source-empty-side.webp')
        expect(source).to_have_css('animation-name', 'none')
        expect(apparatus.locator('[data-part=absorber] img')).to_have_attribute('src', '/part-holder-side.webp')
        expect(apparatus.locator('[data-part=detector] img')).to_have_attribute('src', '/part-detector-side.webp')
        expect(apparatus.locator('[data-part=mca] img')).to_have_attribute('src', '/rig-mca.webp')
        expect(apparatus.locator('[data-material]')).to_have_count(0)
        expect(apparatus.locator('[data-wire]')).to_have_attribute('data-powered', 'false')
        self.assertEqual(self.state()['particle_flow']['path'], [])

        self.configure(source_mode=1)
        expect(source).to_have_attribute('src', '/part-source-side.webp')
        expect(source).to_have_class('axial-motion')
        page.wait_for_function("""() => document.querySelector('[data-part=source] img')
            .getAnimations().some(animation => animation.playState === 'running')""")
        page.get_by_role('checkbox', name='动画').uncheck()
        expect(source).to_have_css('animation-name', 'none')
        for absorber, material in enumerate(('α-Fe', 'SS-310', 'SNP', 'α-Fe₂O₃'), 1):
            self.configure(absorber=absorber)
            expect(apparatus.locator(f'[data-material="{material}"] rect')).to_be_visible()
            self.assertEqual(self.state()['particle_flow'], {
                'kind': 'mossbauer', 'path': ['source', 'absorber', 'detector'],
                'absorber': absorber, 'velocity_max_mm_s': 8.0, 'drive_mode': 0,
            })
        output, = self.state()['definition']['outputs']
        self.assertRegex(output['response'], r'^sha256:[0-9a-f]{64}$')
        self.action('output', page.locator('#output-moss_spectrum').check)
        expect(apparatus.locator('[data-wire]')).to_have_attribute('data-powered', 'true')
        self.screenshot('moss-apparatus-edge-1366')

        page.locator('#show-connections').click()
        overview = page.locator('#connections')
        expect(overview.locator('.markdown-body')).to_contain_text('比例计数器')
        bounds = overview.bounding_box()
        self.assertLessEqual(bounds['y'] + bounds['height'], 768)
        self.screenshot('moss-connections-edge-1366')
        page.keyboard.press('Escape')
        page.locator('[data-page=materials]').click()
        reader = page.locator('#student-page-body')
        expect(reader.locator('h2').first).to_have_text('实验简介与目的')
        expect(reader).to_contain_text('0–255 道')
        for hidden in ('8.592', '−8.052', '-8.052', '1.1095', '0.5955', '25600', '_ABSORBERS', '_SCANS'):
            self.assertNotIn(hidden, reader.inner_text())
        self.assertEqual(page.evaluate('document.documentElement.scrollWidth'), 1366)

    def test_velocity_conditions_round_trip_export_and_portable_reopen(self):
        page = self.page
        self.enter('mossbauer')
        self.configure(source_mode=1, absorber=1)
        single_counts = self.collect()
        self.analysis()
        tools = page.locator('.calibration-tools')
        tools.get_by_text('两点速度刻度', exact=True).click()
        for name, value in zip(('c1', 'e1', 'c2', 'e2'), (85.52, -5.312, 425.48, 5.312)):
            page.locator(f'#calibrate [name={name}]').fill(str(value))
        cal = self.action('calibrate', page.get_by_role('button', name='应用刻度').click)['calibration']
        self.assertEqual(cal['conditions'], {'velocity_max_mm_s': 8.0, 'drive_mode': 0})
        self.action('analysis', page.locator('#energy').check)
        expect(page.locator('#plot')).to_have_attribute('aria-label', '道谱，显示 0 至 511 道。横轴为速度 / mm/s。可在谱分析中输入选区道号。')
        self.assertIsNotNone(self.roi(0, 255)['coordinate'])
        page.locator('#save-calibration').click()
        page.locator('#calibration-name').fill('8 mm/s 单程速度刻度')
        self.action('cache_calibration', page.locator('#calibration-save-confirm').click)
        expect(page.locator('#calibration-save-dialog')).to_be_hidden()
        self.screenshot('moss-single-calibrated-edge-1366')
        single_id = self.save('铁箔单程 8 mm/s')

        self.configure(absorber=2)
        self.collect()
        self.assertEqual(self.state()['calibration'], cal)
        self.configure(velocity_max_mm_s=4)
        self.collect()
        self.assertIsNone(self.roi(0, 255)['coordinate'])
        self.assertIsNone(self.state()['calibration'])
        expect(page.locator('#energy')).to_be_disabled()

        self.configure(velocity_max_mm_s=8, absorber=1, drive_mode=1)
        round_counts = self.collect()
        self.assertIsNone(self.roi(256, 511)['coordinate'])
        expect(page.locator('#scan-directions')).to_contain_text('0–255 道')
        expect(page.locator('#scan-directions')).to_contain_text('256–511 道')
        expect(page.locator('#scan-directions')).to_contain_text('反向扫描 · 速度递减')
        expect(page.locator('#energy')).to_be_disabled()
        if not tools.evaluate('element => element.open'):
            tools.locator('summary').click()
        expect(tools).to_contain_text('请导出后分程分析')
        expect(page.get_by_role('button', name='应用刻度')).to_be_disabled()
        expect(page.locator('#load-calibration')).to_be_disabled()
        expect(page.locator('#save-calibration')).to_be_disabled()
        self.screenshot('moss-round-trip-edge-1366')

        self.action('select', lambda: page.locator('#sample').select_option(single_id))
        expect(page.locator('#scan-directions')).to_have_count(0)
        expect(page.locator('#energy')).to_be_enabled()
        self.assertEqual(self.state()['calibration'], cal)
        self.action('select', lambda: page.locator('#sample').select_option(''))
        round_id = self.save('铁箔往返 8 mm/s')
        page.locator('[data-page=records]').click()
        self.screenshot('moss-records-edge-1366')
        for identity, counts, conditions in ((single_id, single_counts, cal), (round_id, round_counts, None)):
            row = page.locator(f'[data-key="r/{identity}"]')
            row.locator('input').check()
            for extension in ('csv', 'json'):
                row.locator('select').select_option(extension)
                with page.expect_download() as exported:
                    page.locator('#export').click()
                path = Path(self.folder.name, exported.value.suggested_filename)
                exported.value.save_as(path)
                result = decode_measurement(path.read_bytes(), discover()['mossbauer'], 'mca')
                self.assertEqual(result.snapshot.counts, tuple(counts))
                self.assertEqual(result.calibration.document() if result.calibration else None, conditions)
            row.locator('input').uncheck()

        package = fixtures.save_and_exit(self, 'moss-browser.nuclemu')
        definition = load_package(package)['definition']
        self.assertEqual(definition['id'], 'mossbauer')
        self.assertRegex(definition['outputs'][0]['response'], r'^sha256:[0-9a-f]{64}$')
        fixtures.open_package(self, package)
        self.assertEqual(self.state()['output_enabled'], {'moss_spectrum': False})
        self.assertEqual(self.state()['gates'], {'mca': False})
        page.locator('[data-page=instrument]').click()
        self.analysis()
        reopened = self.action('select', lambda: page.locator('#sample').select_option(round_id))
        self.assertEqual(reopened['selected_observation']['counts'], round_counts)
        expect(page.locator('#scan-directions')).to_be_visible()
        expect(page.locator('#energy')).to_be_disabled()
        reopened = self.action('select', lambda: page.locator('#sample').select_option(single_id))
        self.assertEqual(reopened['selected_observation']['counts'], single_counts)
        self.assertEqual(reopened['calibration'], cal)
        expect(page.locator('#energy')).to_be_enabled()
        self.screenshot('moss-reopened-edge-1366')
