"""把 specs/畫面.feature 接到真的瀏覽器上（E2E，由 AI 維護）。

執行：uv run --group e2e pytest e2e -p no:cacheprovider
"""
import functools
import http.server
import threading
from pathlib import Path

import pytest
from axe_playwright_python.sync_playwright import Axe
from playwright.sync_api import Page, expect
from pytest_bdd import given, parsers, scenarios, then, when

from app.build import build

ROOT = Path(__file__).resolve().parent.parent
SITE = ROOT / "site"
SERIOUS = {"critical": "嚴重", "serious": "重大"}

scenarios("../specs/畫面.feature")


@pytest.fixture(scope="session")
def base_url_site():
    build(ROOT / "readme.md", ROOT / "content" / "guides.json", SITE)
    handler = functools.partial(QuietHandler, directory=str(SITE))
    server = http.server.ThreadingHTTPServer(("127.0.0.1", 0), handler)
    threading.Thread(target=server.serve_forever, daemon=True).start()
    yield f"http://127.0.0.1:{server.server_port}/"
    server.shutdown()


class QuietHandler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def go(page: Page, base: str, where: str):
    page.goto(base if where == "首頁" else base + where)
    page.wait_for_selector("main h1, main .error, main .empty")


@given("網站資料載入失敗")
def _fail(page: Page):
    page.route("**/data.js", lambda route: route.abort())


@given(parsers.re(r"螢幕寬度是「(?P<width>\d+)」"))
def _width(page: Page, width):
    page.set_viewport_size({"width": int(width), "height": 800})


@when(parsers.re(r"打開「(?P<where>.+)」"))
def _open(page: Page, base_url_site, where):
    go(page, base_url_site, where)


@when(parsers.re(r"在篩選框輸入「(?P<text>.+)」"))
def _filter(page: Page, text):
    page.get_by_label("在這個分類裡篩選").fill(text)


@when(parsers.re(r"按下標籤「(?P<tag>.+)」"))
def _tag(page: Page, tag):
    page.locator(".chip", has_text=tag).click()


@when(parsers.re(r"在搜尋框輸入「(?P<text>.+)」並送出"))
def _search(page: Page, text):
    page.get_by_label("搜尋全部資源").fill(text)
    page.get_by_role("button", name="搜尋").click()
    page.wait_for_url("**#/search*")
    expect(page.locator("main h1")).to_contain_text(text)


@when(parsers.re(r"按下「(?P<name>.+)」"))
def _press(page: Page, name):
    page.get_by_role("button", name=name).first.click()


@when("重新整理頁面")
def _reload(page: Page):
    page.reload()
    page.wait_for_selector("main h1")


@then(parsers.re(r"頁面大標題是「(?P<title>.+)」"))
def _title(page: Page, title):
    assert page.locator("main h1").inner_text().strip().split("\n")[0] == title


@then(parsers.re(r"看得到「(?P<themes>\d+)」個主題、「(?P<paths>\d+)」條學習路線"))
def _home(page: Page, themes, paths):
    assert page.locator(".theme").count() == int(themes)
    assert page.locator(".hero ~ section .path-card").count() == int(paths)


@then(parsers.re(r"看得到小標題「(?P<heads>.+)」"))
def _heads(page: Page, heads):
    assert [h.strip() for h in page.locator(".guide h2").all_inner_texts()] == heads.split("、")


@then(parsers.re(r"精選推薦有「(?P<n>\d+)」個"))
def _picks(page: Page, n):
    assert page.locator(".picks .card").count() == int(n)


@then(parsers.re(r"數量顯示「(?P<text>.+)」"))
def _count(page: Page, text):
    expect(page.locator("#count")).to_have_text(text)


@then(parsers.re(r"看到訊息「(?P<text>.+)」"))
def _message(page: Page, text):
    expect(page.locator("main")).to_contain_text(text)


@then(parsers.re(r"列出的每個資源都有標籤「(?P<tag>.+)」"))
def _every_tag(page: Page, tag):
    rows = page.locator("#results ul.list > li")
    assert rows.count() > 0
    for i in range(rows.count()):
        assert tag in rows.nth(i).locator(".tag").all_inner_texts()


@then(parsers.re(r"跳出提示「(?P<text>.+)」"))
def _toast(page: Page, text):
    expect(page.locator("#toast")).to_have_text(text)


@then(parsers.re(r"收藏清單是「(?P<names>.+)」"))
def _saved(page: Page, names):
    shown = [t.replace("（開新分頁）", "").strip() for t in page.locator("main .list .name").all_inner_texts()]
    assert shown == names.split("、")


@then(parsers.re(r"路線的分類依序是「(?P<names>.+)」"))
def _path(page: Page, names):
    assert page.locator(".timeline h2").all_inner_texts() == names.split("、")


@then("頁面沒有左右捲軸")
def _no_scroll(page: Page):
    assert page.evaluate("document.documentElement.scrollWidth <= window.innerWidth")


@then("同一排的卡片一樣高")
def _same_height(page: Page):
    expect(page.locator("h1")).to_be_visible()
    boxes = page.locator(".grid > li").evaluate_all(
        "els => els.map(li => { const c = li.matches('.card') ? li : li.querySelector('.card');"
        " const r = c.getBoundingClientRect(); return [Math.round(li.getBoundingClientRect().top), r.height]; })"
    )
    rows: dict[int, list[float]] = {}
    for top, height in boxes:
        rows.setdefault(top, []).append(height)
    uneven = {top: hs for top, hs in rows.items() if max(hs) - min(hs) > 1}
    assert boxes and not uneven, f"同一排卡片高度不同：{uneven}"


@then(parsers.re(r"無障礙檢查沒有「(?P<a>.+)」或「(?P<b>.+)」的問題"))
def _axe(page: Page, a, b):
    levels = [k for k, v in SERIOUS.items() if v in (a, b)]
    assert len(levels) == 2, f"不認得的等級：{a}、{b}"
    violations = Axe().run(page).response["violations"]
    bad = [f"{v['id']}（{v['impact']}）：{v['help']}" for v in violations if v["impact"] in levels]
    assert not bad, "\n".join(bad)
