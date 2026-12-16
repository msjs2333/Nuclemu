"""Desktop spectrum workflow for a registered course with a custom physical axis."""

import json
import os
from pathlib import Path
import re
from threading import Thread

import pytest

from nuclemu.core import Axis, Component, Device, Experiment, Parameter, SignalOutput
from nuclemu.web import make_server

playwright = pytest.importorskip("playwright.sync_api")
expect = playwright.expect


def velocity_course(course_id="velocity-spectrum", axis=Axis("velocity", "mm/s")):
    def measure(settings, start, end, rng):
        counts = [0] * 1001
        counts[250] = round(20 * (end - start))
        return {"velocity-detector": counts}

    output = "velocity-detector"
    return Experiment(
        course_id, "速度谱", "测量带符号的速度坐标。",
        (Parameter("bias", "刻度工况", "", 0, 0, 1, integer=True),),
        (Device("spectrometer", "spectrum", "速度谱仪", 1001, ("bias",), input=output,
                axis=axis),), measure,
        outputs=(SignalOutput(output, "速度分道计数", 1001, response="velocity-spectrum-v1"),),
        components=(Component("detector", "detector", "探测器", parameters=("bias",), output=output),
                    Component("display", "instrument", "速度谱仪", device="spectrometer")),
    )


@pytest.fixture
def desktop(tmp_path):
    with playwright.sync_playwright() as browser_tools:
        chromium = browser_tools.chromium
        executable = Path(os.environ.get("NUCLEMU_TEST_BROWSER", chromium.executable_path))
        if not executable.is_file():
            pytest.skip("Install Chromium or set NUCLEMU_TEST_BROWSER")
        browser = chromium.launch(executable_path=executable)
        now = [0]
        server = make_server(directory=tmp_path, clock=lambda: now[0])
        course = velocity_course()
        server.app.definitions[course.id] = course
        custom = velocity_course("custom-spectrum", Axis("arrival time", "ns"))
        server.app.definitions[custom.id] = custom
        worker = Thread(target=server.serve_forever)
        worker.start()
        try:
            page = browser.new_page(viewport={"width": 1366, "height": 768}, accept_downloads=True)
            page.add_init_script("""(() => {
                const prototype = CanvasRenderingContext2D.prototype;
                const labels = new Map();
                window.spectrumLabels = labels;
                const clear = prototype.clearRect, text = prototype.fillText;
                prototype.clearRect = function(...args) {
                    if (this.canvas.id === 'plot') labels.clear();
                    return clear.apply(this, args);
                };
                prototype.fillText = function(label, x, y, ...rest) {
                    if (this.canvas.id === 'plot') labels.set(label, {x, y});
                    return text.call(this, label, x, y, ...rest);
                };
            })()""")
            url = f"http://127.0.0.1:{server.server_port}"
            page.goto(url)
            yield page, url, now
        finally:
            browser.close()
            server.shutdown()
            worker.join()
            server.server_close()


def action(page, name, operate, status=200):
    with page.expect_response(lambda response: response.url.endswith("/api/action") and
                              response.request.post_data_json["action"] == name) as result:
        operate()
    assert result.value.status == status, result.value.text()
    return result.value.json()


def save_spectrum(page, title):
    page.locator("#acquisition-tool-tab").click()
    page.locator("#save-current").click()
    page.locator("#measurement-name").fill(title)
    saved = action(page, "commit_snapshot_group", page.locator("#measurement-save-confirm").click)
    expect(page.locator("#measurement-save")).to_be_hidden()
    return next(item["id"] for item in saved["saved_measurements"] if item["title"] == title)


def calibrate(page, first, last):
    for field, value in zip(("c1", "e1", "c2", "e2"), (0, first, 1000, last)):
        page.locator(f"#calibrate [name={field}]").fill(str(value))
    state = action(page, "calibrate", page.locator("#calibrate button").click)
    assert state["calibration_context"]["settings"] == {"bias": 1}
    assert state["calibration"] == {
        "format": "nuclemu.calibration/3", "mapping": "linear", "domain": [0, 1000],
        "experiment": "velocity-spectrum", "device": "spectrometer", "channels": 1001,
        "channel1": 0, "value1": first, "channel2": 1000, "value2": last,
        "quantity": "velocity", "unit": "mm/s", "conditions": {"bias": 1},
    }
    return state["calibration"]


