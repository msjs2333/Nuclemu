"""Exercise the apparatus and materials fallback with teacher-defined course data."""

from dataclasses import replace
import unittest

import test_catalog_records_browser as fixtures
import test_web_review_browser as review
from nuclemu.core import Axis, Component, Connection, Device, Experiment, Parameter, SignalOutput

if fixtures.sync_playwright:
    from playwright.sync_api import expect


DESCRIPTION = "公开的课程说明 <b>按原文显示</b>"
GUIDE = "使用独立的采集门。<button>按钮示例</button>"
LONG_LABEL = "设备说明" * 45


def mixed_course(title):
    outputs = ("event-rate", "velocity-bins")
    return Experiment(
        "teacher-mixed-presentation", title, DESCRIPTION,
        (Parameter("gain", "增益", "", 1, 1, 8, integer=True),),
        (Device("counter-x", "counter", "脉冲计数", input=outputs[0]),
         Device("spectrum-y", "spectrum", "速度分道", 3, input=outputs[1], axis=Axis("velocity", "mm/s"))),
        lambda settings, start, end, rng: {outputs[0]: [0], outputs[1]: [0, 0, 0]},
        question="从两种读数观察同一工况。", guide=(DESCRIPTION, GUIDE),
        components=(
            Component("source", "source", "光路", LONG_LABEL, parameters=("gain",), illustration="source"),
            Component("monitor", "probe", "光路", "接收脉冲。", output=outputs[0]),
            Component("filter", "optics", "调节单元"),
            Component("collimator", "optics", "准直单元"),
            Component("signal-cable", "wire", "传输线"),
            Component("spectral-detector", "probe", "光谱探测", illustration="silicon"),
            Component("housing", "mixed-console", "综合读出", devices=("counter-x", "spectrum-y")),
        ),
        connections=(
            Connection("source", "monitor", "particle", "入射路径"),
            Connection("monitor", "housing", "signal", "计数脉冲"),
            Connection("spectral-detector", "housing", "signal", "分道信号"),
        ),
        outputs=(SignalOutput(outputs[0], "计数", response="public-counter-response"),
                 SignalOutput(outputs[1], "脉冲输出", 3, response="public-spectrum-response")),
    )


