"""Desktop XSA apparatus, spectrometer, calibration and data exchange."""

import json
from pathlib import Path
import unittest

from nuclemu.exchange import decode_measurement, load_item, load_package
from nuclemu.experiments.xray import EXPERIMENT
import test_catalog_records_browser as fixtures
import test_relativistic_browser as rel
import test_spectrum_workspace_browser as spectrum

if fixtures.sync_playwright:
    from playwright.sync_api import expect


@unittest.skipUnless(fixtures.sync_playwright, 'Install Playwright to run desktop checks')
class XrayBrowserTests(unittest.TestCase):
    setUp = fixtures.CatalogRecordsBrowserTests.setUp
    stop_server = fixtures.CatalogRecordsBrowserTests.stop_server
    enter = fixtures.CatalogRecordsBrowserTests.enter
    screenshot = fixtures.CatalogRecordsBrowserTests.screenshot
    set_part = spectrum.SpectrumWorkspaceBrowserTests.set_part
    state = spectrum.SpectrumWorkspaceBrowserTests.state
    analysis = spectrum.SpectrumWorkspaceBrowserTests.analysis
    roi = spectrum.SpectrumWorkspaceBrowserTests.roi
    start_collection = spectrum.SpectrumWorkspaceBrowserTests.start_collection
    collect = rel.RelativisticBrowserTests.collect
    action = rel.RelativisticBrowserTests.action
    save_spectrum = rel.RelativisticBrowserTests.save_spectrum

    def configure(self, **settings):
        self.set_part('absorber', settings)
        return self.state()

    def set_output(self, enabled):
        page = self.page
        page.locator('[data-page=setup]').click()
        page.locator('#operation-tab').click()
        switch = page.locator('#output-xsa_spectrum')
        state = self.action('output', lambda: switch.set_checked(enabled))
        self.assertEqual(state['output_enabled'], {'xsa_spectrum': enabled})
        expect(page.locator('[data-wire=mca]')).to_have_attribute('data-powered', str(enabled).lower())
        return state

    def test_apparatus_paths_materials_and_student_presentation(self):
        page = self.page
        card = page.locator('.course').filter(has=page.locator('[data-experiment=xray]'))
        cover = card.locator('.illustration img')
        expect(card.locator('h3')).to_have_text('X 射线能谱与衰减')
        expect(cover).to_have_attribute('src', '/cover-xray-spectroscopy.webp')
        expect(cover).to_have_attribute('alt', 'Mo Kα X 射线穿过薄铝箔后强度减弱，透射光到达硅探测器。定性示意，非按比例。')
        self.assertEqual(cover.evaluate('async img => { await img.decode(); return [img.naturalWidth, img.naturalHeight] }'),
                         [960, 600])
        cover.scroll_into_view_if_needed()
        self.screenshot('xsa-catalogue-1366x768')

        self.enter('xray')
        page.get_by_role('checkbox', name='动画').uncheck()
        bench = page.locator('#apparatus')
        absorber = bench.locator('[data-part=absorber]')
        beam = bench.locator('.particle-flow')
        summary = page.locator('.foil-summary')
        expect(bench).to_have_attribute('data-plane', 'linear-bench')
        expect(bench.locator('[data-part=source] img')).to_have_attribute('src', '/part-source-empty-side.webp')
        expect(bench.locator('[data-asset]')).to_have_count(1)
        expect(bench.locator('[data-asset=mca]')).to_have_attribute('src', '/rig-mca.webp')
        expect(beam).to_have_attribute('aria-label', '空源座，无入射 X 射线束')
        self.assertEqual(self.state()['particle_flow']['path'], [])
        expect(summary).to_contain_text('0 µm')
        expect(summary).to_contain_text('0 mg/cm²')
        self.screenshot('xsa-empty-1366x768')

        colours = []
        for material, name, symbol, thickness, density in (
            (0, '铝箔', 'Al', 500, 134.95),
            (1, '铜箔', 'Cu', 40, 35.84),
            (2, '锆箔', 'Zr', 50, 32.53),
        ):
            state = self.configure(source_mode=1, absorber_material=material, foil_count=2)
            output, = state['definition']['outputs']
            self.assertRegex(output['response'], r'^sha256:[0-9a-f]{64}$')
            for private in ('Si-PIN X 射线能谱有效模型', 'mass_attenuation', '0.00046', '76.1155'):
                self.assertNotIn(private, json.dumps(state, ensure_ascii=False))
            flow = state['particle_flow']
            self.assertEqual(set(flow), {'kind', 'path', 'material', 'thickness_um', 'areal_density_g_cm2'})
            self.assertEqual(flow['path'], ['source', 'absorber', 'detector'])
            self.assertEqual((flow['kind'], flow['material'], flow['thickness_um']), ('xray', symbol, thickness))
            self.assertAlmostEqual(flow['areal_density_g_cm2'] * 1000, density, delta=0.0051)
            expect(summary).to_contain_text(f'{name}（{symbol}）· 2 片')
            expect(summary).to_contain_text(f'{thickness} µm')
            expect(summary).to_contain_text(f'{density} mg/cm²')
            expect(bench.locator('[data-sheet]')).to_have_attribute('data-sheet', '2')
            plate = bench.locator(f'[data-material={symbol}] rect')
            expect(plate).to_be_visible()
            colours.append(plate.get_attribute('fill'))
            self.screenshot(f'xsa-mo-{symbol.lower()}-1366x768')
        self.assertEqual(len(set(colours)), 3)
        expect(beam).to_have_attribute('aria-label', 'Mo 靶 X 射线经吸收片架照射硅 PIN 探测器')
        before = absorber.bounding_box()['y']
        self.assertEqual(self.configure(source_mode=2)['particle_flow']['path'], ['source', 'detector'])
        expect(bench).to_have_attribute('data-direct', 'true')
        expect(absorber).to_contain_text('已让开光路')
        expect(beam).to_have_attribute('aria-label', 'X 射线刻度参考源直达硅 PIN 探测器')
        self.assertLess(absorber.bounding_box()['y'], before)
        self.assertLess(absorber.bounding_box()['y'] + absorber.bounding_box()['height'],
                        bench.locator('[data-part=source]').bounding_box()['y'])
        expect(summary).to_contain_text('锆箔（Zr）· 2 片')
        self.screenshot('xsa-reference-1366x768')

        page.locator('#show-connections').click()
        overview = page.locator('#connections')
        expect(overview.locator('.markdown-body')).to_contain_text('吸收片架让开、射线直达探测器')
        self.screenshot('xsa-connections-1366x768')
        page.keyboard.press('Escape')
        page.locator('[data-page=materials]').click()
        reader = page.locator('#student-page-body')
        expect(reader.locator('h2').first).to_have_text('实验简介与目的')
        expect(reader.locator('table').first).to_be_visible()
        self.assertEqual(page.evaluate('document.documentElement.scrollWidth'), 1366)

    def test_output_gate_three_line_calibration_and_portable_reopen(self):
        page = self.page
        self.enter('xray')
        self.configure(source_mode=2, foil_count=2)
        page.locator('[data-part=mca]').click()
        page.locator('#open-instrument').click()
        page.get_by_role('tab', name='采集', exact=True).click()
        page.locator('#mode').select_option('timed')
        page.locator('#duration').fill('4')
        page.locator('#apply-acquisition').click()
        started = self.action('start', page.locator('#start').click)
        self.assertEqual(started['output_enabled'], {'xsa_spectrum': False})
        self.assertEqual(started['gates'], {'mca': True})
        self.now += 1
        expect(page.locator('#exposure')).to_have_text('1 s')
        zero = self.state()['instrument']['counts']
        self.assertEqual((len(zero), sum(zero)), (1024, 0))
        self.assertEqual(self.set_output(True)['gates'], {'mca': True})
        page.locator('[data-page=instrument]').click()
        self.now += 2
        expect(page.locator('#exposure')).to_have_text('3 s')
        observed = self.state()['instrument']['counts']
        self.assertGreater(sum(observed), 0)
        self.assertEqual(self.set_output(False)['gates'], {'mca': True})
        page.locator('[data-page=instrument]').click()
        self.now += 1
        expect(page.locator('#gate-status')).to_have_attribute('data-running', 'false')
        expect(page.locator('#exposure')).to_have_text('4 s')
        assert self.state()['instrument']['counts'] == observed
        self.assertEqual(self.set_output(True)['gates'], {'mca': False})

        reference = self.collect(60)
        low = self.roi(138, 155)
        high = self.roi(646, 670)
        page.locator('.calibration-tools summary').click()
        for field, value in [('c1', low['centroid']), ('e1', 5.895), ('c2', high['centroid']), ('e2', 26.345)]:
            page.locator(f'#calibrate [name={field}]').fill(str(value))
        self.action('calibrate', page.locator('#calibrate button').click)
        middle = self.roi(338, 358)
        self.assertAlmostEqual(middle['coordinate'], 13.946, delta=0.015)
        self.assertEqual(middle['unit'], 'keV')
        page.locator('#save-calibration').click()
        page.locator('#calibration-name').fill('X 射线两点能量刻度')
        calibrated = self.action('cache_calibration', page.locator('#calibration-save-confirm').click)
        calibration = calibrated['calibration']
        self.assertEqual(calibration['conditions'], {})
        self.assertEqual(calibration['domain'], [0, 1023])
        self.action('analysis', lambda: page.locator('#energy').check())
        self.screenshot('xsa-kev-reference-spectrum-1366x768')
        stored = {self.save_spectrum('刻度参考谱'): reference}

        for material, title in ((0, 'Mo 靶铝箔'), (1, 'Mo 靶铜箔'), (2, 'Mo 靶锆箔')):
            self.configure(source_mode=1, absorber_material=material)
            counts = self.collect(60)
            peak = self.roi(428, 443)
            self.assertEqual(self.state()['calibration'], calibration)
            self.assertAlmostEqual(peak['coordinate'], 17.444, delta=0.020)
            stored[self.save_spectrum(title)] = counts
        self.configure(source_mode=0)
        self.assertEqual(self.state()['calibration'], calibration)

        page.locator('[data-page=records]').click()
        identity = next(reversed(stored))
        record = page.locator(f'[data-key="r/{identity}"]')
        record.locator('input').check()
        for extension in ('csv', 'json'):
            record.locator('select').select_option(extension)
            with page.expect_download() as download:
                page.locator('#export').click()
            path = Path(self.folder.name, f'XSA-spectrum.{extension}')
            download.value.save_as(path)
            decoded = decode_measurement(load_item(path), EXPERIMENT, 'mca')
            assert list(decoded.snapshot.counts) == stored[identity]
            self.assertEqual(decoded.calibration.document(), calibration)

        with page.expect_download() as download:
            page.locator('#download-experiment').click()
        self.assertRegex(download.value.suggested_filename, r'^XSA_\d{8}-\d{6}-\d{6}\.nuclemu$')
        package = Path(self.folder.name, download.value.suggested_filename)
        download.value.save_as(package)
        document = load_package(package)
        self.assertEqual({item['id'] for item in document['items'] if item['kind'] == 'measurement'}, stored.keys())
        for item_id, counts in stored.items():
            saved = decode_measurement(document, EXPERIMENT, 'mca', item_id)
            assert list(saved.snapshot.counts) == counts
            self.assertEqual(saved.calibration.document(), calibration)

        page.locator('#menu-file').click()
        page.locator('#leave').click()
        page.locator('#discard').click()
        expect(page.locator('#catalog')).to_be_visible()
        fixtures.open_package(self, package)
        self.assertEqual(self.state()['output_enabled'], {'xsa_spectrum': False})
        self.assertEqual(self.state()['gates'], {'mca': False})
        page.locator('[data-page=instrument]').click()
        self.analysis()
        for item_id, counts in stored.items():
            selected = self.action('select', lambda: page.locator('#sample').select_option(item_id))
            assert selected['selected_observation']['counts'] == counts
            self.assertEqual(selected['calibration'], calibration)
        self.screenshot('xsa-reopened-spectrum-1366x768')
