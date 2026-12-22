"""把 specs/資源清單.feature 接到程式上（步驟定義，由 AI 維護）。

步驟只負責把規格裡引號「」和表格的字拿去比對；預期結果寫在規格裡，不寫死在這裡。
"""
from pathlib import Path

import pytest
from pytest_bdd import given, parsers, scenarios, then, when

from app.resources import parse_readme

ROOT = Path(__file__).resolve().parent.parent

scenarios("../specs/資源清單.feature")


@pytest.fixture
def world():
    return {}


def find(world, name):
    matches = [c for c in world["categories"] if c.name == name]
    assert matches, f"找不到分類「{name}」，實際有 {[c.name for c in world['categories']]}"
    return matches[0]


@given("資源清單是")
def _readme(world, docstring):
    world["readme"] = docstring


@given(parsers.re(r"資源清單是只有一個資源的分類「(?P<name>.+)」"))
def _one_category(world, name):
    world["readme"] = f"## {name}\n\n| A | B |\n| - | - |\n| [X](https://x.example/) | Y |\n"


@given(parsers.re(r"資源清單是只有一個資源「(?P<name>.+)」，說明是「(?P<desc>.+)」"))
def _one_resource(world, name, desc):
    world["readme"] = f"## Test\n\n| A | B |\n| - | - |\n| [{name}](https://x.example/) | {desc} |\n"


@when("整理資源清單")
def _parse(world):
    world["categories"] = parse_readme(world["readme"])


@when("整理專案的 readme.md")
def _parse_project(world):
    world["categories"] = parse_readme((ROOT / "readme.md").read_text(encoding="utf-8"))


@then("分類依序是")
def _categories(world, datatable):
    actual = [[c.name, c.slug, c.intro, str(len(c.resources))] for c in world["categories"]]
    assert actual == datatable[1:]


@then(parsers.re(r"分類「(?P<name>.+)」的資源依序是"))
def _resources(world, name, datatable):
    actual = [[r.name, r.url, r.description] for r in find(world, name).resources]
    assert actual == datatable[1:]


@then(parsers.re(r"分類「(?P<name>.+)」的網址代號是「(?P<slug>.+)」"))
def _slug(world, name, slug):
    assert find(world, name).slug == slug


@then(parsers.re(r"那個資源的名稱是「(?P<name>.+)」，說明是「(?P<desc>.+)」"))
def _cleaned(world, name, desc):
    resource = world["categories"][0].resources[0]
    assert (resource.name, resource.description) == (name, desc)


@then(parsers.re(r"一共讀到「(?P<categories>\d+)」個分類、「(?P<resources>\d+)」個資源"))
def _totals(world, categories, resources):
    assert len(world["categories"]) == int(categories)
    assert sum(len(c.resources) for c in world["categories"]) == int(resources)


@then(parsers.re(r"第一個分類是「(?P<first>.+)」，最後一個分類是「(?P<last>.+)」"))
def _first_last(world, first, last):
    assert (world["categories"][0].name, world["categories"][-1].name) == (first, last)
