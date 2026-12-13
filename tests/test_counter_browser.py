"""Desktop counter workflows: generic courses, raw counts and dual-window changes."""

import json
import math
from pathlib import Path
import unittest

import test_catalog_records_browser as fixtures
from nuclemu.results import net_count_rate

try:
    from playwright.sync_api import expect
except ImportError:
    expect = None


ZERO_COURSE = '''
from nuclemu.core import Component, Device, Experiment, Parameter, SignalOutput

def count(settings, start, end, rng):
    background = int(3 * end) - int(3 * start)
    return {'meter': [background if settings['mode'] == 5 else 0]}
EXPERIMENT = Experiment('zero-counter', '零计数实验', '检查整数计数与曝光',
    (Parameter('mode', '源模式', '', 5, 0, 5, True, options=((5,'测本底'),(0,'测样品'))),),
    (Device('meter','counter','计数器',input='meter',background_conditions={'mode':5}),), count,
    outputs=(SignalOutput('meter', '计数输入'),),
    components=(Component('holder','source','源座',parameters=('mode',)),
                Component('detector','detector','探测器',output='meter'),
                Component('meter','instrument','计数器',device='meter')))
'''


@unittest.skipUnless(fixtures.sync_playwright, 'Install Playwright to run browser checks')
class CounterBrowserTests(unittest.TestCase):
    setUp = fixtures.CatalogRecordsBrowserTests.setUp
    stop_server = fixtures.CatalogRecordsBrowserTests.stop_server
    screenshot = fixtures.CatalogRecordsBrowserTests.screenshot
    enter = fixtures.CatalogRecordsBrowserTests.enter
    collect = fixtures.CatalogRecordsBrowserTests.collect

    def state(self):
        return self.page.request.get(self.url + '/api/state').json()

    def configure(self, key, value):
        self.page.locator('[data-page=setup]').click()
        self.page.locator('#operation-tab').click()
        field = self.page.locator(f'[name="{key}"]')
        if field.input_value() == str(value):
            self.page.locator('[data-page=instrument]').click()
            return
        if field.evaluate('(e) => e.tagName') == 'SELECT':
            field.select_option(str(value))
        else:
            field.fill(str(value))
        with self.page.expect_response(lambda r: r.url.endswith('/api/action') and
                                       r.request.post_data_json.get('action') == 'configure') as result:
            self.page.locator('#operation-panel form button').click()
        self.assertTrue(result.value.ok, result.value.text())
        expect(field).to_have_value(str(value))
        self.page.locator('[data-page=instrument]').click()

    def export_row(self, index, device):
        self.page.locator('[data-page=records]').click()
        row = self.page.locator('#products .product').nth(index)
        row.locator('input[type=checkbox]').check()
        row.locator('select').select_option('json')
        with self.page.expect_download() as download:
            self.page.locator('#export').click()
        path = Path(self.folder.name, f'{device}-{index}.json')
        download.value.save_as(path)
        row.locator('input[type=checkbox]').uncheck()
        items = json.loads(path.read_text(encoding='utf-8'))['items']
        return next(item['document'] for item in items if item['document']['snapshot']['device'] == device)

    def test_beta_raw_measurements_keep_exposures_and_counts_after_reopen(self):
        self.enter('beta')
        measurements = []
        for index, (source, seconds) in enumerate(((0, 2.5), (1, 4.25), (0, 1.25))):
            self.configure('source_present', source)
            self.collect(seconds)
            fixtures.expect_counter_exposure(self.page, seconds)
            fixtures.measurement_operation(self.page, 'save')
            exported = self.export_row(index, 'counter')
            self.assertEqual(exported['snapshot']['exposure_s'], seconds)
            self.assertEqual({s['settings']['source_present'] for s in exported['segments']}, {source})
            measurements.append(exported)
        self.page.locator('[data-page=instrument]').click()
        expect(self.page.locator('#background, #counter-analysis')).to_have_count(0)
        bg, sample, other_bg = measurements
        ns, nb = (sum(s['readings']['counter'][0] for s in item['segments']) for item in (sample, bg))
        self.assertGreater(ns, 0)
        net, error = net_count_rate(ns, 4.25, nb, 2.5)
        self.assertAlmostEqual(net, ns / 4.25 - nb / 2.5)
        self.assertAlmostEqual(error, math.sqrt(ns / 4.25**2 + nb / 2.5**2))
        self.assertNotEqual(bg['snapshot']['acquisition'], other_bg['snapshot']['acquisition'])
        path = fixtures.save_and_exit(self, 'beta-records.nuclemu')
        fixtures.open_package(self, path)
        for index, measurement in enumerate(measurements):
            self.assertEqual(self.export_row(index, 'counter'), measurement)

    def test_source_change_during_acquisition_preserves_both_gates_and_window_parts(self):
        self.enter('beta')
        self.configure('source_present', 0)
        fixtures.enable_output(self)
        for device in ('counter', 'counter_b'):
            with self.page.expect_response(lambda r: r.url.endswith('/api/action') and
                                           r.request.post_data_json.get('action') == 'window_config') as changed:
                self.page.locator(f'#window-size-{device}').fill('1.5')
                self.page.locator(f'#window-size-{device}').press('Tab')
            self.assertTrue(changed.value.ok, changed.value.text())
        self.page.locator('#mode').select_option('timed')
        self.page.locator('#duration').fill('1.5')
        with self.page.expect_response(lambda r: r.url.endswith('/api/action') and
                                       r.request.post_data_json.get('action') == 'start_group') as started:
            self.page.locator('#start').click()
        self.assertTrue(started.value.ok, started.value.text())
        self.assertEqual(self.state()['gates'], {'counter': True, 'counter_b': True})
        self.now = .25
        self.configure('source_present', 1)
        self.assertEqual(self.state()['gates'], {'counter': True, 'counter_b': True})
        self.now = 1.5
        expect(self.page.locator('#stop')).to_be_disabled()
        expect(self.page.locator('.counter-window')).to_have_count(2)
        for panel in self.page.locator('.counter-window').all():
            expect(panel.locator('tbody tr')).to_have_count(1)
        state = self.state()
        for device in ('counter', 'counter_b'):
            window, = state['counter_windows'][device]
            self.assertEqual((window['start_exposure_s'], window['end_exposure_s']), (0, 1.5))
            self.assertEqual([p['settings']['source_present'] for p in window['parts']], [0, 1, 1])
            self.assertEqual([(p['start_s'], p['end_s']) for p in window['parts']], [(0, .25), (.25, 1), (1, 1.5)])
            self.assertEqual(sum(p['readings'][device][0] for p in window['parts']), window['counts'][0])
        expect(self.page.locator('#background, #counter-analysis')).to_have_count(0)

    def test_external_zero_count_is_exported_and_negative_net_is_calculated_locally(self):
        Path(self.folder.name, 'zero.py').write_text(ZERO_COURSE, encoding='utf-8')
        from nuclemu.catalog import discover
        self.server.app.definitions = discover([self.folder.name])
        self.page.reload()
        self.enter('zero-counter')
        expect(self.page.locator('[name=mode]')).to_have_value('5')
        self.collect(1)
        expect(self.page.locator('#current-readout')).to_have_text('3 次')
        fixtures.measurement_operation(self.page, 'save')
        self.configure('mode', 0)
        self.collect(1)
        expect(self.page.locator('#current-readout')).to_have_text('0 次')
        expect(self.page.locator('#exposure')).to_have_text('1 s')
        fixtures.measurement_operation(self.page, 'save')
        background, = self.export_row(0, 'meter')['segments']
        sample, = self.export_row(1, 'meter')['segments']
        background_counts, = background['readings']['meter']
        sample_counts, = sample['readings']['meter']
        background_exposure = background['end_s'] - background['start_s']
        sample_exposure = sample['end_s'] - sample['start_s']
        self.assertEqual((background['settings']['mode'], background_counts, background_exposure), (5, 3, 1))
        self.assertEqual((sample['settings']['mode'], sample_counts, sample_exposure), (0, 0, 1))
        self.assertEqual(net_count_rate(sample_counts, sample_exposure, background_counts, background_exposure),
                         (-3, math.sqrt(3)))
        self.page.locator('[data-page=instrument]').click()
        expect(self.page.locator('#background, #counter-analysis')).to_have_count(0)
        self.screenshot('counter-zero-raw')

    def test_shared_source_for_external_counters_keeps_generic_editor_and_bindings(self):
        from dataclasses import replace
        from nuclemu.catalog import discover
        from nuclemu.core import Component, Device
        Path(self.folder.name, 'zero.py').write_text(ZERO_COURSE, encoding='utf-8')
        definitions = discover([self.folder.name])
        old = definitions['zero-counter']
        definitions['zero-counter'] = replace(old, devices=(*old.devices,
            Device('second', 'counter', '第二计数器', input='meter', background_conditions={'mode': 5})),
            components=(*old.components, Component('second', 'instrument', '第二计数器', device='second')),
            model=lambda settings, start, end, rng: {'meter': (int(3 * end) - int(3 * start),)})
        self.server.app.definitions = definitions
        self.page.reload()
        self.enter('zero-counter')
        expect(self.page.locator('[name=mode]')).to_be_visible()
        self.configure('mode', 0)
        fixtures.start_collection(self, 1)
        self.assertEqual(self.state()['gates'], {'meter': True, 'second': False})
        fixtures.select_counter(self.page, 'second')
        fixtures.start_collection(self, 1)
        state = self.state()
        self.assertEqual(state['gates'], {'meter': True, 'second': True})
        self.assertEqual(state['output_enabled'], {'meter': True})
        self.now = 1
        expect(self.page.locator('#stop')).to_be_disabled()
        for index, device in enumerate(('second', 'meter')):
            self.page.locator('[data-page=instrument]').click()
            fixtures.select_counter(self.page, device)
            expect(self.page.locator('#current-readout')).to_have_text('3 次')
            expect(self.page.locator('#exposure')).to_have_text('1 s')
            fixtures.measurement_operation(self.page, 'save')
            segment, = self.export_row(index, device)['segments']
            self.assertEqual((segment['start_s'], segment['end_s']), (0, 1))
            self.assertEqual(segment['settings']['mode'], 0)
            self.assertEqual(segment['readings'], {device: [3]})
            self.assertEqual(segment['signal'], {'input': 'meter', 'consumers': ['meter', 'second']})
