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
            context = browser.new_context(viewport={"width": 1366, "height": 768}, accept_downloads=True,
                                          base_url=f"http://127.0.0.1:{server.server_port}")
            page = context.new_page()
            page.goto("/")
            yield page, now
        finally:
            browser.close()
            server.shutdown()
            worker.join()
            server.server_close()


def action(page, name, operate):
    with page.expect_response(lambda r: r.url.endswith("/api/action") and
                              r.request.post_data_json["action"] == name) as response:
        operate()
    assert response.value.ok, response.value.text()
    return response.value


def open_instruments(page):
    page.locator("[data-experiment=profile-lab]").click()
    page.locator("#operation-tab").click()
    action(page, "output", page.locator("#output-position").check)
    page.locator("[data-page=instrument]").click()
    expect(page.locator("#plot")).to_be_visible()


def peer_page(page, tab="instrument"):
    peer = page.context.new_page()
    peer.goto(page.url.split("#")[0] + "#" + tab)
    expect(peer.locator(f"#{tab}")).to_be_visible()
    return peer


def wait_poll(page):
    with page.expect_response(lambda r: "/api/state?" in r.url) as response:
        pass
    assert response.value.ok
    response.value.json()
    page.evaluate("() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))")


def test_clear_dialog_cannot_adopt_another_instrument_between_polls(lab):
    page, now = lab
    open_instruments(page)
    for device in ("total", "profile"):
        action(page, "device", lambda: page.locator("#device").select_option(device))
        action(page, "start", page.locator("#start").click)
    now[0] = 2
    peer = peer_page(page)
    action(page, "begin_clear_group", page.locator("#clear").click)
    page.locator("#clear-discard").focus()
    expect(peer.locator("#clear-confirm")).to_be_visible()
    first = page.request.get("/api/state").json()
    page.route("**/api/state?*", lambda route: route.fulfill(json=first))
    action(peer, "finish_clear_group", peer.locator("#clear-cancel").click)
    action(peer, "device", lambda: peer.locator("#device").select_option("total"))
    pending = action(peer, "begin_clear_group", peer.locator("#clear").click).json()["clear_confirmation"]
    assert pending["component"] == "device-total" and pending["token"] != first["clear_confirmation"]["token"]
    page.unroute("**/api/state?*")
    expect(page.locator("#device")).to_have_value("total")
    wait_poll(page)
    page.keyboard.press("Enter")
    wait_poll(page)
    state = page.request.get("/api/state").json()
    assert state["clear_confirmation"] == pending
    assert [state["instruments"][d]["exposure_s"] for d in ("profile", "total")] == [2, 2]
    expect(page.locator("#clear-confirm")).to_be_hidden()
    page.locator(".review-clear").click()
    expect(page.locator("#clear-confirm")).to_contain_text("监视计数器")
    action(peer, "finish_clear_group", peer.locator("#clear-cancel").click)
    expect(page.locator("#clear-confirm")).to_be_hidden()


def test_hidden_instrument_does_not_lock_setup_during_clear(lab):
    page, now = lab
    open_instruments(page)
    action(page, "start", page.locator("#start").click)
    now[0] = 2
    peer = peer_page(page, "setup")
    action(page, "begin_clear_group", page.locator("#clear").click)
    expect(page.locator("#clear-confirm")).to_be_visible()
    expect(peer.locator("#clear")).to_be_disabled()
    expect(peer.locator("dialog:modal")).to_have_count(0)
    peer.locator("#operation-tab").click(timeout=3000)
    page.evaluate("location.hash = 'setup'")
    expect(page.locator("#setup")).to_be_visible()
    expect(page.locator("dialog:modal")).to_have_count(0)
    page.locator("[data-page=instrument]").click(timeout=3000)
    expect(page.locator("#clear-confirm")).to_be_visible()
    action(page, "finish_clear_group", page.locator("#clear-cancel").click)
    expect(peer.locator("#clear")).to_be_enabled()
    peer.locator("[data-page=instrument]").click(timeout=3000)
    expect(peer.locator("#plot")).to_be_visible()


