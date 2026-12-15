"""Run the GSC apparatus, two independent gates and portable results on desktop."""

from pathlib import Path
import unittest

from nuclemu.exchange import load_package
import test_catalog_records_browser as fixtures
import test_compton_browser as compton
import test_spectrum_workspace_browser as spectrum

if fixtures.sync_playwright:
    from playwright.sync_api import expect


@unittest.skipUnless(fixtures.sync_playwright, 'Install Playwright to run desktop checks')
class ScintillationBrowserTests(unittest.TestCase):
    setUp = fixtures.CatalogRecordsBrowserTests.setUp
    stop_server = fixtures.CatalogRecordsBrowserTests.stop_server
    enter = fixtures.CatalogRecordsBrowserTests.enter
    screenshot = fixtures.CatalogRecordsBrowserTests.screenshot
    state = spectrum.SpectrumWorkspaceBrowserTests.state
    analysis = spectrum.SpectrumWorkspaceBrowserTests.analysis
    roi = spectrum.SpectrumWorkspaceBrowserTests.roi
    action = compton.ComptonBrowserTests.action

    def configure(self, **settings):
        page = self.page
        page.locator('[data-page=setup]').click()
        page.locator('#operation-tab').click()
        for key, value in settings.items():
            field = page.locator(f'#component [name={key}]')
            if key == 'source_mode':
                field.select_option(str(value))
            else:
                field.fill(str(value))
        state = self.action('configure', lambda: page.get_by_role('button', name='应用参数').click())
        self.assertEqual({key: state['settings'][key] for key in settings}, settings)
        return state

    def select_instrument(self, device):
        self.page.locator('[data-page=instrument]').click()
        selector = self.page.locator('#device')
        if selector.input_value() != device:
            self.action('device', lambda: selector.select_option(device))
        if device == 'mca':
            self.page.get_by_role('tab', name='采集', exact=True).click()

    def start_timed(self, device, duration):
        self.select_instrument(device)
        page = self.page
        if self.state()['instrument']['stop_reason'] == 'time_limit':
            cleared = self.action('begin_clear_group', page.locator('#clear').click)
            if cleared.get('clear_confirmation'):
                self.action('finish_clear_group', page.locator('#clear-discard').click)
        page.locator('#mode').select_option('timed')
        page.locator('#duration').fill(str(duration))
        page.locator('#apply-acquisition').click()
        state = self.action('start', page.locator('#start').click)
        expect(page.locator('#gate-status')).to_have_attribute('data-running', 'true')
        return state

    def save_measurement(self, device, title):
        self.select_instrument(device)
        page = self.page
        page.locator('#save-current').click()
        page.locator('#measurement-name').fill(title)
        state = self.action('commit_snapshot_group', page.locator('#measurement-save-confirm').click)
        return state['snapshots'][-1]['item_id']

    def test_catalogue_reader_and_dual_apparatus_at_desktop_size(self):
        page = self.page
        card = page.locator('.course').filter(has=page.locator('[data-experiment=scintillation]'))
        expect(card.locator('h3')).to_have_text('闪烁探测器的 γ 射线测量')
        expect(card.locator('.course-intro')).to_contain_text('铅吸收片')
        expect(card.locator('.illustration > img')).to_have_attribute('src', '/cover-gamma-scintillation.webp')
        self.enter('scintillation')
        self.assertEqual(page.viewport_size, {'width': 1366, 'height': 768})
        page.get_by_role('checkbox', name='动画').uncheck()
        apparatus = page.locator('#apparatus')
        source = apparatus.locator('[data-part=source]')
        absorber = apparatus.locator('[data-part=absorber]')
        beam = apparatus.locator('.particle-flow')
        expect(apparatus.locator('[data-loaded]')).to_have_attribute('data-loaded', 'false')
        expect(apparatus.locator('[data-sheet]')).to_have_attribute('data-sheet', '0')
        expect(apparatus.locator('[data-wire][data-powered=false]')).to_have_count(2)
        expect(beam).to_have_attribute('aria-label', '空源座')
        expect(apparatus.locator('[data-part=mca]')).to_be_visible()
        expect(apparatus.locator('[data-part=counter]')).to_be_visible()

        self.configure(source_mode=1, lead_mm=3)
        lead = apparatus.locator('[data-material=Pb] rect')
        thin = lead.bounding_box()['width']
        cs = self.configure(lead_mm=20)
        expect(source).to_contain_text('Cs-137 γ 源')
        expect(absorber).to_contain_text('20 mm')
        self.assertGreater(lead.bounding_box()['width'], thin)
        self.assertLess(absorber.bounding_box()['y'], source.bounding_box()['y'])
        expect(beam).to_have_attribute('aria-label', 'Cs-137 γ 源经铅吸收片架照射 NaI(Tl) 探测器')
        cs_diagram = beam.evaluate('canvas => canvas.toDataURL()')
        self.assertEqual(cs['particle_flow'], {
            'kind': 'scintillation', 'path': ['source', 'absorber', 'detector'], 'absorber_present': True,
        })
        self.screenshot('gsc-apparatus-cs-lead')

        reference = self.configure(source_mode=2)
        expect(source).to_contain_text('γ 刻度参考源')
        expect(beam).to_have_attribute('aria-label', 'γ 刻度参考源直达 NaI(Tl) 探测器')
        self.assertNotEqual(beam.evaluate('canvas => canvas.toDataURL()'), cs_diagram)
        self.assertEqual(reference['particle_flow']['path'], ['source', 'detector'])
        self.assertLess(absorber.bounding_box()['y'] + absorber.bounding_box()['height'],
                        source.bounding_box()['y'])
        self.assertTrue(beam.evaluate('''c => {
            const data = c.getContext('2d').getImageData(0,0,c.width,c.height).data
            const rows = new Set()
            for (let i=0; i<data.length; i+=4)
                if (data[i+3]>120 && data[i]>data[i+2]*2) rows.add(Math.floor(i/4/c.width))
            return rows.size > 0 && Math.max(...rows)-Math.min(...rows) < c.height*.04
        }'''))
        self.screenshot('gsc-apparatus-reference')

        page.locator('#show-connections').click()
        overview = page.locator('#connections')
        expect(overview.locator('.markdown-body')).to_contain_text('多道谱仪')
        expect(overview.locator('.markdown-body')).to_contain_text('积分计数器')
        bounds = overview.bounding_box()
        self.assertLessEqual(bounds['y'] + bounds['height'], 768)
        self.screenshot('gsc-overview')
        page.keyboard.press('Escape')

        page.locator('[data-page=materials]').click()
        reader = page.locator('#student-page-body')
        expect(reader.locator('h2').first).to_have_text('实验简介与目的')
        expect(reader).to_contain_text('能量刻度')
        expect(reader.locator('table').first).to_be_visible()
        text = reader.inner_text()
        for hidden in ('0.12485', '244.8117', '(V/800)^6'):
            self.assertNotIn(hidden, text)
        self.assertEqual(page.evaluate('document.documentElement.scrollWidth'), 1366)
        self.screenshot('gsc-student-reader')

    def test_independent_gates_conditioned_calibration_and_portable_reopen(self):
        page = self.page
        self.enter('scintillation')
        self.configure(source_mode=2)
        expect(page.locator('#setup').get_by_role('switch')).to_have_count(1)
        opened = self.action('output', page.locator('#output-gsc_spectrum').check)
        self.assertEqual(opened['output_enabled'], {'gsc_spectrum': True, 'gsc_counter': True})

        expect(page.locator('[data-wire][data-powered=true]')).to_have_count(2)
        mca_only = self.start_timed('mca', 120)
        self.assertEqual(mca_only['gates'], {'mca': True, 'counter': False})
        simultaneous = self.start_timed('counter', 2)
        self.assertEqual(simultaneous['gates'], {'mca': True, 'counter': True})
        self.now += 2
        expect(page.locator('#gate-status')).to_have_attribute('data-running', 'false')
        expect(page.locator('#exposure')).to_have_text('2 s')
        self.assertEqual(self.state()['gates'], {'mca': True, 'counter': False})
        self.now += 118
        self.select_instrument('mca')
        expect(page.locator('#exposure')).to_have_text('120 s')

        low = self.roi(47, 75)['centroid']
        high = self.roi(620, 712)['centroid']
        self.assertAlmostEqual(low, 61.05, delta=1)
        self.assertAlmostEqual(high, 666.25, delta=1)
        page.locator('.calibration-tools summary').click()
        for field, value in [('c1', low), ('e1', 0.1221), ('c2', high), ('e2', 1.3325)]:
            page.locator(f'#calibrate [name={field}]').fill(str(value))
        calibration = self.action('calibrate', page.locator('#calibrate button').click)['calibration']
        self.assertEqual(calibration['conditions'], {'high_voltage_v': 800})
        self.assertAlmostEqual(self.roi(294, 368)['coordinate'], 0.6617, delta=0.003)
        self.action('analysis', page.locator('#energy').check)
        page.locator('#save-calibration').click()
        page.locator('#calibration-name').fill('800 V γ 参考刻度')
        self.action('cache_calibration', page.locator('#calibration-save-confirm').click)
        expect(page.locator('#calibration-notice')).to_contain_text('刻度已保存')
        self.screenshot('gsc-calibrated-spectrum')

        self.configure(lead_mm=7)
        self.select_instrument('mca')
        self.assertEqual(self.state()['calibration'], calibration)
        self.configure(high_voltage_v=900)
        self.start_timed('mca', 30)
        self.now += 30
        expect(page.locator('#exposure')).to_have_text('30 s')
        shifted = self.roi(610, 730)
        self.assertAlmostEqual(shifted['centroid'], 670.7, delta=3)
        self.assertIsNone(shifted['coordinate'])
        expect(page.locator('#energy')).to_be_disabled()
        self.screenshot('gsc-shifted-channel-spectrum')

        self.configure(high_voltage_v=800, source_mode=1)
        self.start_timed('mca', 30)
        self.start_timed('counter', 30)
        self.now += 30
        expect(page.locator('#exposure')).to_have_text('30 s')
        measured = self.state()
        counts = {device: details['counts'] for device, details in measured['instruments'].items()}
        self.assertGreater(sum(counts['mca']), 0)
        self.assertGreaterEqual(counts['counter'][0], sum(counts['mca'][80:]))
        self.screenshot('gsc-integral-counter')
        saved = {'counter': self.save_measurement('counter', '铅片 7 mm 积分计数'),
                 'mca': self.save_measurement('mca', '铅片 7 mm Cs-137 谱')}
        self.assertEqual(self.state()['calibration'], calibration)
        page.locator('[data-page=records]').click()
        expect(page.locator('#products .product').filter(has_text='铅片 7 mm')).to_have_count(2)
        with page.expect_download() as download:
            page.locator('#download-experiment').click()
        path = Path(self.folder.name, download.value.suggested_filename)
        self.assertTrue(path.name.startswith('GSC_'))
        download.value.save_as(path)
        package = load_package(path)
        self.assertEqual(package['definition']['id'], 'scintillation')
        items = {item['id']: item for item in package['items']}
        self.assertEqual(items[items[saved['mca']]['calibration_id']]['document'], calibration)
        for device, identity in saved.items():
            measurement = items[identity]['document']
            self.assertEqual(measurement['segments'][0]['settings']['lead_mm'], 7)
            self.assertEqual(measurement['segments'][0]['readings'][device], counts[device])

        page.locator('#menu-file').click()
        page.locator('#leave').click()
        page.locator('#discard').click()
        expect(page.locator('#catalog')).to_be_visible()
        page.locator('#open-package').set_input_files(path)
        expect(page.locator('#workspace')).to_be_visible()
        self.assertEqual(self.state()['output_enabled'], {'gsc_spectrum': False, 'gsc_counter': False})
        for device in saved:
            self.select_instrument(device)
            fixtures.measurement_operation(page, 'cache')
            page.locator('#measurement-confirm').click()
            expect(page.locator('#exposure')).to_have_text('30 s')
            self.assertEqual(self.state()['instrument']['counts'], counts[device])
        self.assertEqual(self.state()['calibration'], calibration)
