"""Exercise the COMP apparatus, calibration, measurements and portable spectra."""

from math import cos, radians
from pathlib import Path
import unittest

from nuclemu.exchange import load_package
import test_catalog_records_browser as fixtures
import test_spectrum_workspace_browser as spectrum

if fixtures.sync_playwright:
    from playwright.sync_api import expect


@unittest.skipUnless(fixtures.sync_playwright, 'Install Playwright to run desktop checks')
class ComptonBrowserTests(unittest.TestCase):
    setUp = fixtures.CatalogRecordsBrowserTests.setUp
    stop_server = fixtures.CatalogRecordsBrowserTests.stop_server
    enter = fixtures.CatalogRecordsBrowserTests.enter
    screenshot = fixtures.CatalogRecordsBrowserTests.screenshot
    state = spectrum.SpectrumWorkspaceBrowserTests.state
    analysis = spectrum.SpectrumWorkspaceBrowserTests.analysis
    roi = spectrum.SpectrumWorkspaceBrowserTests.roi

    def action(self, name, perform):
        with self.page.expect_response(lambda r: r.url.endswith('/api/action') and
                                       r.request.post_data_json.get('action') == name) as result:
            perform()
        self.assertTrue(result.value.ok, result.value.text())
        return result.value.json()

    def configure(self, **settings):
        page = self.page
        page.locator('[data-page=setup]').click()
        page.locator('#operation-tab').click()
        for name, value in settings.items():
            field = page.locator(f'#component [name={name}]')
            if name == 'scattering_angle_deg':
                field.fill(str(value))
            else:
                field.select_option(str(value))
        state = self.action('configure', lambda: page.get_by_role('button', name='应用参数').click())
        for name, value in settings.items():
            self.assertEqual(state['settings'][name], value)

    def test_catalogue_reader_overview_and_qualitative_geometry(self):
        page = self.page
        card = page.locator('article').filter(has=page.locator('[data-experiment=compton]'))
        expect(card.locator('h3')).to_have_text('康普顿散射')
        expect(card.locator('.course-intro')).to_contain_text('Klein-Nishina 微分截面')
        expect(card.locator('.illustration > img')).to_have_attribute('src', '/cover-compton-scattering.webp')
        self.enter('compton')
        page.get_by_role('checkbox', name='动画').uncheck()
        setup = page.locator('#setup')
        beam = setup.locator('.particle-flow')
        source = setup.locator('[data-part=source]')
        target = setup.locator('[data-part=target]')
        detector = setup.locator('[data-part=detector]')
        expect(setup.locator('[data-loaded]')).to_have_attribute('data-loaded', 'false')
        expect(setup.locator('[data-target]')).to_have_attribute('data-target', 'empty')
        expect(target).to_have_text('散射体无散射体')
        expect(beam).to_have_attribute('aria-label', '空源座，探测臂 30°')

        self.configure(source_mode=1, scattering_angle_deg=20)
        expect(source).to_contain_text('Cs-137 散射源')
        expect(beam).to_have_attribute('aria-label', '入射 γ 光子到达空靶位，探测臂 20°')
        self.configure(target_present=1)
        expect(setup.locator('[data-target]')).to_have_attribute('data-target', 'Al')
        expect(target).to_contain_text('铝散射柱')
        expect(beam).to_have_attribute('aria-label', '入射 γ 光子经铝散射柱散射，探测角 20°')
        expect(setup.locator('[data-angle]')).to_have_attribute('data-angle', '20')
        self.assertGreater(detector.bounding_box()['x'], target.bounding_box()['x'])
        forward = beam.evaluate('canvas => canvas.toDataURL()')
        self.configure(scattering_angle_deg=135)
        expect(beam).to_have_attribute('aria-label', '入射 γ 光子经铝散射柱散射，探测角 135°')
        self.assertNotEqual(beam.evaluate('canvas => canvas.toDataURL()'), forward)
        expect(detector).to_contain_text('135°')
        expect(setup.locator('[data-angle]')).to_have_attribute('data-angle', '135')
        self.assertLess(detector.bounding_box()['x'], target.bounding_box()['x'])
        self.assertLess(detector.bounding_box()['y'], target.bounding_box()['y'])
        self.screenshot('comp-apparatus-scattering-135')

        self.configure(source_mode=2)
        expect(beam).to_have_attribute('aria-label', 'γ 刻度参考源直达 NaI(Tl) 探测器')
        expect(detector).to_contain_text('刻度直达')
        expect(setup.locator('[data-angle]')).to_have_attribute('data-angle', '0')
        self.assertGreater(target.bounding_box()['y'], detector.bounding_box()['y'])
        direct_with_target = beam.evaluate('canvas => canvas.toDataURL()')
        self.configure(scattering_angle_deg=90)
        expect(beam).to_have_attribute('aria-label', 'γ 刻度参考源直达 NaI(Tl) 探测器')
        self.assertEqual(beam.evaluate('canvas => canvas.toDataURL()'), direct_with_target)
        self.configure(target_present=0)
        expect(setup.locator('[data-target]')).to_have_attribute('data-target', 'empty')
        expect(beam).to_have_attribute('aria-label', 'γ 刻度参考源直达 NaI(Tl) 探测器')
        self.assertFalse(self.state()['particle_flow'])
        self.screenshot('comp-apparatus-calibration-direct')

        page.locator('#show-connections').click()
        dialog = page.locator('#connections')
        expect(dialog.locator('.markdown-body p')).to_have_count(2)
        expect(dialog.locator('.markdown-body')).to_contain_text('不受散射体与散射角影响')
        bounds = dialog.bounding_box()
        self.assertGreaterEqual(bounds['x'], 0)
        self.assertGreaterEqual(bounds['y'], 0)
        self.assertLessEqual(bounds['x'] + bounds['width'], 1366)
        self.assertLessEqual(bounds['y'] + bounds['height'], 768)
        self.screenshot('comp-apparatus-overview')
        page.keyboard.press('Escape')
        expect(dialog).not_to_be_visible()

        page.locator('[data-page=materials]').click()
        reader = page.locator('#student-page-body')
        expect(reader.locator('h2').first).to_have_text('实验简介与目的')
        expect(reader.locator('pre').first).to_be_visible()
        expect(reader.locator('table').first).to_be_visible()
        discussion = reader.locator('ol').filter(has_text='统计误差棒')
        expect(discussion.locator('li')).to_have_count(5)
        expect(discussion.locator('li:nth-child(3) pre')).to_contain_text('u(Y_corr)')
        self.assertNotIn('```', reader.inner_text())
        expect(reader).to_contain_text('Klein-Nishina')
        for hidden in ('0.018', '6.0 s⁻¹', '8.0 s⁻¹', 'K = 2', 'σ(E)'):
            self.assertNotIn(hidden, reader.inner_text())
        self.assertEqual(page.evaluate('document.documentElement.scrollWidth'), 1366)
        self.assertTrue(reader.locator('.reader-table').evaluate_all(
            'tables => tables.every(t => t.clientWidth > 0 && t.scrollWidth <= t.clientWidth)'))
        expect(page.locator('#student-page-back')).to_be_in_viewport()
        self.screenshot('comp-reader-1366x768')

    def collect(self, duration):
        self.page.locator('[data-page=instrument]').click()
        self.page.get_by_role('tab', name='采集', exact=True).click()
        fixtures.start_collection(self, duration)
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

    def test_three_line_calibration_scatter_and_portable_spectra(self):
        page = self.page
        self.enter('compton')
        self.configure(source_mode=2)
        self.action('output', lambda: page.locator('#output-compton_detector').check())
        page.locator('[data-part=mca]').click()
        page.locator('#open-instrument').click()
        reference = self.collect(60)
        low = self.roi(94, 150)
        high = self.roi(600, 724)
        self.assertAlmostEqual(low['centroid'], 122.1, delta=1.5)
        self.assertAlmostEqual(high['centroid'], 661.7, delta=1.5)
        page.locator('.calibration-tools summary').click()
        for field, value in [('c1', low['centroid']), ('e1', 0.1221),
                             ('c2', high['centroid']), ('e2', 0.6617)]:
            page.locator(f'#calibrate [name={field}]').fill(str(value))
        self.action('calibrate', lambda: page.locator('#calibrate button').click())
        middle = self.roi(455, 565)
        self.assertAlmostEqual(middle['coordinate'], 0.5110, delta=0.002)
        page.locator('#save-calibration').click()
        page.locator('#calibration-name').fill('γ 参考能量刻度')
        self.action('cache_calibration', lambda: page.locator('#calibration-save-confirm').click())
        expect(page.locator('#calibration-notice')).to_contain_text('刻度已保存')
        calibration_id = self.state()['cached_calibrations'][0]['id']
        reference_id = self.save_spectrum('γ 刻度参考谱')

        self.configure(source_mode=1, scattering_angle_deg=135)
        background = self.collect(60)
        self.assertGreater(sum(background), 0)
        background_id = self.save_spectrum('无靶本底')
        self.configure(target_present=1)
        scattered = self.collect(60)
        self.assertGreater(sum(scattered), sum(background))
        roi = self.roi(165, 247)
        expected_mev = 0.6617 / (1 + 0.6617 / 0.5110 * (1 - cos(radians(135))))
        self.assertAlmostEqual(roi['coordinate'], expected_mev, delta=0.002)
        self.action('analysis', lambda: page.locator('#energy').check())
        expect(page.locator('#energy')).to_be_checked()
        self.screenshot('comp-scatter-135-spectrum')
        scattered_id = self.save_spectrum('135° 有靶散射谱')
        spectra = {reference_id: reference, background_id: background, scattered_id: scattered}

        page.locator('[data-page=records]').click()
        expect(page.locator('#products .product')).to_have_count(4)
        with page.expect_download() as download:
            page.locator('#download-experiment').click()
        self.assertRegex(download.value.suggested_filename, r'^COMP_\d{8}-\d{6}-\d{6}\.nuclemu$')
        path = Path(self.folder.name, download.value.suggested_filename)
        download.value.save_as(path)
        package = load_package(path)
        self.assertEqual(package['definition']['id'], 'compton')
        for item in package['items']:
            if item['kind'] != 'measurement':
                continue
            self.assertEqual(item['calibration_id'], calibration_id)
            row, = item['document']['segments']
            self.assertEqual(row['readings']['mca'], spectra[item['id']])

        page.locator('#menu-file').click()
        page.locator('#leave').click()
        page.locator('#discard').click()
        expect(page.locator('#catalog')).to_be_visible()
        page.locator('#open-package').set_input_files(path)
        expect(page.locator('#workspace')).to_be_visible()
        self.assertFalse(self.state()['any_running'])
        self.assertFalse(self.state()['output_enabled']['compton_detector'])
        page.locator('[data-page=instrument]').click()
        self.analysis()
        for identity, counts in spectra.items():
            selected = self.action('select', lambda: page.locator('#sample').select_option(identity))
            self.assertEqual(selected['selected_observation']['id'], identity)
            expect(page.locator('#sample')).to_have_value(identity)
            observation = self.state()['selected_observation']
            self.assertEqual(observation['id'], identity)
            self.assertEqual(observation['counts'], counts)
            self.assertEqual(observation['exposure_s'], 60)
        self.assertAlmostEqual(self.roi(165, 247)['coordinate'], expected_mev, delta=0.002)
