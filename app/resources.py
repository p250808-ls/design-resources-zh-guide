"""把資源清單（readme.md）解析成「分類 → 資源」（規則程式，由 AI 維護）。"""
from __future__ import annotations

import re
from dataclasses import dataclass, field

HEADING = re.compile(r"^##\s+(?P<name>.+?)\s*$")
LINK = re.compile(r"^\[(?P<name>.+?)\]\((?P<url>[^)\s]+)\)$")
EMOJI_CODE = re.compile(r":[a-z0-9_+-]+:")
SEPARATOR = re.compile(r"^[\s|:-]+$")


@dataclass
class Resource:
    name: str
    url: str
    description: str


@dataclass
class Category:
    name: str
    slug: str
    intro: str = ""
    resources: list[Resource] = field(default_factory=list)


def slugify(name: str) -> str:
    """和 GitHub 標題錨點一樣的寫法：小寫、拿掉符號、空白換成 -。"""
    text = re.sub(r"[^\w\s-]", "", name.lower())
    return text.replace(" ", "-")


def clean(text: str) -> str:
    text = EMOJI_CODE.sub("", text.replace("&nbsp;", " "))
    return re.sub(r"\s+", " ", text).strip()


def parse_row(line: str) -> Resource | None:
    """表格的一列 → 一個資源；標題列、分隔線、不是連結的列都不算。"""
    if SEPARATOR.match(line):
        return None
    cells = line.split("|")[1:]
    match = LINK.match(cells[0].strip())
    if not match:
        return None
    url = match["url"]
    if not url.startswith(("http://", "https://")):
        return None
    description = clean(" ".join(cells[1:]))
    return Resource(name=clean(match["name"]), url=url, description=description)


def parse_readme(text: str) -> list[Category]:
    categories: list[Category] = []
    current: Category | None = None
    for raw in text.splitlines():
        line = raw.strip()
        heading = HEADING.match(line)
        if heading:
            current = Category(name=heading["name"], slug=slugify(heading["name"]))
            categories.append(current)
        elif current is None:
            continue
        elif line.startswith(">") and not current.intro:
            current.intro = clean(line[1:])
        elif line.startswith("|"):
            resource = parse_row(line)
            if resource and all(r.url != resource.url for r in current.resources):
                current.resources.append(resource)
    return [c for c in categories if c.resources]