@unittest.skipUnless(fixtures.sync_playwright, "Install Playwright to run browser checks")
class CourseAdaptersBrowserTests(unittest.TestCase):
    setUp = fixtures.CatalogRecordsBrowserTests.setUp
    stop_server = fixtures.CatalogRecordsBrowserTests.stop_server
    enter = fixtures.CatalogRecordsBrowserTests.enter
    screenshot = fixtures.CatalogRecordsBrowserTests.screenshot

    def test_same_title_keeps_teacher_diagram_and_plain_text(self):
        page = self.page
        course = mixed_course(self.server.app.definitions["alpha"].title)
        self.server.app.definitions[course.id] = course
        page.reload()
        card = page.locator("article").filter(has=page.locator(f"[data-experiment='{course.id}']"))
        expect(card.locator("h3")).to_have_text(course.title)
        expect(card.locator("img[data-illustration]")).to_have_count(2)
        expect(card.locator(".rig-symbol")).to_have_count(len(course.components) - 2)
        expect(card.locator(".course-intro")).to_have_text(course.description)
        self.enter(course.id)
        expect(page.locator("#apparatus .particle-flow, .flow-note")).to_have_count(0)
        expect(page.locator("#apparatus img[data-illustration=source]")).to_have_count(1)
        expect(page.locator("#apparatus img[data-illustration=silicon]")).to_have_count(1)
        expect(page.locator("#apparatus .part-select")).to_have_count(len(course.components))
        bounds = page.locator("#apparatus").bounding_box()
        button = page.locator("[data-part=source]").bounding_box()
        self.assertAlmostEqual(bounds["y"] + bounds["height"]/2, button["y"] + button["height"]/2, delta=1)
        self.assertEqual(page.evaluate("document.documentElement.scrollWidth"), 1366)
        page.wait_for_function("""() => {
            const canvas = document.querySelector('#apparatus .wiring')
            return canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height)
                .data.some((value, index) => index % 4 === 3 && value > 0)
        }""")
        page.locator("#show-connections").click()
        table = page.locator("#connections table")
        expect(table).to_be_visible()
        expect(table.locator("tbody tr")).to_have_count(len(course.connections))
        expect(table).to_contain_text("光路（source）")
        expect(table).to_contain_text("光路（monitor）")
        expect(table).to_contain_text("计数脉冲")
        self.screenshot("teacher-mixed-connections")
        page.locator("#close-connections").click()
        page.locator("[data-part=source]").click()
        expect(page.locator("#introduction-panel .part-description")).to_have_text(LONG_LABEL)
        page.locator("[data-page=materials]").click()
        body = page.locator("#student-page-body")
        expect(body.locator("p").nth(0)).to_have_text(DESCRIPTION)
        expect(body.locator("p").nth(1)).to_have_text(GUIDE)
        expect(body.locator("img, a, b, button, table")).to_have_count(0)

    def test_mixed_component_uses_both_instrument_targets_and_declared_switches(self):
        page = self.page
        course = mixed_course("混合仪器")
        self.server.app.definitions[course.id] = course
        page.reload()
        self.enter(course.id)
        page.locator("#output-event-rate").check()
        page.locator("#output-velocity-bins").check()
        page.locator("[name=gain]").fill("3")
        with page.expect_response(lambda response: response.url.endswith("/api/action") and
                                  response.request.post_data_json["action"] == "configure") as applied:
            page.get_by_role("button", name="应用参数").click()
        self.assertTrue(applied.value.ok, applied.value.text())
        self.assertEqual(applied.value.request.post_data_json["expected"], {"gain": 1})
        self.assertEqual(applied.value.json()["settings"], {"gain": 3})
        self.assertEqual(applied.value.json()["output_enabled"], {"event-rate": True, "velocity-bins": True})

        for label, device in (("脉冲计数", "counter-x"), ("速度分道", "spectrum-y")):
            page.locator("[data-part=housing]").click()
            with page.expect_response(lambda response: response.url.endswith("/api/action") and
                                      response.request.post_data_json["action"] == "device") as selected:
                page.get_by_role("button", name="打开" + label).click()
            self.assertTrue(selected.value.ok, selected.value.text())
            self.assertEqual(selected.value.json()["device"], device)
            expect(page.locator("[data-page=instrument]")).to_have_attribute("aria-current", "page")
            page.locator("[data-page=setup]").click()
        self.screenshot("teacher-mixed-apparatus")

    def test_long_teacher_title_wraps_in_catalog(self):
        course = replace(mixed_course("长标题"), title="Independent" * 40)
        self.server.app.definitions[course.id] = course
        self.page.reload()
        card = self.page.locator("article").filter(has=self.page.locator(f"[data-experiment='{course.id}']"))
        expect(card.locator("h3")).to_have_text(course.title)
        self.assertTrue(self.page.evaluate("document.documentElement.scrollWidth === document.documentElement.clientWidth"))
        self.enter(course.id)
        expect(self.page.locator("#lab-title")).to_have_text(course.title)
        self.assertTrue(self.page.evaluate("document.documentElement.scrollWidth === document.documentElement.clientWidth"))

    def test_default_parts_allow_instrument_entry_and_use_output_label_once(self):
        course = replace(mixed_course("自动接线"), components=(), connections=())
        self.server.app.definitions[course.id] = course
        self.page.reload()
        self.enter(course.id)
        expect(self.page.get_by_role("switch", name="脉冲输出", exact=True)).to_be_visible()
        self.page.locator("[data-part=device-spectrum-y]").click()
        self.page.get_by_role("button", name="打开速度分道").click()
        expect(self.page.locator("[data-page=instrument]")).to_have_attribute("aria-current", "page")
        self.assertEqual(self.page.request.get(self.url + "/api/state").json()["device"], "spectrum-y")

    def test_same_parameter_conflict_preserves_draft_and_requires_current_base(self):
        page = self.page
        course = mixed_course("参数编辑")
        self.server.app.definitions[course.id] = course
        page.reload()
        self.enter(course.id)
        stale = page.request.get(self.url + "/api/state").json()
        field = page.locator("[name=gain]")
        field.fill("3")
        release = review.WebReviewBrowserTests.hold_poll(page, stale)
        raced = page.request.post(self.url + "/api/action", data={
            "session": stale["id"], "action": "configure", "values": {"gain": 4}, "expected": {"gain": 1},
        })
        self.assertTrue(raced.ok, raced.text())
        button = page.get_by_role("button", name="应用参数")
        with page.expect_response(lambda response: response.url.endswith("/api/action")) as rejected:
            button.click()
        self.assertFalse(rejected.value.ok)
        self.assertEqual(rejected.value.request.post_data_json["expected"], {"gain": 1})
        expect(page.locator("#component [role=alert]")).to_contain_text("实验设置已改变")
        expect(field).to_have_value("3")
        release()
        expect(page.locator(".setting-conflict")).to_contain_text("当前值已改为 4")
        with page.expect_response(lambda response: response.url.endswith("/api/action")) as accepted:
            button.click()
        self.assertTrue(accepted.value.ok, accepted.value.text())
        self.assertEqual(accepted.value.request.post_data_json["expected"], {"gain": 4})
        self.assertEqual(accepted.value.json()["settings"], {"gain": 3})
