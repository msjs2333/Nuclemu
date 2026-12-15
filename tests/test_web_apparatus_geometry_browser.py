"""Desktop apparatus geometry, state illustrations and measurement isolation."""

import json
from pathlib import Path
import unittest

import test_catalog_records_browser as fixtures
from nuclemu.core import Device, Experiment, Parameter, SignalOutput

if fixtures.sync_playwright:
    from playwright.sync_api import expect


@unittest.skipUnless(fixtures.sync_playwright, 'Install Playwright to run desktop checks')
class ApparatusGeometryBrowserTests(unittest.TestCase):
    setUp = fixtures.CatalogRecordsBrowserTests.setUp
    stop_server = fixtures.CatalogRecordsBrowserTests.stop_server
    enter = fixtures.CatalogRecordsBrowserTests.enter
    screenshot = fixtures.CatalogRecordsBrowserTests.screenshot

    def state(self):
        return self.page.request.get(self.url + '/api/state').json()

    def test_all_cutouts_load_on_the_bench_and_rotary_arm(self):
        page = self.page
        self.assertEqual(page.viewport_size, {'width': 1366, 'height': 768})
        for course, view in [('beta', 'side'), ('rutherford', 'top')]:
            self.enter(course)
            page.locator('.flow-note input').uncheck()
            for loaded in (False, True):
                if loaded:
                    page.locator('[name=source_present]').select_option('1')
                    page.locator('#component form button').click()
                    expect(page.locator('[data-loaded]')).to_have_attribute('data-loaded', 'true')
                names = [f'source{"" if loaded else "-empty"}-{view}', f'detector-{view}']
                if view == 'side':
                    names.append('holder-side')
                for name in names:
                    image = page.locator(f'#apparatus img[src="/part-{name}.webp"]')
                    expect(image).to_be_visible()
                    image.evaluate('i => i.decode()')
                    self.assertGreater(image.evaluate('i => i.naturalWidth'), 0, name)
            for selector in ('#menu-file', '#leave', '#discard'):
                page.locator(selector).click()
            expect(page.locator('#catalog')).to_be_visible()

    def test_all_planes_are_centered_and_keyboard_accessible(self):
        for course in ('alpha', 'beta', 'counting', 'compton', 'rutherford',
                       'relativistic', 'scintillation'):
            with self.subTest(course=course):
                self.enter(course)
                page = self.page
                apparatus = page.locator('#apparatus')
                expect(apparatus.locator('.hardware')).to_have_count(1)
                expect(apparatus.locator('canvas')).to_have_count(1)
                for width, height in [(1366, 768), (1440, 900), (1920, 1080)]:
                    page.set_viewport_size({'width': width, 'height': height})
                    bounds = apparatus.bounding_box()
                    stage = apparatus.locator('.stage').bounding_box()
                    self.assertLessEqual(bounds['y'] + bounds['height'], height)
                    self.assertEqual(page.evaluate('document.documentElement.scrollWidth'), width)
                    for axis, length in [('x', 'width'), ('y', 'height')]:
                        self.assertAlmostEqual(bounds[axis] + bounds[length] / 2,
                                               stage[axis] + stage[length] / 2, delta=1)
                    self.assertTrue(apparatus.evaluate("""root => {
                        const r = root.getBoundingClientRect()
                        const box = el => el.getBoundingClientRect()
                        const svg = box(root.querySelector('.hardware')), flow = box(root.querySelector('canvas'))
                        return ['x','y','width','height'].every(key => Math.abs(svg[key]-flow[key]) < 1) &&
                          [...root.querySelectorAll('.part-caption, .hit')].map(box).every(b =>
                            b.top > r.top && b.bottom < r.bottom && b.left > r.left && b.right < r.right)
                    }"""))
                page.set_viewport_size({'width': 1366, 'height': 768})
                for button in apparatus.locator('[data-part]').all():
                    button.press('Enter')
                    expect(button).to_be_focused()
                    expect(button).to_have_attribute('aria-pressed', 'true')
                    expect(page.locator('#introduction-panel h2')).to_be_visible()
                    if button.get_attribute('data-kind') == 'instrument':
                        expect(apparatus.locator('#open-instrument')).to_be_in_viewport(ratio=1)
                page.locator('#menu-file').click()
                page.locator('#leave').click()
                page.locator('#discard').click()
                expect(page.locator('#catalog')).to_be_visible()

    def test_empty_parts_dual_housing_and_shared_axis(self):
        self.enter('beta')
        state = self.state()
        self.assertEqual(state['settings']['source_present'], 0)
        self.assertEqual(state['settings']['foil_count'], 0)
        expect(self.page.locator('[data-loaded]')).to_have_attribute('data-loaded', 'false')
        expect(self.page.locator('[data-sheet]')).to_have_attribute('data-sheet', '0')
        expect(self.page.locator('[data-asset=counter-dual]')).to_have_attribute('src', '/rig-counter-dual.webp')
        expect(self.page.locator('#apparatus .rig-symbol')).to_have_count(0)
        expect(self.page.locator('#apparatus [data-kind=instrument]')).to_have_count(1)
        expect(self.page.locator('#component [name=source_present]')).to_be_visible()
        expect(self.page.get_by_role('switch', name='β 探测器输出')).not_to_be_checked()
        assets = json.loads(Path('nuclemu/static/art-assets.json').read_text(encoding='utf-8'))['assets']
        ports = {'/' + Path(a['path']).name: a['beam_port'][1] for a in assets if a['id'].startswith('part-')}
        centers = self.page.locator('#apparatus img[src^="/part-"]').evaluate_all(
            """(nodes, ports) => nodes.map(n => {
                const r = n.getBoundingClientRect()
                return r.y + r.height * ports[n.getAttribute('src')]
            })""", ports)
        self.assertEqual(len(centers), 3)
        self.assertLess(max(centers) - min(centers), 1)
        self.screenshot('apparatus-beta-empty-1366')

    def test_reduced_motion_keeps_a_still_and_resumes_without_reloading(self):
        page = self.page
        page.emulate_media(reduced_motion='reduce')
        self.enter('alpha')
        check = page.get_by_role('checkbox', name='动画')
        expect(check).to_be_disabled()
        expect(check).not_to_be_checked()
        page.locator('[name=source_present]').select_option('1')
        page.locator('[name=foil_count]').fill('4')
        page.locator('#component form button').click()
        expect(page.locator('[data-sheet]')).to_have_attribute('data-sheet', '4')
        expect(page.locator('[data-material=Al]')).to_be_visible()
        page.get_by_role('switch').check()
        expect(page.locator('[data-wire=mca]')).to_have_attribute('data-powered', 'true')
        expect(page.locator('[data-wire] circle')).to_have_count(0)
        canvas = page.locator('.particle-flow')
        still = canvas.evaluate('c => c.toDataURL()')
        page.wait_for_timeout(120)
        self.assertEqual(canvas.evaluate('c => c.toDataURL()'), still)
        page.emulate_media(reduced_motion='no-preference')
        expect(check).to_be_checked()
        expect(page.locator('[data-wire] circle')).to_have_count(1)
        page.wait_for_function("still => document.querySelector('.particle-flow').toDataURL() !== still", arg=still)
        page.get_by_role('switch').uncheck()
        expect(page.locator('[data-wire=mca]')).to_have_attribute('data-powered', 'false')
        expect(page.locator('[data-wire] circle')).to_have_count(0)

    def test_selection_is_separate_from_instrument_entry_and_tabs_work_by_keyboard(self):
        self.enter('alpha')
        self.page.locator('#operation-tab').press('ArrowRight')
        expect(self.page.locator('#introduction-tab')).to_be_focused()
        expect(self.page.locator('#introduction-panel')).to_have_text('点击装置展示详情')
        self.page.locator('[data-part=detector]').click()
        expect(self.page.locator('#component h2')).to_have_text('硅探测器')
        expect(self.page.locator('#open-instrument')).to_have_count(0)
        expect(self.page.locator('[data-page=setup]')).to_have_attribute('aria-current', 'page')
        self.page.locator('[data-part=mca]').click()
        expect(self.page.locator('#component h2')).to_have_text('多道谱仪')
        expect(self.page.locator('#apparatus #open-instrument')).to_be_visible()
        expect(self.page.locator('[data-page=setup]')).to_have_attribute('aria-current', 'page')
        self.page.locator('#open-instrument').click()
        expect(self.page.locator('[data-page=instrument]')).to_have_attribute('aria-current', 'page')
        self.assertEqual(self.state()['device'], 'mca')

    def test_course_without_apparatus_keeps_parameter_editors(self):
        course = Experiment('apparatus-unbound-parameters', '装置参数', '',
            (Parameter('gain', '增益', '', 1, 1, 8, True),
             Parameter('threshold', '阈值', '', 1, 1, 8, True),
             Parameter('offset', '偏置', '', 1, 1, 8, True)),
            (Device('counter', 'counter', '计数器', input='counter'),),
            lambda settings, start, end, rng: {'counter': [0]},
            outputs=(SignalOutput('counter', '计数输入'),))
        self.server.app.definitions[course.id] = course
        self.page.reload()
        self.enter(course.id)
        for name in ('gain', 'threshold', 'offset'):
            expect(self.page.locator(f'#component [name={name}]')).to_have_count(1)
            self.page.locator(f'#component [name={name}]').fill('2')
        expect(self.page.locator('#component fieldset').filter(has_text='实验参数')).to_contain_text('偏置')
        self.page.locator('#component form button').click()
        expect(self.page.locator('#component form button')).to_be_disabled()
        self.assertEqual(self.state()['settings'], {'gain': 2, 'threshold': 2, 'offset': 2})

    def test_source_fan_empty_background_and_animation_do_not_change_readings(self):
        self.enter('beta')
        self.page.locator('.flow-note input').uncheck()
        count_pixels = """() => {
            const c=document.querySelector('.particle-flow'), g=c.getContext('2d');
            const data=g.getImageData(0,0,c.width,c.height).data;
            let cyan=0, visible=0;
            for(let i=0;i<data.length;i+=4) {
                if(data[i+3]) visible++;
                // Near-transparent antialiased edges lose RGB precision.
                if(data[i+3]>100 && data[i+2]>data[i]*2 && data[i+1]>data[i]*2) cyan++;
            }
            return {cyan, visible};
        }"""
        self.page.wait_for_function('(' + count_pixels + ')().visible > 0')
        empty = self.page.evaluate(count_pixels)
        self.assertEqual(empty['cyan'], 0)
        self.assertGreater(empty['visible'], 0)
        self.page.locator('#component [name=source_present]').select_option('1')
        self.page.locator('#component [name=foil_count]').fill('2')
        self.page.locator('#component form button').click()
        expect(self.page.locator('#component form button')).to_be_disabled()
        expect(self.page.locator('[data-loaded]')).to_have_attribute('data-loaded', 'true')
        expect(self.page.locator('[data-sheet]')).to_have_attribute('data-sheet', '2')
        expect(self.page.locator('[data-material=Al]')).to_be_visible()
        expect(self.page.locator('#component .foil-summary')).to_contain_text('200 µm')
        expect(self.page.locator('#component .foil-summary')).to_contain_text('54 mg/cm²')
        self.page.wait_for_function('(' + count_pixels + ')().cyan > 0')
        self.screenshot('apparatus-beta-loaded-fan')
        # Start through the instrument, then compare the two virtual observations
        # at one fixed model time while toggling only the apparatus illustration.
        self.page.get_by_role('switch', name='β 探测器输出').check()
        self.page.locator('[data-page=instrument]').click()
        self.page.locator('#start').click()
        expect(self.page.locator('#stop')).to_be_enabled()
        self.now += 2
        self.page.locator('[data-page=setup]').click()
        before = self.state()
        self.page.locator('.flow-note input').check()
        self.page.locator('.flow-note input').uncheck()
        after = self.state()
        for key in ('instruments', 'counter_windows', 'gates', 'settings'):
            self.assertEqual(before[key], after[key], key)

    def test_counter_asset_metadata_and_schematic_cable_attachment(self):
        import hashlib
        index = json.loads(Path('nuclemu/static/apparatus-assets.json').read_text(encoding='utf-8'))
        asset = index['assets'][0]
        self.assertEqual(hashlib.sha256(Path(asset['path']).read_bytes()).hexdigest(), asset['sha256'])
        self.enter('beta')
        self.page.wait_for_function("() => document.querySelector('[data-asset=counter-dual]').naturalWidth > 0")
        anchors = self.page.locator('[data-asset=counter-dual]').evaluate("""i => ({
            x:Number(i.dataset.inX), y:Number(i.dataset.beamY),
            width:i.naturalWidth,height:i.naturalHeight
        })""")
        self.assertEqual([anchors['width'], anchors['height']], asset['size_px'])
        self.assertEqual([anchors['x'], anchors['y']], asset['connection_anchors']['input_normalized'])
        # The cable terminates on the visible housing edge, not the A/B glass.
        self.assertGreaterEqual(anchors['x'] * 426, asset['body_bbox_px_alpha_gt_180'][0])
        self.assertLess(anchors['x'] * 426, 20)
        gap = self.page.locator('[data-wire=counter] path').first.evaluate("""p => {
            const end = p.getPointAtLength(p.getTotalLength()).matrixTransform(p.getScreenCTM())
            const img = document.querySelector('[data-asset=counter-dual]'), r = img.getBoundingClientRect()
            return Math.hypot(end.x-r.left-img.dataset.inX*r.width, end.y-r.top-img.dataset.beamY*r.height)
        }""")
        self.assertLess(gap, 1)


if __name__ == '__main__':
    unittest.main()