def save_calibration(page, title):
    page.locator("#save-calibration").click()
    page.locator("#calibration-name").fill(title)
    action(page, "cache_calibration", page.locator("#calibration-save-confirm").click)
    expect(page.locator("#calibration-save-dialog")).to_be_hidden()


def expect_overlay_peak(page, on_right):
    page.wait_for_function("""onRight => {
        const plot = document.querySelector('#plot');
        const middle = Math.floor(plot.width / 2);
        const context = plot.getContext('2d');
        const {data} = context.getImageData(onRight ? middle : 0, Math.floor(plot.height / 4),
                                            middle, Math.floor(plot.height / 3));
        for (let i = 0; i < data.length; i += 4) {
            const [red, green, blue, alpha] = data.subarray(i, i + 4);
            if (alpha && red - green > 75 && green - blue > 20) return true;
        }
        return false;
    }""", arg=on_right)


def test_extreme_calibration_ticks_roi_and_overlay(desktop):
    page, _, now = desktop
    page.locator("[data-experiment=velocity-spectrum]").click()
    page.locator("#operation-tab").click()
    page.locator("#output-velocity-detector").check()
    page.locator("[name=bias]").fill("1")
    action(page, "configure", page.get_by_role("button", name="应用参数").click)
    page.locator("[data-page=instrument]").click()
    action(page, "start", page.locator("#start").click)
    now[0] = 2
    expect(page.locator("#exposure")).to_have_text("2 s")
    action(page, "stop", page.locator("#stop").click)
    page.locator("#analysis-tool-tab").click()
    page.get_by_text("两点速度刻度", exact=True).click()
    page.locator("#first").fill("240")
    page.locator("#last").fill("260")

    def check_readout_and_ticks(end):
        readout = action(page, "calculate_roi", page.locator("#roi button").click)["roi_result"]["readout"]
        assert (readout["roi_counts"], readout["centroid"], readout["coordinate"]) == (40, 250, -end / 2)
        expect(page.locator("#roi-result")).to_contain_text(f"速度 {-end / 2} mm/s")
        page.wait_for_function("""end => {
            const plot = document.querySelector('#plot');
            const labels = window.spectrumLabels;
            // The horizontal zero replaces the vertical zero in the shared label map.
            const ticks = [...labels].filter(([, {y}]) => y === plot.clientHeight - 43 + 18)
                .sort((a, b) => a[1].x - b[1].x);
            return labels.has('速度 / mm/s') && ticks.length >= 3 &&
                [...labels].every(([label, {x, y}]) => Number.isFinite(x) && Number.isFinite(y) &&
                    !/NaN|Infinity/.test(label)) &&
                ticks.every(([label, {x}], i) => {
                    const value = Number(label);
                    const expectedX = 62 + (plot.clientWidth - 62 - 27) * (1 + value / end) / 2;
                    return Number.isFinite(value) && Math.abs(x - expectedX) < .5 &&
                        (i === 0 || x > ticks[i - 1][1].x);
                });
        }""", arg=end, timeout=5000)

    ascending = calibrate(page, -1e308, 1e308)
    action(page, "analysis", page.locator("#energy").check)
    check_readout_and_ticks(1e308)
    save_calibration(page, "正斜率极值刻度")
    reference = save_spectrum(page, "正斜率极值谱")
    page.locator("#analysis-tool-tab").click()
    calibrate(page, 1e308, -1e308)
    check_readout_and_ticks(-1e308)

    # The reference peak at channel 250 has the current axis coordinate of channel 750.
    overlaid = action(page, "analysis", lambda: page.locator("#reference").select_option(reference))
    assert overlaid["reference_calibration"] == ascending
    expect(page.locator("#legend .reference-series")).to_contain_text("正斜率极值谱")
    expect_overlay_peak(page, on_right=True)


