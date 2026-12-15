"""Exercise the Rutherford workbench and a downloaded measurement in Chromium."""

from pathlib import Path
import unittest

from nuclemu.exchange import load_package
import test_catalog_records_browser as fixtures
import test_web_counter_group_browser as counter_fixtures

if fixtures.sync_playwright:
    from playwright.sync_api import expect


@unittest.skipUnless(fixtures.sync_playwright, 'Install Playwright to run desktop checks')
class RutherfordBrowserTests(unittest.TestCase):
    setUp = fixtures.CatalogRecordsBrowserTests.setUp
    stop_server = fixtures.CatalogRecordsBrowserTests.stop_server
    enter = fixtures.CatalogRecordsBrowserTests.enter
    screenshot = fixtures.CatalogRecordsBrowserTests.screenshot
    action = counter_fixtures.CounterGroupBrowserTests.action

    def state(self):
        return self.page.request.get(self.url + '/api/state').json()

    def apply(self, *, source=None, target=None, angle=None):
        if source is not None:
            self.page.locator('[name=source_present]').select_option(str(source))
        if target is not None:
            self.page.locator('[name=target]').select_option(str(target))
        if angle is not None:
            self.page.locator('[name=scattering_angle_deg]').fill(str(angle))
        button = self.page.get_by_role('button', name='应用参数', exact=True)
        updated = self.action('configure', button.click)
        expect(button).to_be_disabled()
        return updated['particle_flow']

    def test_catalog_reader_and_apparatus_help_at_desktop_size(self):
        page = self.page
        card = page.locator('article').filter(has=page.locator('[data-experiment=rutherford]'))
        expect(card.locator('h3')).to_have_text('卢瑟福散射')
        expect(card.locator('.course-intro')).to_contain_text('真空散射室')
        expect(card.locator('.illustration > img')).to_have_attribute('src', '/cover-rutherford-scattering.webp')
        self.enter('rutherford')
        page.locator('#show-connections').click()
        dialog = page.get_by_role('dialog', name='装置与接线')
        expect(dialog.locator('.markdown-body p').first).to_be_visible()
        expect(dialog.locator('.markdown-body')).to_contain_text('散射靶架')
        bounds = dialog.bounding_box()
        self.assertGreaterEqual(bounds['x'], 0)
        self.assertGreaterEqual(bounds['y'], 0)
        self.assertLessEqual(bounds['x'] + bounds['width'], 1366)
        self.assertLessEqual(bounds['y'] + bounds['height'], 768)
        self.screenshot('rutherford-apparatus-overview')
        page.keyboard.press('Escape')
        expect(dialog).not_to_be_visible()

        page.locator('[data-page=materials]').click()
        expect(page.locator('#student-page-title')).to_have_text('实验资料')
        reader = page.locator('#student-page-body')
        for heading in ('实验简介与目的', '器材与接线', '原始记录与处理'):
            expect(reader.get_by_role('heading', name=heading)).to_be_visible()
        expect(reader.locator('pre').first).to_be_visible()
        expect(reader.locator('table').first).to_be_visible()
        expect(reader.locator('ol[start="3"]')).to_contain_text('切换薄铝箔')
        self.assertEqual(page.evaluate('document.documentElement.scrollWidth'), 1366)
        self.assertTrue(reader.locator('.reader-table').evaluate_all(
            'tables => tables.every(t => t.clientWidth > 0 && '
            '(t.scrollWidth <= t.clientWidth || getComputedStyle(t).overflowX === "auto"))'))
        self.screenshot('rutherford-student-reader')
        reader.get_by_role('button', name='图形实验台', exact=True).click()
        expect(page.locator('#student-page-title')).to_have_text('图形操作说明')
        reader.get_by_role('button', name='卢瑟福散射学生章', exact=True).click()
        expect(page.locator('#student-page-title')).to_have_text('实验资料')
        expect(reader.get_by_role('heading', name='实验简介与目的')).to_be_visible()

    def test_source_foil_and_detector_angle_drive_the_illustration(self):
        self.enter('rutherford')
        page = self.page
        expect(page.locator('.flow-note')).to_have_text('动画')
        page.locator('.flow-note input').uncheck()
        source = page.locator('[data-loaded]')
        foil = page.locator('[data-target]')
        detector = page.locator('[data-part=detector]')
        expect(source).to_have_attribute('data-loaded', 'false')
        expect(foil).to_have_attribute('data-target', 'empty')
        expect(detector).to_contain_text('15° · 探测关闭')
        self.assertEqual(self.state()['particle_flow'], {
            'scattering_angle_deg': 15, 'target': None, 'scattering': False,
        })
        canvas = page.locator('.particle-flow')
        colors = '''() => {
            const canvas = document.querySelector('.particle-flow');
            const pixels = canvas.getContext('2d').getImageData(0,0,canvas.width,canvas.height).data;
            let direct = 0, scattered = 0;
            for (let i = 0; i < pixels.length; i += 4) {
                if (pixels[i+3] < 100 || pixels[i] < 160 || pixels[i+2] > 85) continue;
                if (Math.abs(Math.floor(i/4/canvas.width) - canvas.height/2) < canvas.height*.015) direct++;
                else scattered++;
            }
            return {direct, scattered};
        }'''
        expect(canvas).to_be_visible()
        self.assertEqual(page.evaluate(colors), {'direct': 0, 'scattered': 0})
        self.assertEqual(self.apply(source=1), {
            'scattering_angle_deg': 15, 'target': None, 'scattering': False,
        })
        expect(source).to_have_attribute('data-loaded', 'true')
        page.wait_for_function(f'({colors})().direct > 0')
        self.assertEqual(page.evaluate(colors)['scattered'], 0)
        self.assertEqual(self.apply(target=1, angle=10), {
            'scattering_angle_deg': 10, 'target': 'Au', 'scattering': True,
        })
        expect(foil).to_have_attribute('data-target', 'Au')
        expect(detector).to_contain_text('10°')
        page.wait_for_function(f'({colors})().scattered > 0')

        def check_track(degrees):
            expect(page.locator('[data-angle]')).to_have_attribute('data-angle', str(degrees))
            return detector.evaluate("""button => {
                const r = button.querySelector('.hit').getBoundingClientRect()
                const slider = document.querySelector('[data-angle] g').getScreenCTM()
                if (Math.hypot(r.x + r.width/2 - slider.e, r.y + r.height/2 - slider.f) > 1)
                    throw Error("probe is off its slider")
                return slider.f
            }""")

        y10 = check_track(10)
        self.assertEqual(self.apply(target=2, angle=45), {
            'scattering_angle_deg': 45, 'target': 'Al', 'scattering': True,
        })
        expect(foil).to_have_attribute('data-target', 'Al')
        self.assertLess(check_track(45), y10 - 8)
        self.action('output', page.locator('#output-rutherford_detector').check)
        expect(detector).to_contain_text('45° · 探测开启')
        self.screenshot('rutherford-apparatus-aluminum')
        self.assertEqual(self.apply(source=0), {
            'scattering_angle_deg': 45, 'target': 'Al', 'scattering': False,
        })
        page.wait_for_function(f'({colors})().direct === 0 && ({colors})().scattered === 0')
        self.apply(target=0)
        expect(foil).to_have_attribute('data-target', 'empty')

    def test_single_counter_pause_resume_export_and_reopen(self):
        self.enter('rutherford')
        page = self.page
        self.apply(source=1, target=1, angle=20)
        fixtures.enable_output(self)
        expect(page.locator('.counter-window')).to_have_count(1)
        panel = page.locator('.counter-window[data-device=counter]')
        exposures = panel.locator('tbody tr td:nth-child(2)')
        expect(page.locator('#window-size')).to_have_value('1')
        expect(page.locator('#background')).to_have_count(0)
        started = self.action('start', page.locator('#start').click)
        self.now = 0.5
        self.action('stop', page.locator('#stop').click)
        expect(exposures).to_have_text(['0.5'])
        expect(panel.locator('.unfinished-window')).to_contain_text('已暂停')
        self.now = 2
        continued = self.action('start', page.locator('#start').click)
        self.assertEqual(started['instrument']['acquisition'], continued['instrument']['acquisition'])
        self.now = 4
        self.action('stop', page.locator('#stop').click)
        expect(exposures).to_have_text(['1', '1', '0.5'])
        observed = [int(value.replace(',', '')) for value in panel.locator('tbody tr td:last-child').all_text_contents()]
        self.assertGreater(sum(observed), 0)
        self.screenshot('rutherford-single-counter')

        page.locator('#save-current').click()
        page.locator('#measurement-name').fill('金箔 20°')
        self.action('commit_snapshot_group', page.locator('#measurement-save-confirm').click)
        page.locator('[data-page=records]').click()
        expect(page.locator('#products .product')).to_contain_text('金箔 20°')
        with page.expect_download() as pending:
            page.locator('#download-experiment').click()
        name = pending.value.suggested_filename
        self.assertTrue(name.startswith('RUTH_') and name.endswith('.nuclemu'))
        path = Path(self.folder.name, name)
        pending.value.save_as(path)
        package = load_package(path)
        self.assertEqual(package['definition']['id'], 'rutherford')
        measurement, = (item['document'] for item in package['items'] if item['kind'] == 'measurement')
        windows = measurement['windows']
        self.assertEqual([window['counts'][0] for window in windows], observed)
        self.assertEqual([window['complete'] for window in windows], [True, True, False])

        page.locator('#menu-file').click()
        page.locator('#leave').click()
        page.locator('#discard').click()
        expect(page.locator('#catalog')).to_be_visible()
        page.locator('#open-package').set_input_files(path)
        expect(page.locator('#workspace')).to_be_visible()
        reopened = self.state()
        self.assertFalse(reopened['any_running'])
        self.assertEqual(reopened['output_enabled'], {'rutherford_detector': False})
        page.locator('[data-page=instrument]').click()
        fixtures.measurement_operation(page, 'cache')
        page.locator('#measurement-confirm').click()
        expect(exposures).to_have_text(['1', '1', '0.5'])
        restored = self.state()
        self.assertEqual(restored['instruments']['counter']['counts'], [sum(observed)])
        self.assertEqual(restored['instruments']['counter']['exposure_s'], 2.5)
        fields = ('counts', 'start_exposure_s', 'end_exposure_s', 'complete')
        self.assertEqual([{key: w[key] for key in fields} for w in restored['counter_windows']['counter']],
                         [{key: w[key] for key in fields} for w in windows])
