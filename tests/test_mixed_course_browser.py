"""A trusted directory course with no built-in illustrations or reading material."""

import os
from pathlib import Path
from threading import Thread

import pytest

from nuclemu.exchange import load_item, load_package
from nuclemu.web import make_server

playwright = pytest.importorskip("playwright.sync_api")
expect = playwright.expect


@pytest.fixture
def lab(tmp_path):
    directory = Path(__file__).resolve().parents[1] / "examples" / "mixed"
    with playwright.sync_playwright() as tools:
        executable = Path(os.environ.get("NUCLEMU_TEST_BROWSER", tools.chromium.executable_path))
        if not executable.is_file():
            pytest.skip("Install Chromium or set NUCLEMU_TEST_BROWSER")
        browser = tools.chromium.launch(executable_path=executable)
        now = [0]
        server = make_server([directory], directory=tmp_path, clock=lambda: now[0])
        worker = Thread(target=server.serve_forever)
        worker.start()
        try:
            page = browser.new_page(viewport={"width": 1366, "height": 768}, accept_downloads=True)
            page.goto(f"http://127.0.0.1:{server.server_port}")
            yield page, now
        finally:
            browser.close()
            server.shutdown()
            worker.join()
            server.server_close()


def test_mixed_course_independent_gates_and_portable_records(lab, tmp_path):
    page, now = lab
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))

    def act(name, operate):
        with page.expect_response(lambda r: r.url.endswith("/api/action") and
                                  r.request.post_data_json["action"] == name) as response:
            operate()
        assert response.value.ok, response.value.text()
        return response.value.json()

    def save(title):
        page.locator("#save-current").click()
        page.locator("#measurement-name").fill(title)
        return act("commit_snapshot_group", page.locator("#measurement-save-confirm").click)

    page.locator("[data-experiment=profile-lab]").click()
    page.locator("#show-connections").click()
    expect(page.locator("dialog[open]")).to_contain_text("位置与计数脉冲")
    page.locator("#close-connections").click()
    page.locator("[data-page=materials]").click()
    expect(page.get_by_text("移动束斑，比较不同位置上的道谱。", exact=True)).to_be_visible()
    page.locator("[data-page=setup]").click()
    page.locator("#operation-tab").click()
    page.locator("[name=offset]").fill("-10")
    act("configure", page.get_by_role("button", name="应用参数").click)
    state = act("output", page.locator("#output-position").check)
    assert state["output_enabled"] == {"position": True, "monitor": True}
    assert "pulser-12-per-second-v1" not in str(state)
    page.locator("[data-part=rack]").click()
    page.get_by_role("button", name="打开位置谱仪").click()
    expect(page.locator("#plot")).to_be_visible()
    assert act("start", page.locator("#start").click)["gates"] == {"profile": True, "total": False}
    now[0] = 1
    act("device", lambda: page.locator("#device").select_option("total"))
    expect(page.locator("#counter")).to_be_visible()
    assert all(act("start", page.locator("#start").click)["gates"].values())
    now[0] = 3
    closed = act("stop", page.locator("#stop").click)
    assert closed["gates"] == {"profile": True, "total": False}
    assert closed["instruments"]["total"]["counts"] == [24]
    save("监视读数")
    now[0] = 4
    act("device", page.get_by_role("button", name="位置谱仪", exact=True).click)
    closed = act("stop", page.locator("#stop").click)
    assert closed["instruments"]["profile"]["counts"][40] == 48
    page.locator("#analysis-tool-tab").click()
    page.get_by_text("两点displacement刻度", exact=True).click()
    for key, value in zip(("c1", "e1", "c2", "e2"), (0, -100, 100, 100)):
        page.locator(f"#calibrate [name={key}]").fill(str(value))
    calibrated = act("calibrate", page.locator("#calibrate button").click)
    assert calibrated["calibration"]["unit"] == "µm"
    page.locator("#save-calibration").click()
    page.locator("#calibration-name").fill("位移标尺")
    page.locator("#calibration-save-confirm").click()
    expect(page.locator("#calibration-notice")).to_contain_text("刻度已保存")
    page.locator("#acquisition-tool-tab").click()
    saved = save("位置分布")
    page.locator("[data-page=records]").click()
    expect(page.locator("#products tr")).to_have_count(3)
    for title, device, suffix in (("监视读数", "total", "json"), ("位置分布", "profile", "csv")):
        row = page.locator("#products tr").filter(has_text=title)
        row.locator("input").check()
        row.locator("select").select_option(suffix)
        with page.expect_download() as download:
            page.locator("#export").click()
        bundle = load_item(download.value.path().read_bytes())
        record = next(i for i in bundle["items"] if i["kind"] == "measurement")
        assert record["document"]["snapshot"]["device"] == device
        assert record["title"] == title
        assert "group" not in record
        row.locator("input").uncheck()
    path = tmp_path / "mixed.nuclemu"
    with page.expect_download() as download:
        page.locator("#download-experiment").click()
    download.value.save_as(path)
    doc = load_package(path.read_bytes())
    assert len(doc["items"]) == 3 and "profile-bin-50-v1" not in str(doc)
    page.locator("#open-package").set_input_files(path)
    now[0] = 100
    with page.expect_response("**/api/replace_package") as response:
        page.locator("#discard").click()
    restored = response.value.json()
    assert restored["id"] != saved["id"] and restored["time_s"] == 4
    assert not any(restored["gates"].values()) and not any(restored["output_enabled"].values())
    assert restored["definition"]["bindings"] == state["definition"]["bindings"]
    assert [(s["device"], s["exposure_s"]) for s in restored["snapshots"]] == [("total", 2), ("profile", 4)]
    expect(page.locator("#plot")).to_be_visible()
    page.locator("[data-page=records]").click()
    expect(page.locator("#products tr")).to_have_count(3)
    assert not errors


def test_browser_can_recover_from_unresolvable_api_window(lab):
    page, now = lab
    page.locator("[data-experiment=profile-lab]").click()
    page.locator("#operation-tab").click()
    page.locator("#output-position").check()
    page.locator("[data-page=instrument]").click()
    page.locator("#device").select_option("total")
    expect(page.locator("#counter")).to_be_visible()
    now[0] = 2
    # The API can request a much shorter window than the numeric form.
    result = page.evaluate("""async () => {
        const state = await (await fetch('/api/state')).json()
        const started = await fetch('/api/action', {
            method: 'POST', headers: {'Content-Type': 'application/json'},
            body: JSON.stringify({session: state.id, action: 'start', device: 'total', window_s: 2.23e-16})
        })
        return await started.json()
    }""")
    assert result["gates"]["total"]
    now[0] = 3
    resume = page.get_by_role("button", name="恢复仿真")
    expect(resume).to_be_visible()
    page.locator("#window-size").fill("1")
    with page.expect_response(lambda r: r.url.endswith("/api/action") and
                              r.request.post_data_json["action"] == "instrument_config") as applied:
        page.locator("#apply-acquisition").click()
    assert applied.value.ok, applied.value.text()
    resume.click()
    expect(resume).to_be_hidden()
    now[0] = 4
    expect(page.locator("#current-readout")).to_contain_text("12")
    page.locator("#stop").click()
    expect(page.locator("#start")).to_be_enabled()
