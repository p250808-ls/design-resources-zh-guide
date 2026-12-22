"""把 specs/網站資料.feature 接到程式上（步驟定義，由 AI 維護）。"""
import json
from pathlib import Path

import pytest
from pytest_bdd import given, parsers, scenarios, then, when

from app.build import PREFIX, build, main
from app.resources import parse_readme
from app.site_data import SiteDataError, build_site_data

ROOT = Path(__file__).resolve().parent.parent

scenarios("../specs/網站資料.feature")


@pytest.fixture
def world():
    return {"guides": {"themes": [], "categories": {}, "paths": []}}


def guide(zh, theme, picks):
    return {"zh": zh, "theme": theme, "what": "w", "when": "w", "steps": ["s"], "caution": "c", "picks": picks}


def category(world, slug):
    matches = [c for c in world["data"]["categories"] if c["slug"] == slug]
    assert matches, f"找不到分類「{slug}」"
    return matches[0]


def split(text):
    return text.split("、")


@given("資源清單是")
def _readme(world, docstring):
    world["readme"] = docstring


@given(parsers.re(r"主題有「(?P<theme>.+)」"))
def _theme(world, theme):
    world["guides"]["themes"].append({"id": theme, "zh": theme, "summary": ""})


@given("中文教學是")
def _guides(world, datatable):
    for slug, zh, theme, pick, why in datatable[1:]:
        world["guides"]["categories"][slug] = guide(zh, theme, [{"name": pick, "why": why}])


@given(parsers.re(r"中文教學拿掉「(?P<slug>.+)」"))
def _remove(world, slug):
    del world["guides"]["categories"][slug]


@given(parsers.re(r"中文教學多了「(?P<slug>.+)」"))
def _extra(world, slug):
    world["guides"]["categories"][slug] = guide(slug, "basics", [])


@given(parsers.re(r"「(?P<slug>.+)」的推薦改成「(?P<pick>.+)」"))
def _pick(world, slug, pick):
    world["guides"]["categories"][slug]["picks"] = [{"name": pick, "why": "?"}]


@given(parsers.re(r"「(?P<slug>.+)」的主題改成「(?P<theme>.+)」"))
def _change_theme(world, slug, theme):
    world["guides"]["categories"][slug]["theme"] = theme


@given(parsers.re(r"學習路線「(?P<name>.+)」依序是「(?P<steps>.+)」"))
def _path(world, name, steps):
    world["guides"]["paths"].append({"id": "p", "zh": name, "summary": "", "steps": split(steps)})


@when("建置網站資料")
def _build(world):
    try:
        world["data"] = build_site_data(parse_readme(world["readme"]), world["guides"])
    except SiteDataError as e:
        world["error"] = str(e)


@when("用專案的 readme.md 和 content/guides.json 建置網站")
def _build_project(world, tmp_path):
    out = tmp_path / "output" / "site"
    assert main([str(ROOT / "readme.md"), str(ROOT / "content" / "guides.json"), str(out)]) == 0
    world["target"] = build(ROOT / "readme.md", ROOT / "content" / "guides.json", out)
    world["data"] = json.loads(world["target"].read_text(encoding="utf-8").removeprefix(PREFIX).rstrip().rstrip(";"))


@then("網站分類依序是")
def _categories(world, datatable):
    actual = [[c["slug"], c["name"], c["zh"], c["theme"], c["intro"], str(len(c["resources"]))]
              for c in world["data"]["categories"]]
    assert actual == datatable[1:]


@then(parsers.re(r"資源總數是「(?P<total>\d+)」"))
def _total(world, total):
    assert world["data"]["total"] == int(total)


@then(parsers.re(r"分類「(?P<slug>.+)」的推薦是"))
def _picks(world, slug, datatable):
    actual = [[p["name"], p["url"], p["host"], p["desc"], p["why"]] for p in category(world, slug)["picks"]]
    assert actual == datatable[1:]


@then(parsers.re(r"分類「(?P<slug>.+)」的資源網站依序是「(?P<hosts>.+)」"))
def _hosts(world, slug, hosts):
    assert [r["host"] for r in category(world, slug)["resources"]] == split(hosts)


@then(parsers.re(r"分類「(?P<slug>.+)」的資源標籤依序是「(?P<tags>.+)」"))
def _resource_tags(world, slug, tags):
    assert ["/".join(r["tags"]) for r in category(world, slug)["resources"]] == split(tags)


@then(parsers.re(r"建置失敗，原因是「(?P<message>.+)」"))
def _error(world, message):
    assert world.get("error") == message, f"應該失敗並說明「{message}」，實際 {world.get('error')}"


@then(parsers.re(r"學習路線「(?P<name>.+)」依序是「(?P<steps>.+)」"))
def _path_kept(world, name, steps):
    paths = [p for p in world["data"]["paths"] if p["zh"] == name]
    assert paths and paths[0]["steps"] == split(steps)


@then(parsers.re(r"產生的檔案是「(?P<name>.+)」，開頭是「(?P<start>.+)」"))
def _file(world, name, start):
    assert world["target"].name == name
    assert world["target"].read_text(encoding="utf-8").startswith(start)


@then(parsers.re(r"網站有「(?P<c>\d+)」個分類、「(?P<t>\d+)」個主題、「(?P<p>\d+)」條學習路線、「(?P<r>\d+)」個資源"))
def _project_totals(world, c, t, p, r):
    data = world["data"]
    assert (len(data["categories"]), len(data["themes"]), len(data["paths"]), data["total"]) == (
        int(c), int(t), int(p), int(r))


@then(parsers.re(r"每個分類都有中文名稱、使用步驟和至少「(?P<n>\d+)」個推薦"))
def _complete(world, n):
    for c in world["data"]["categories"]:
        assert c["zh"] and c["steps"], c["slug"]
    assert min(len(c["picks"]) for c in world["data"]["categories"]) >= int(n)
