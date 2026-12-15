"""Exercise the REL apparatus, independent calibration and saved spectra in the desktop workbench."""

from math import sqrt
from pathlib import Path
import unittest

from nuclemu.exchange import load_package
import test_catalog_records_browser as fixtures
import test_spectrum_workspace_browser as spectrum

if fixtures.sync_playwright:
    from playwright.sync_api import expect


@unittest.skipUnless(fixtures.sync_playwright, 'Install Playwright to run desktop checks')
class RelativisticBrowserTests(unittest.TestCase):
    setUp = fixtures.CatalogRecordsBrowserTests.setUp
    stop_server = fixtures.CatalogRecordsBrowserTests.stop_server
    enter = fixtures.CatalogRecordsBrowserTests.enter
    screenshot = fixtures.CatalogRecordsBrowserTests.screenshot
    state = spectrum.SpectrumWorkspaceBrowserTests.state
    analysis = spectrum.SpectrumWorkspaceBrowserTests.analysis
    roi = spectrum.SpectrumWorkspaceBrowserTests.roi
    start_collection = spectrum.SpectrumWorkspaceBrowserTests.start_collection

    def action(self, name, perform):
        with self.page.expect_response(lambda r: r.url.endswith('/api/action') and
                                       r.request.post_data_json.get('action') == name) as response:
            perform()
        self.assertTrue(response.value.ok, response.value.text())
        return response.value.json()

    def configure(self, **settings):
        page = self.page
        page.locator('[data-page=setup]').click()
        page.locator('#operation-tab').click()
        for name, value in settings.items():
            field = page.locator(f'#component [name={name}]')
            if name == 'magnetic_field_mt':
                field.fill(str(value))
            else:
                field.select_option(str(value))
        state = self.action('configure', lambda: page.get_by_role('button', name='应用参数').click())
        self.assertEqual({key: state['settings'][key] for key in settings}, settings)
        return state

    def test_catalogue_materials_and_public_apparatus_paths(self):
        page = self.page
        self.assertEqual(page.viewport_size, {'width': 1366, 'height': 768})
        card = page.locator('.course').filter(has=page.locator('[data-experiment=relativistic]'))
        expect(card.locator('h3')).to_have_text('相对论电子的动量与动能')
        expect(card.locator('.course-intro')).to_contain_text('γ 刻度参考源独立标定')
        expect(card.locator('.illustration > img')).to_have_attribute('src', '/cover-relativistic-electrons.webp')
        self.enter('relativistic')
        expect(page.locator('.flow-note')).to_have_text('动画')
        page.get_by_role('checkbox', name='动画').uncheck()
        source = page.locator('#setup [data-part=source]')
        magnet = page.locator('#setup [data-part=magnet]')
        flow = page.locator('#setup .particle-flow')
        expect(page.locator('[data-loaded]')).to_have_attribute('data-loaded', 'false')
        expect(flow).to_have_attribute('aria-label', '空源座，无入射束')
        expect(magnet).to_contain_text('80 mT · R = 5 cm')
        expect(page.locator('[data-part=mca]')).to_contain_text('多道谱仪')

        self.configure(source_mode=1, magnetic_field_mt=120, bend_radius_cm=4)
        expect(source).to_contain_text('Sr-90/Y-90 β 源')
        expect(magnet).to_contain_text('120 mT · R = 4 cm')
        expect(flow).to_have_attribute('aria-label', 'β 电子经磁谱仪偏转，弯转半径 4 cm')
        arc = page.locator('[data-radius]')
        expect(arc).to_have_attribute('data-radius', '124')
        expect(page.locator('[data-part=detector] .part-caption')).to_contain_text('Al 窗 · 选动量束')
        four_cm = flow.evaluate('canvas => canvas.toDataURL()')
        self.configure(bend_radius_cm=5)
        expect(arc).to_have_attribute('data-radius', '155')
        state = self.configure(bend_radius_cm=6)
        expect(arc).to_have_attribute('data-radius', '186')
        expect(magnet).to_contain_text('120 mT · R = 6 cm')
        expect(flow).to_have_attribute('aria-label', 'β 电子经磁谱仪偏转，弯转半径 6 cm')
        self.assertNotEqual(flow.evaluate('canvas => canvas.toDataURL()'), four_cm)
        self.assertEqual(state['particle_flow'], dict(kind='relativistic', source_mode=1, magnetic_field_mt=120,
                                                     bend_radius_cm=6, path=['source', 'magnet', 'detector']))
        self.screenshot('rel-apparatus-beta-1366x768')

        self.configure(source_mode=2)
        expect(source).to_contain_text('γ 能量刻度参考源')
        expect(flow).to_have_attribute('aria-label', 'γ 能量刻度参考源直达能量探测器')
        expect(arc).to_have_count(0)
        self.assertGreater(source.bounding_box()['y'], magnet.bounding_box()['y'] + magnet.bounding_box()['height'])
        direct = flow.evaluate('canvas => canvas.toDataURL()')
        self.configure(magnetic_field_mt=40, bend_radius_cm=5)
        expect(magnet).to_contain_text('40 mT · R = 5 cm')
        self.assertEqual(flow.evaluate('canvas => canvas.toDataURL()'), direct)
        self.screenshot('rel-apparatus-gamma-1366x768')

        page.locator('#show-connections').click()
        dialog = page.locator('#connections')
        expect(dialog.locator('.markdown-body')).to_contain_text('射线绕开磁谱仪直达探测器')
        bounds = dialog.bounding_box()
        self.assertIsNotNone(bounds)
        self.assertLessEqual(bounds['x'] + bounds['width'], 1366)
        self.assertLessEqual(bounds['y'] + bounds['height'], 768)
        page.keyboard.press('Escape')
        expect(dialog).not_to_be_visible()

        page.locator('[data-page=materials]').click()
        reader = page.locator('#student-page-body')
        expect(reader.locator('h2').first).to_have_text('实验简介与目的')
        expect(reader.locator('pre').first).to_be_visible()
        expect(reader.locator('table').first).to_be_visible()
        expect(reader).to_contain_text('入口窗能损修正')
        self.assertEqual(page.evaluate('document.documentElement.scrollWidth'), 1366)
        expect(page.locator('#student-page-back')).to_be_in_viewport()
        self.screenshot('rel-student-reader-1366x768')

    def collect(self, duration):
        self.start_collection(duration)
        self.now += duration
        expect(self.page.locator('#gate-status')).to_have_attribute('data-running', 'false')
        expect(self.page.locator('#exposure')).to_have_text(f'{duration} s')
        counts = self.state()['instrument']['counts']
        self.assertEqual(len(counts), 1024)
        return counts

    def save_spectrum(self, title):
        page = self.page
        page.get_by_role('tab', name='采集', exact=True).click()
        page.locator('#save-current').click()
        page.locator('#measurement-name').fill(title)
        state = self.action('commit_snapshot_group', lambda: page.locator('#measurement-save-confirm').click())
        return state['snapshots'][-1]['item_id']

    def test_three_line_calibration_scan_endpoint_and_portable_readings(self):
        page = self.page
        self.enter('relativistic')
        self.configure(source_mode=2)
        page.locator('[data-part=mca]').click()
        page.locator('#open-instrument').click()

        reference = self.collect(60)
        low = self.roi(170, 240)
        high = self.roi(670, 800)
        self.assertAlmostEqual(low['centroid'], 204.4, delta=1.2)
        self.assertAlmostEqual(high['centroid'], 734.44, delta=1.2)
        page.locator('.calibration-tools summary').click()
        for field, value in [('c1', low['centroid']), ('e1', 0.5110),
                             ('c2', high['centroid']), ('e2', 1.8361)]:
            page.locator(f'#calibrate [name={field}]').fill(str(value))
        self.action('calibrate', lambda: page.locator('#calibrate button').click())
        middle = self.roi(415, 525)
        self.assertAlmostEqual(middle['coordinate'], 1.1732, delta=0.002)
        self.assertEqual(middle['unit'], 'MeV')
        page.locator('#save-calibration').click()
        page.locator('#calibration-name').fill('γ 参考能量刻度')
        calibrated = self.action('cache_calibration', lambda: page.locator('#calibration-save-confirm').click())
        calibration = calibrated['calibration']
        self.assertEqual(calibration['conditions'], {})
        calibration_id = calibrated['cached_calibrations'][0]['id']
        stored = {self.save_spectrum('γ 刻度参考谱'): (reference, (415, 525), middle['coordinate'])}

        settings_and_peaks = [
            (dict(source_mode=1), (241, 363), 0.75498, '80 mT，5 cm'),
            (dict(magnetic_field_mt=120), (438, 620), 1.32228, '120 mT，5 cm'),
            (dict(bend_radius_cm=4), (310, 475), 0.97927, '120 mT，4 cm'),
        ]
        for settings, roi, deposited_mev, title in settings_and_peaks:
            self.configure(**settings)
            counts = self.collect(60)
            readout = self.roi(*roi)
            self.assertAlmostEqual(readout['coordinate'], deposited_mev, delta=0.005)
            self.assertEqual(readout['unit'], 'MeV')
            self.assertEqual(self.state()['calibration'], calibration)
            stored[self.save_spectrum(title)] = (counts, roi, readout['coordinate'])
        self.analysis()
        self.action('analysis', lambda: page.locator('#energy').check())
        self.screenshot('rel-calibrated-electron-spectrum-1366x768')

        self.configure(source_mode=0, magnetic_field_mt=180, bend_radius_cm=6)
        background = self.collect(180)
        self.configure(source_mode=1)
        endpoint = self.collect(180)
        self.assertGreater(sum(endpoint), 0)
        for first in range(0, 1024, 128):
            blank = sum(background[first:first + 128])
            observed = sum(endpoint[first:first + 128])
            self.assertAlmostEqual(observed, blank, delta=5 * sqrt(observed + blank))
        roi = (0, 1023)
        continuum = self.roi(*roi)
        stored[self.save_spectrum('180 mT，6 cm')] = (endpoint, roi, continuum['coordinate'])

        page.locator('[data-page=records]').click()
        with page.expect_download() as download:
            page.locator('#download-experiment').click()
        self.assertRegex(download.value.suggested_filename, r'^REL_\d{8}-\d{6}-\d{6}\.nuclemu$')
        path = Path(self.folder.name, download.value.suggested_filename)
        download.value.save_as(path)
        document = load_package(path)
        self.assertEqual(document['definition']['id'], 'relativistic')
        self.assertEqual({row['id'] for row in document['items'] if row['kind'] == 'measurement'}, stored.keys())
        for item in document['items']:
            if item['kind'] == 'measurement':
                self.assertEqual(item['calibration_id'], calibration_id)
                row, = item['document']['segments']
                self.assertEqual(row['readings']['mca'], stored[item['id']][0])

        page.locator('#menu-file').click()
        page.locator('#leave').click()
        page.locator('#discard').click()
        expect(page.locator('#catalog')).to_be_visible()
        fixtures.open_package(self, path)
        page.locator('[data-page=instrument]').click()
        self.analysis()
        for identity, (counts, roi, coordinate) in stored.items():
            selected = self.action('select', lambda: page.locator('#sample').select_option(identity))
            self.assertEqual(selected['selected_observation']['id'], identity)
            readout = self.roi(*roi)
            self.assertAlmostEqual(readout['coordinate'], coordinate, delta=1e-12)
            self.assertEqual(self.state()['selected_observation']['counts'], counts)