def test_signed_calibration_roi_overlay_and_closed_gate_on_reopen(desktop, tmp_path):
    page, url, now = desktop
    page.locator("[data-experiment=velocity-spectrum]").click()
    page.locator("#operation-tab").click()
    page.locator("#output-velocity-detector").check()
    page.locator("[data-page=instrument]").click()
    action(page, "start", page.locator("#start").click)
    now[0] = 2
    expect(page.locator("#exposure")).to_have_text("2 s")
    action(page, "stop", page.locator("#stop").click)
    raw = save_spectrum(page, "原始道谱")

    page.locator("#analysis-tool-tab").click()
    plot = page.locator("#plot")
    roi_result = page.locator("#roi-result")
    page.wait_for_function("window.spectrumLabels.has('道号')")
    page.locator("#first").fill("240")
    page.locator("#last").fill("260")
    raw_readout = action(page, "calculate_roi", page.locator("#roi button").click)["roi_result"]["readout"]
    assert (raw_readout["centroid"], raw_readout["coordinate"]) == (250, None)
    expect(roi_result).to_contain_text("重心 250 道")
    expect(roi_result).not_to_contain_text("mm/s")

    page.locator("#acquisition-tool-tab").click()
    clearing = action(page, "begin_clear_group", page.locator("#clear").click)
    if clearing["clear_confirmation"]:
        action(page, "finish_clear_group", page.locator("#clear-discard").click)
    page.locator("[data-page=setup]").click()
    page.locator("#operation-tab").click()
    page.locator("[name=bias]").fill("1")
    action(page, "configure", page.get_by_role("button", name="应用参数").click)
    page.locator("[data-page=instrument]").click()
    action(page, "start", page.locator("#start").click)
    now[0] = 4
    expect(page.locator("#exposure")).to_have_text("2 s")
    action(page, "stop", page.locator("#stop").click)
    page.locator("#analysis-tool-tab").click()
    page.get_by_text("两点速度刻度", exact=True).click()
    expect(page.get_by_label("速度 1 / mm/s")).to_be_visible()
    ascending = calibrate(page, -5, 5)
    save_calibration(page, "正斜率刻度")
    reference = save_spectrum(page, "正斜率速度谱")
    page.locator("#analysis-tool-tab").click()
    action(page, "analysis", page.locator("#energy").check)
    page.wait_for_function("""() => {
        const labels = window.spectrumLabels;
        return labels.has('速度 / mm/s') && labels.get('-4')?.x < labels.get('4')?.x;
    }""")
    signed_roi = action(page, "calculate_roi", page.locator("#roi button").click)["roi_result"]
    readout = signed_roi["readout"]
    assert (readout["roi_counts"], readout["centroid"], readout["coordinate"]) == (40, 250, -2.5)
    assert (readout["quantity"], readout["unit"]) == ("velocity", "mm/s")
    assert signed_roi["calibration"] == ascending
    expect(roi_result).to_contain_text("速度 -2.5 mm/s")
    assert roi_result.bounding_box()["y"] + roi_result.bounding_box()["height"] <= 768
    assert page.evaluate("document.documentElement.scrollWidth") == 1366

    descending = calibrate(page, 5, -5)
    save_calibration(page, "负斜率刻度")
    current = save_spectrum(page, "负斜率速度谱")
    page.locator("#analysis-tool-tab").click()
    page.wait_for_function("""() => {
        const labels = window.spectrumLabels;
        return labels.has('速度 / mm/s') && labels.get('4')?.x < labels.get('-4')?.x;
    }""")
    calibration_file = page.locator("#cal-file")
    for content in (dict(descending, unit="m/s"), {
            "format": "nuclemu.calibration/1", "unit": "MeV", "experiment": "velocity-spectrum",
            "device": "spectrometer", "channels": 1001, "channel1": 0, "channel2": 1000,
            "energy1": 0, "energy2": 5}):
        action(page, "load_calibration", lambda: calibration_file.set_input_files({
            "name": "calibration.json", "mimeType": "application/json",
            "buffer": json.dumps(content).encode(),
        }), status=400)
        expect(page.locator("#error")).to_be_visible()
        assert page.request.get(url + "/api/state").json()["calibration"] == descending

    uncalibrated = action(page, "analysis", lambda: page.locator("#reference").select_option(raw))
    assert uncalibrated["reference_calibration"] is None
    expect(page.locator("#reference-axis-notice")).to_be_visible()
    expect(page.locator("#legend .reference-series")).to_have_count(0)
    action(page, "analysis", page.locator("#energy").uncheck)
    expect(page.locator("#legend .reference-series")).to_contain_text("原始道谱")
    page.wait_for_function("window.spectrumLabels.has('道号')")
    expect_overlay_peak(page, on_right=False)
    expect(plot).not_to_have_attribute("aria-label", re.compile("mm/s"))
    action(page, "analysis", page.locator("#energy").check)
    overlaid = action(page, "analysis", lambda: page.locator("#reference").select_option(reference))
    assert overlaid["reference_calibration"] == ascending
    expect(page.locator("#legend .reference-series")).to_contain_text("正斜率速度谱")
    expect_overlay_peak(page, on_right=True)
    expect(page.locator("#reference-axis-notice")).to_be_hidden()
    action(page, "select", lambda: page.locator("#sample").select_option(current))

    page.locator("[data-page=records]").click()
    with page.expect_download() as exported:
        page.locator("#download-experiment").click()
    package = tmp_path / exported.value.suggested_filename
    exported.value.save_as(package)
    page.locator("#menu-file").click()
    page.locator("#leave").click()
    page.locator("#discard").click()
    expect(page.locator("#catalog")).to_be_visible()
    with page.expect_response(lambda response: response.url.endswith("/api/open_package")) as reopened:
        page.locator("#open-package").set_input_files(package)
    assert reopened.value.ok, reopened.value.text()
    state = reopened.value.json()
    assert state["analysis"]["physical_axis"]
    assert (state["calibration"], state["reference_calibration"]) == (descending, ascending)
    assert state["selected_observation"]["counts"][250] == 40
    assert state["gates"] == {"spectrometer": False}
    assert not state["any_running"]
    expect(page.locator("#start")).to_be_enabled()
    expect(page.locator("#stop")).to_be_disabled()
    expect(page.locator("#legend .reference-series")).to_contain_text("正斜率速度谱")
    expect_overlay_peak(page, on_right=True)
    page.locator("#analysis-tool-tab").click()
    reopened_roi = action(page, "calculate_roi", page.locator("#roi button").click)["roi_result"]
    assert reopened_roi["readout"]["coordinate"] == 2.5
    expect(roi_result).to_contain_text("速度 2.5 mm/s")
    now[0] = 6
    started = action(page, "start", page.locator("#start").click)
    assert started["selected_item_id"] is None
    assert started["instrument"]["readable_exposure_s"] == 0
    expect(page.locator("#legend")).not_to_contain_text("当前谱")


def test_external_quantity_label_passes_through(desktop):
    page, _, _ = desktop
    page.locator("[data-experiment=custom-spectrum]").click()
    page.locator("[data-page=instrument]").click()
    page.locator("#analysis-tool-tab").click()
    page.get_by_text("两点arrival time刻度", exact=True).click()
    expect(page.get_by_label("arrival time 1 / ns")).to_be_visible()
    for field, value in zip(("c1", "e1", "c2", "e2"), (0, 0, 1000, 100)):
        page.locator(f"#calibrate [name={field}]").fill(str(value))
    state = action(page, "calibrate", page.locator("#calibrate button").click)
    assert (state["calibration"]["quantity"], state["calibration"]["unit"]) == ("arrival time", "ns")
    action(page, "analysis", page.locator("#energy").check)
    expect(page.locator("#plot")).to_have_attribute("aria-label", re.compile("arrival time / ns"))
