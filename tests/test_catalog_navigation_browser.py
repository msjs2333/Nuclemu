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

    def test_twelve_physics_covers_are_complete_and_uncropped(self):
        page = self.page
        self.server.app.definitions = discover()
        page.reload()
        self.assertEqual(page.viewport_size, {'width': 1366, 'height': 768})
        covers = page.locator('.course .illustration > img')
        expect(covers).to_have_count(12)
        expect(page.locator('.course-caption')).to_have_count(0)
        self.assertNotIn('跨尺度定性示意，非按比例', page.locator('#catalog').inner_text())
        for course, topic in [('activation', 'activation-half-life'), ('alpha', 'alpha-energy-loss'), ('beta', 'beta-absorption'),
                              ('mossbauer', 'mossbauer-spectroscopy'), ('xray', 'xray-spectroscopy'),
                              ('muon', 'cosmic-ray-muons'), ('pals', 'positron-annihilation-lifetime')]:
            card = page.locator('.course').filter(has=page.locator(f'[data-experiment={course}]'))
            expect(card.locator('.illustration > img')).to_have_attribute('src', f'/cover-{topic}.webp')
        covers.evaluate_all('images => Promise.all(images.map(image => image.decode()))')
        for cover in covers.all():
            cover.evaluate("img => img.scrollIntoView({block:'center', inline:'center', behavior:'instant'})")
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
            expect(card.get_by_role('button')).to_have_count(2)
            entry = card.get_by_role('button', name='进入实验')
            document = card.get_by_role('button', name='查看文档').bounding_box()
            button = entry.bounding_box()
            box = card.bounding_box()
            self.assertAlmostEqual(button['width'], box['width'] - 2, delta=1)
            self.assertAlmostEqual(button['y'] + button['height'], box['y'] + box['height'] - 1, delta=1)
            self.assertAlmostEqual(document['y'] + document['height'], button['y'], delta=1)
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
        grid = self.page.locator('.catalog-list').evaluate('n => n.clientWidth - 3 * parseFloat(getComputedStyle(n).columnGap)')
        for box in boxes:
            self.assertAlmostEqual(box['width'], grid / 4, delta=1)
        for card in cards.all():
            box = card.bounding_box()
            button = card.get_by_role('button', name='进入实验').bounding_box()
            self.assertAlmostEqual(button['width'], box['width'] - 2, delta=1)
            self.assertAlmostEqual(button['y'] + button['height'], box['y'] + box['height'] - 1, delta=1)
        buttons = self.page.locator('[data-experiment]')
        documents = self.page.locator('[data-document]')
        buttons.first.focus()
        for i in range(12):
            expect(buttons.nth(i)).to_be_focused()
            if i < 11:
                self.page.keyboard.press('Tab')
                expect(documents.nth(i+1)).to_be_focused()
                self.page.keyboard.press('Tab')
        self.screenshot('catalog-twelve-1366')
        self.page.set_viewport_size({'width':1093, 'height':614})
        scroll_width, client_width = self.page.evaluate(
            '() => [document.documentElement.scrollWidth, document.documentElement.clientWidth]')
        self.assertEqual(scroll_width, client_width)
        self.screenshot('catalog-twelve-reduced-css-viewport')
        buttons.nth(11).press('Enter')
        expect(self.page.locator('#workspace')).to_be_visible()

    def test_read_and_compare_without_a_session_at_desktop_scales(self):
        for name, width, height, dpr in [('100', 1366, 768, 1), ('125', 1093, 614, 1.25)]:
            with self.subTest(scale=name):
                self.check_comparison(name, width, height, dpr)

    def check_comparison(self, name, width, height, dpr):
        page = self.browser.new_page(viewport={'width': width, 'height': height}, device_scale_factor=dpr)
        self.addCleanup(page.close)
        page.goto(self.url)
        writes = []
        page.on('request', lambda request: writes.append(request.url) if request.method == 'POST' else None)
        entry = page.locator('[data-document=xray]')
        entry.scroll_into_view_if_needed()
        entry.focus()
        position = page.evaluate('scrollY')
        self.assertGreater(position, 0)
        entry.press('Enter')
        expect(page.locator('#catalog-documents-title')).to_be_focused()
        expect(page.locator('#catalog-left-body')).to_contain_text('Mo Kα')
        page.get_by_role('button', name='对照阅读', exact=True).click()
        page.get_by_label('右栏课程').select_option('activation')
        left, right = page.locator('#catalog-left'), page.locator('#catalog-right')
        expect(right.locator('article')).to_contain_text('计数就绪')
        self.assertLess(left.bounding_box()['x'], right.bounding_box()['x'])
        left_jump = left.get_by_label('章节')
        left_jump.select_option(label='原始记录表')
        expect(left.get_by_role('heading', name='原始记录表', exact=True)).to_be_focused()
        left_scroll = left.locator('.student-page-scroll')
        right_scroll = right.locator('.student-page-scroll')
        offset = left_scroll.evaluate('n => n.scrollTop')
        self.assertGreater(offset, 0)
        self.assertEqual(right_scroll.evaluate('n => n.scrollTop'), 0)
        right.get_by_label('章节').select_option(label='原始记录表')
        self.assertGreater(right_scroll.evaluate('n => n.scrollTop'), 0)
        self.assertEqual(left_scroll.evaluate('n => n.scrollTop'), offset)
        widths = page.evaluate("""() => [document.documentElement.scrollWidth, document.documentElement.clientWidth,
            ...[...document.querySelectorAll('#catalog-left .reader-table')].map(t => t.scrollWidth - t.clientWidth)]""")
        self.assertEqual(widths[0], widths[1])
        self.assertTrue(any(extra > 0 for extra in widths[2:]))
        self.assertEqual(page.evaluate('() => new Set([...document.querySelectorAll("[id]")].map(n => n.id)).size'),
                         page.locator('[id]').count())
        wide_table = left.locator('.reader-table').filter(has=page.locator('thead th:nth-child(10)')).first
        self.assertTrue(wide_table.evaluate("""node => {
            node.scrollLeft = node.scrollWidth;
            const last = node.querySelector('th:last-child').getBoundingClientRect();
            return node.scrollLeft > 0 && last.right <= node.getBoundingClientRect().right + 1;
        }"""))
        self.assertEqual(wide_table.locator('thead th').last.evaluate("""cell => {
            const text = cell.firstChild, start = text.textContent.indexOf('R_net');
            const range = document.createRange();
            range.setStart(text, start);
            range.setEnd(text, start + 'R_net'.length);
            return new Set([...range.getClientRects()].map(rect => rect.top)).size;
        }"""), 1)
        original_page = self.page
        try:
            self.page = page
            self.screenshot('catalog-document-comparison-' + name)
        finally:
            self.page = original_page
        guide = right.get_by_role('button', name='图形实验台', exact=True)
        guide.scroll_into_view_if_needed()
        guide_offset = right_scroll.evaluate('n => n.scrollTop')
        guide.press('Enter')
        expect(right.get_by_role('heading', name='图形操作说明')).to_be_focused()
        self.assertEqual(left_scroll.evaluate('n => n.scrollTop'), offset)
        right.get_by_role('button', name='返回实验资料').click()
        expect(guide).to_be_focused()
        self.assertEqual(right_scroll.evaluate('n => n.scrollTop'), guide_offset)
        page.get_by_label('右栏课程').select_option('muon')
        expect(right.locator('article')).to_contain_text('天顶角')
        right.get_by_label('章节').select_option(label='测量与刻度')
        expect(right.get_by_role('heading', name='测量与刻度', exact=True)).to_be_focused()
        self.assertEqual(left_scroll.evaluate('n => n.scrollTop'), offset)
        page.get_by_label('右栏课程').select_option('pals')
        expect(right.locator('article')).to_contain_text('偶然符合')
        self.assertEqual(right_scroll.evaluate('n => n.scrollTop'), 0)
        self.assertEqual(left_scroll.evaluate('n => n.scrollTop'), offset)
        page.get_by_role('button', name='返回实验目录').click()
        expect(entry).to_be_focused()
        self.assertEqual(page.evaluate('scrollY'), position)
        page.go_forward()
        expect(page.get_by_label('右栏课程')).to_have_value('pals')
        page.get_by_role('button', name='退出对照').click()
        expect(right).to_have_count(0)
        page.go_back()
        expect(entry).to_be_focused()
        self.assertEqual(writes, [])
        self.assertIsNone(page.request.get(self.url + '/api/state').json())
        page.goto(self.url + '/?docs=activation&compare=xray')
        expect(page.get_by_label('左栏课程')).to_have_value('activation')
        expect(page.get_by_label('右栏课程')).to_have_value('xray')
        page.get_by_role('button', name='返回实验目录').click()
        expect(page.locator('[data-document=activation]')).to_be_focused()
        self.assertEqual(writes, [])

    def test_document_links_do_not_take_over_a_running_lab(self):
        context = self.browser.new_context(viewport={'width': 1366, 'height': 768})
        self.addCleanup(context.close)
        self.page = reader = context.new_page()
        reader.goto(self.url)
        requests = []

        def track(page):
            page.on('request', lambda request: requests.append((request.method, request.url))
                    if '/api/' in request.url else None)

        track(reader)
        entry = reader.locator('[data-document=xray]')
        entry.press('Enter')
        reader.get_by_role('button', name='对照阅读', exact=True).click()
        reader.get_by_label('右栏课程').select_option('activation')
        route = self.url + '/?docs=xray&compare=activation'
        expect(reader).to_have_url(route)

        experiment = context.new_page()
        experiment.goto(self.url)
        experiment.locator('[data-experiment=beta]').click()
        experiment.locator('#operation-tab').click()
        experiment.locator('#output-beta_detector').check()
        experiment.locator('[data-page=instrument]').click()
        experiment.locator('#start').click()
        expect(experiment.locator('#stop')).to_be_enabled()
        state_url = self.url + '/api/state'
        before = experiment.request.get(state_url).json()
        self.assertTrue(before['running'])
        self.now += 1

        reader.reload()
        expect(reader).to_have_url(route)
        expect(reader.get_by_label('左栏课程')).to_have_value('xray')
        expect(reader.get_by_label('右栏课程')).to_have_value('activation')
        self.screenshot('catalog-reloaded-with-running-experiment')
        reader.go_back()
        expect(reader.locator('#catalog')).to_be_visible()
        expect(entry).to_be_focused()
        reader.go_forward()
        expect(reader).to_have_url(route)
        expect(reader.get_by_label('右栏课程')).to_have_value('activation')

        direct = self.browser.new_page(viewport={'width': 1093, 'height': 614}, device_scale_factor=1.25)
        self.addCleanup(direct.close)
        track(direct)
        direct_route = self.url + '/?docs=xray&compare=pals'
        direct.goto(direct_route)
        expect(direct).to_have_url(direct_route)
        expect(direct.get_by_label('左栏课程')).to_have_value('xray')
        expect(direct.get_by_label('右栏课程')).to_have_value('pals')
        expect(direct.locator('#workspace')).to_have_count(0)
        direct.close()
        self.assertTrue(all(method == 'GET' and url.endswith('/api/catalog') for method, url in requests), requests)
        after = experiment.request.get(state_url).json()
        self.assertEqual(after['id'], before['id'])
        self.assertEqual(after['gates'], before['gates'])
        self.assertEqual(after['instrument']['acquisition'], before['instrument']['acquisition'])
        self.assertEqual(after['instrument']['exposure_s'], 1)
        self.assertFalse(after['frozen'])

        experiment.reload()
        expect(experiment).to_have_url(self.url + '/lab/beta/#instrument')
        expect(experiment.locator('#stop')).to_be_enabled()
        experiment.go_back()
        expect(experiment.locator('#confirm')).to_be_visible()
        experiment.locator('#cancel').click()
        expect(experiment).to_have_url(self.url + '/lab/beta/#instrument')
        expect(experiment.locator('#stop')).to_be_enabled()
        self.now += 1
        self.assertEqual(experiment.request.get(state_url).json()['instrument']['exposure_s'], 2)
        experiment.locator('#menu-file').click()
        experiment.locator('#leave').click()
        experiment.locator('#discard').click()
        expect(experiment.locator('#catalog')).to_be_visible()
        self.assertIsNone(experiment.request.get(state_url).json())
        expect(reader.get_by_label('右栏课程')).to_have_value('activation')

    def test_chapter_navigation_uses_rendered_headings_in_external_markdown(self):
        page = self.page
        original = self.server.app.definitions['records-test']
        self.server.app.definitions['records-test'] = replace(original, guide=(
            '## 第一小节', '正文第一节。', '```text\n## 代码块里的注释\n```',
            '~~~~text\n~~~\n## 长代码块里的注释\n~~~~',
            '### 普通三级标题', '1. 命令\n   ```text\n   ## 列表代码块里的注释\n   ```',
            '## 实际第二小节', '正文第二节。' * 170,
            '## 实际第三小节', '正文第三节。' * 90, '```text\n## 未闭合的代码块里的注释',
        ))
        page.goto(self.url + '/?docs=records-test')
        left = page.locator('#catalog-left')
        names = ['第一小节', '实际第二小节', '实际第三小节']
        chapter_list = left.get_by_role('navigation', name='实验资料目录')
        expect(chapter_list.get_by_role('button')).to_have_text(names)
        chapter_list.get_by_role('button', name=names[1]).click()
        expect(left.get_by_role('heading', name=names[1], exact=True)).to_be_focused()
        page.get_by_role('button', name='对照阅读', exact=True).click()
        chapters = left.get_by_label('章节', exact=True)
        expect(chapters.locator('option')).to_have_text(names)
        expect(left.locator('article h2')).to_have_text(names)
        expect(left.locator('pre code')).to_have_text([
            '## 代码块里的注释', '~~~\n## 长代码块里的注释',
            '## 列表代码块里的注释', '## 未闭合的代码块里的注释',
        ])
        chapters.select_option(label=names[2])
        expect(left.get_by_role('heading', name=names[2], exact=True)).to_be_focused()
        chapters.select_option(label=names[1])
        expect(left.get_by_role('heading', name=names[1], exact=True)).to_be_focused()
        self.screenshot('catalog-external-code-fences')
        self.assertIsNone(page.request.get(self.url + '/api/state').json())
        page.get_by_role('button', name='返回实验目录').click()
        self.enter('records-test')
        page.locator('[data-page=materials]').click()
        lesson = page.locator('#student-page')
        expect(lesson.get_by_role('navigation').get_by_role('button')).to_have_text(names)
        lesson.get_by_role('button', name=names[1]).click()
        expect(lesson.get_by_role('heading', name=names[1], exact=True)).to_be_focused()

    def test_external_material_and_public_documents(self):
        original = self.server.app.definitions['records-test']
        long_description = '外部课程简介保留。先测背景。' + '详细操作与记录要求。' * 24
        self.server.app.definitions['records-test'] = replace(original,
            description=long_description, guide=('## 课程操作', '外部课程操作内容保留。',
                '![装置示意](/cover-alpha-energy-loss.webp)', '[图形操作](gui.md)'))
        self.page.reload()
        card = self.page.locator('.course').filter(has=self.page.locator('[data-document=records-test]'))
        expect(card.locator('.course-intro')).to_have_text('外部课程简介保留。先测背景。')
        card.get_by_role('button', name='查看文档').click()
        expect(self.page.locator('#catalog-left-body')).to_contain_text(long_description)
        self.assertIsNone(self.page.request.get(self.url + '/api/state').json())
        self.page.get_by_role('button', name='返回实验目录').click()
        expect(card.get_by_role('button', name='查看文档')).to_be_focused()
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
        expect(links).to_have_count(12)
        self.assertCountEqual(links.all_inner_texts(), [
            'α学生章', '康普顿散射学生章', '相对论电子学生章', '闪烁探测器 γ 测量学生章',
            'X 射线能谱与衰减学生章', '穆斯堡尔透射谱学生章', '正电子湮没寿命谱学生章',
            'β学生章', '计数统计学生章', '卢瑟福散射学生章',
            '活化与半衰期学生章', '宇宙线 μ 子寿命与角分布学生章',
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
