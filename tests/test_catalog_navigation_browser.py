"""Desktop catalogue slots and the public student document navigation."""

from dataclasses import replace
import unittest

from nuclemu.catalog import discover
import test_catalog_records_browser as fixtures

if fixtures.sync_playwright:
    from playwright.sync_api import expect


@unittest.skipUnless(fixtures.sync_playwright, 'Install Playwright to run browser checks')
class CatalogNavigationBrowserTests(unittest.TestCase):
    setUp = fixtures.CatalogRecordsBrowserTests.setUp
    stop_server = fixtures.CatalogRecordsBrowserTests.stop_server
    enter = fixtures.CatalogRecordsBrowserTests.enter
    screenshot = fixtures.CatalogRecordsBrowserTests.screenshot

    def test_eleven_physics_covers_are_complete_and_uncropped(self):
        page = self.page
        self.server.app.definitions = discover()
        page.reload()
        self.assertEqual(page.viewport_size, {'width': 1366, 'height': 768})
        covers = page.locator('.course .illustration > img')
        expect(covers).to_have_count(11)
        expect(page.locator('.course-caption')).to_have_count(0)
        self.assertNotIn('跨尺度定性示意，非按比例', page.locator('#catalog').inner_text())
        for course, topic in [('activation', 'activation-half-life'), ('alpha', 'alpha-energy-loss'), ('beta', 'beta-absorption'),
                              ('mossbauer', 'mossbauer-spectroscopy'), ('xray', 'xray-spectroscopy'),
                              ('pals', 'positron-annihilation-lifetime')]:
            card = page.locator('.course').filter(has=page.locator(f'[data-experiment={course}]'))
            expect(card.locator('.illustration > img')).to_have_attribute('src', f'/cover-{topic}.webp')
        covers.evaluate_all('images => Promise.all(images.map(image => image.decode()))')
        for cover in covers.all():
            cover.scroll_into_view_if_needed()
            expect(cover).to_be_in_viewport(ratio=1)
            self.assertTrue(cover.evaluate("""img => img.complete && img.naturalWidth === 960 &&
                img.naturalHeight === 600 && img.alt.trim().length > 0 && getComputedStyle(img).objectFit === 'contain'
            """), cover.get_attribute('src'))
            box = cover.bounding_box()
            self.assertAlmostEqual(box['width'], box['height'] * 1.6, delta=1)

    def test_two_and_twelve_courses_keep_four_slots_and_keyboard_entry(self):
        definitions = discover()
        self.server.app.definitions = {course: definitions[course] for course in ('alpha', 'beta')}
        self.page.reload()
        cards = self.page.locator('.course')
        expect(cards).to_have_count(2)
        widths = cards.evaluate_all('nodes => nodes.map(n => n.getBoundingClientRect().width)')
        self.assertAlmostEqual(widths[0], widths[1], delta=1)
        self.assertLess(widths[0], 330)
        expect(self.page.locator('.github-link')).to_have_attribute('href', 'https://github.com/msjs2333/Nuclemu')
        expect(self.page.locator('#catalog-load')).to_have_text('从文件加载实验')
        heading = self.page.locator('#catalog .heading h1').bounding_box()
        load = self.page.locator('#catalog-load').bounding_box()
        self.assertLess(abs(heading['y'] + heading['height']/2 - load['y'] - load['height']/2), 3)
        for card in cards.all():
            expect(card.get_by_role('button')).to_have_count(1)
            button = card.get_by_role('button').bounding_box()
            box = card.bounding_box()
            self.assertAlmostEqual(button['width'], box['width'] - 2, delta=1)
            self.assertAlmostEqual(button['y'] + button['height'], box['y'] + box['height'] - 1, delta=1)
        self.screenshot('catalog-two-1366')
        definition = self.server.app.definitions['alpha']
        self.server.app.definitions = {
            f'course-{i:02}': replace(definition, id=f'course-{i:02}',
                title=f'第{i+1}项：核物理测量与统计涨落的长课程标题',
                description='考察测量条件与读数的关系，记录观测并比较结果。',
                course='课程布局样例') for i in range(12)}
        self.page.reload()
        expect(cards).to_have_count(12)
        boxes = cards.evaluate_all('nodes => nodes.map(n => {const r=n.getBoundingClientRect(); return {x:r.x,y:r.y,width:r.width}})')
        self.assertEqual(len(set(round(b['x']) for b in boxes)), 4)
        self.assertEqual(len(set(round(b['y']) for b in boxes)), 3)
        for box in boxes:
            self.assertAlmostEqual(box['width'], widths[0], delta=1)
        for card in cards.all():
            box = card.bounding_box()
            button = card.get_by_role('button').bounding_box()
            self.assertAlmostEqual(button['width'], box['width'] - 2, delta=1)
            self.assertAlmostEqual(button['y'] + button['height'], box['y'] + box['height'] - 1, delta=1)
        buttons = self.page.locator('[data-experiment]')
        buttons.first.focus()
        for i in range(12):
            expect(buttons.nth(i)).to_be_focused()
            if i < 11:
                self.page.keyboard.press('Tab')
        self.screenshot('catalog-twelve-1366')
        self.page.set_viewport_size({'width':1093, 'height':614})
        scroll_width, client_width = self.page.evaluate(
            '() => [document.documentElement.scrollWidth, document.documentElement.clientWidth]')
        self.assertEqual(scroll_width, client_width)
        self.screenshot('catalog-twelve-reduced-css-viewport')
        buttons.nth(11).press('Enter')
        expect(self.page.locator('#workspace')).to_be_visible()

    def test_external_material_and_public_documents(self):
        original = self.server.app.definitions['records-test']
        self.server.app.definitions['records-test'] = replace(original,
            description='外部课程简介保留。', guide=('## 课程操作', '外部课程操作内容保留。',
                '![装置示意](/cover-alpha-energy-loss.webp)', '[图形操作](gui.md)'))
        self.page.reload()
        self.enter('records-test')
        self.page.locator('[data-page=materials]').click()
        body = self.page.locator('#student-page-body')
        expect(body).to_contain_text('外部课程简介保留。')
        expect(body).to_contain_text('外部课程操作内容保留。')
        self.assertTrue(body.locator('img').evaluate('n => n.complete && n.naturalWidth === 960'))
        body.get_by_role('button', name='图形操作', exact=True).click()
        expect(body).to_contain_text('选择课程与装置')
        self.assertNotIn('界面维护', body.inner_text())
        links = body.locator('.reader-document-link')
        expect(links).to_have_count(11)
        self.assertCountEqual(links.all_inner_texts(), [
            'α学生章', '康普顿散射学生章', '相对论电子学生章', '闪烁探测器 γ 测量学生章',
            'X 射线能谱与衰减学生章', '穆斯堡尔透射谱学生章', '正电子湮没寿命谱学生章',
            'β学生章', '计数统计学生章', '卢瑟福散射学生章',
            '活化与半衰期学生章',
        ])
        body.get_by_role('button', name='α学生章', exact=True).click()
        expect(body).to_contain_text('实验简介与目的')
        expect(self.page.locator('#student-page-title')).to_contain_text('α')
        self.page.locator('#reader-back-to-lesson').click()
        expect(body).to_contain_text('外部课程操作内容保留。')
        body.get_by_role('button', name='图形操作', exact=True).click()
        body.get_by_role('button', name='康普顿散射学生章', exact=True).click()
        expect(self.page.locator('#student-page-title')).to_have_text('康普顿散射')
        expect(body).to_contain_text('Klein-Nishina')
        self.page.locator('#reader-back-to-lesson').click()
        for title, content in [('X 射线能谱与衰减', 'Mo Kα'), ('穆斯堡尔透射谱', '无反冲的 γ 射线核共振吸收'),
                               ('活化与半衰期', '计数就绪'),
                               ('正电子湮没寿命谱', '偶然符合')]:
            body.get_by_role('button', name='图形操作', exact=True).click()
            body.get_by_role('button', name=f'{title}学生章', exact=True).click()
            expect(self.page.locator('#student-page-title')).to_have_text(title)
            expect(body).to_contain_text(content)
            self.page.locator('#reader-back-to-lesson').click()
            expect(body).to_contain_text('外部课程操作内容保留。')
        self.assertEqual(self.page.evaluate('document.documentElement.scrollWidth'), 1366)
        self.screenshot('external-student-materials-desktop')
        self.page.locator('#student-page-back').click()
        expect(self.page.locator('[data-page=setup]')).to_have_attribute('aria-current', 'page')


if __name__ == '__main__':
    unittest.main()
