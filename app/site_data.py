"""把資源清單和中文教學合成網站要用的資料（規則程式，由 AI 維護）。"""
from __future__ import annotations

from urllib.parse import urlparse

from app.resources import Category, Resource
from app.tags import tags_for


class SiteDataError(ValueError):
    """str(錯誤) 就是給使用者看的原因。"""


def host_of(url: str) -> str:
    host = urlparse(url).netloc.lower()
    return host.removeprefix("www.")


def resource_data(resource: Resource) -> dict:
    return {
        "name": resource.name,
        "url": resource.url,
        "desc": resource.description,
        "host": host_of(resource.url),
        "tags": tags_for(resource.description),
    }


def picks_for(category: Category, guide: dict) -> list[dict]:
    by_name = {}
    for resource in category.resources:
        by_name.setdefault(resource.name, resource)
    picks = []
    for pick in guide["picks"]:
        found = by_name.get(pick["name"])
        if found is None:
            raise SiteDataError(f"{category.name} 的推薦 {pick['name']} 不在資源清單裡")
        picks.append({**resource_data(found), "why": pick["why"]})
    return picks


def build_site_data(categories: list[Category], guides: dict) -> dict:
    texts = guides["categories"]
    slugs = [c.slug for c in categories]
    for slug in texts:
        if slug not in slugs:
            raise SiteDataError(f"中文教學裡的 {slug} 在資源清單裡找不到")
    themes = {t["id"] for t in guides["themes"]}
    out = []
    for category in categories:
        guide = texts.get(category.slug)
        if guide is None:
            raise SiteDataError(f"{category.name} 這個分類還沒有中文教學")
        if guide["theme"] not in themes:
            raise SiteDataError(f"{category.name} 的主題 {guide['theme']} 不存在")
        out.append({
            "slug": category.slug,
            "name": category.name,
            "intro": category.intro,
            **{key: guide[key] for key in ("zh", "theme", "what", "when", "steps", "caution")},
            "picks": picks_for(category, guide),
            "resources": [resource_data(r) for r in category.resources],
        })
    for path in guides["paths"]:
        for slug in path["steps"]:
            if slug not in slugs:
                raise SiteDataError(f"學習路線「{path['zh']}」裡的 {slug} 在資源清單裡找不到")
    return {
        "themes": guides["themes"],
        "paths": guides["paths"],
        "categories": out,
        "total": sum(len(c["resources"]) for c in out),
    }
