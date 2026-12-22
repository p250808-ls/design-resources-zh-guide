"""把 specs/資源標籤.feature 接到程式上（步驟定義，由 AI 維護）。"""
import pytest
from pytest_bdd import parsers, scenarios, then, when

from app.tags import tags_for

NONE = "（沒有標籤）"

scenarios("../specs/資源標籤.feature")


@pytest.fixture
def world():
    return {}


@when(parsers.re(r"資源說明是「(?P<desc>.+)」"))
def _desc(world, desc):
    world["tags"] = tags_for(desc)


@then(parsers.re(r"標籤是「(?P<tags>.+)」"))
def _tags(world, tags):
    assert ("、".join(world["tags"]) or NONE) == tags