@pytest.mark.parametrize("new_round", [False, True])
def test_cancelled_replacement_does_not_survive_into_normal_exit(lab, new_round):
    page, _ = lab
    open_instruments(page)
    peer = peer_page(page)
    page.locator("#open-package").set_input_files(Path(__file__).resolve().parents[1] / "packaging/samples/AEL.nuclemu")
    expect(page.locator("#exit-title")).to_contain_text("载入")
    if new_round:
        snapshot = page.request.get("/api/state").json()
        page.route("**/api/state?*", lambda route: route.fulfill(json=snapshot))
    action(peer, "continue", peer.locator("#cancel").click)
    if new_round:
        peer.locator("#menu-file").click()
        action(peer, "freeze", peer.locator("#leave").click)
        page.unroute("**/api/state?*")
    expect(page.locator("#confirm")).to_be_hidden()
    page.locator("#menu-file").click()
    page.locator("#leave").click()
    expect(page.locator("#confirm")).to_be_visible()
    expect(page.locator("#exit-title")).to_contain_text("退出")
    with page.expect_response(lambda r: r.url.endswith(("/api/replace_package", "/api/action"))) as response:
        page.locator("#discard").click()
    assert response.value.url.endswith("/api/action") and response.value.request.post_data_json["action"] == "discard"
    expect(page.locator("#catalog")).to_be_visible()
    assert page.request.get("/api/state").json() is None


@pytest.mark.parametrize("before_poll", [False, True])
def test_duration_draft_keeps_peer_window_and_measured_counts(lab, before_poll):
    page, now = lab
    open_instruments(page)
    action(page, "device", lambda: page.locator("#device").select_option("total"))
    page.locator("#mode").select_option("timed")
    action(page, "instrument_config", page.locator("#apply-acquisition").click)
    peer = peer_page(page)
    page.locator("#duration").fill("20")
    if before_poll:
        snapshot = page.request.get("/api/state").json()
        page.route("**/api/state?*", lambda route: route.fulfill(json=snapshot))
    peer.locator("#window-size").fill("5")
    window = action(peer, "instrument_config", peer.locator("#apply-acquisition").click)
    if before_poll:
        with page.expect_response(lambda r: r.url.endswith("/api/action") and
                                  r.request.post_data_json["action"] == "start") as started:
            applied = action(page, "instrument_config", page.locator("#start").click)
        assert started.value.ok and started.value.request.post_data_json["expected"]["window_s"] == 5
        page.unroute("**/api/state?*")
    else:
        expect(page.locator("#window-size")).to_have_value("5")
        expect(page.locator("#duration")).to_have_value("20")
        expect(page.locator("#acquisition-error")).to_have_count(0)
        applied = action(page, "instrument_config", page.locator("#apply-acquisition").click)
        action(page, "start", page.locator("#start").click)
    expect(page.locator("#window-size")).to_have_value("5")
    assert "duration_s" not in window.request.post_data_json
    assert "window_s" not in applied.request.post_data_json
    assert applied.json()["instrument"]["duration_s"] == 20
    now[0] = 5
    state = page.request.get("/api/state").json()
    assert [w["counts"] for w in state["counter_windows"]["total"]] == [[60]]


def test_retry_conflicting_duration_keeps_new_window(lab):
    page, _ = lab
    open_instruments(page)
    action(page, "device", lambda: page.locator("#device").select_option("total"))
    page.locator("#mode").select_option("timed")
    action(page, "instrument_config", page.locator("#apply-acquisition").click)
    peer = peer_page(page)
    page.locator("#duration").fill("20")
    peer.locator("#duration").fill("30")
    peer.locator("#window-size").fill("5")
    action(peer, "instrument_config", peer.locator("#apply-acquisition").click)
    expect(page.locator("#acquisition-error")).to_contain_text("其他页面")
    expect(page.locator("#window-size")).to_have_value("5")
    expect(page.locator("#duration")).to_have_value("20")
    applied = action(page, "instrument_config", page.locator("#apply-acquisition").click)
    assert applied.request.post_data_json["expected"] == {"duration_s": 30, "count_limit": None}
    assert "window_s" not in applied.request.post_data_json
    state = applied.json()["instrument"]
    assert (state["duration_s"], state["window_s"]) == (20, 5)


def test_window_edit_preserves_both_limits_set_on_another_page(lab):
    page, _ = lab
    open_instruments(page)
    action(page, "device", lambda: page.locator("#device").select_option("total"))
    session = page.request.get("/api/state").json()["id"]
    response = page.request.post("/api/action", data=dict(session=session, action="instrument_config",
                                                         device="total", count_limit=200, duration_s=10))
    assert response.ok
    expect(page.locator("#count-limit")).to_have_value("200")
    page.locator("#window-size").fill("5")
    applied = action(page, "instrument_config", page.locator("#apply-acquisition").click)
    assert applied.request.post_data_json["expected"] == {"window_s": 1}
    item = applied.json()["instrument"]
    assert (item["count_limit"], item["duration_s"], item["window_s"]) == (200, 10, 5)


def test_mixed_course_independent_gates_and_portable_records(lab, tmp_path):
    page, now = lab
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))

    def act(name, operate):
        return action(page, name, operate).json()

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
