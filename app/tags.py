"""從英文說明找出資源的標籤（規則程式，由 AI 維護）。"""
from __future__ import annotations

import re

RULES = (
    ("免費", re.compile(r"\bfree\b|\bfreebies?\b|free-to-use|free of charge", re.I)),
    ("開源", re.compile(r"open[\s-]?source", re.I)),
    ("可商用", re.compile(r"commercial", re.I)),
    ("產生器", re.compile(r"\bgenerat(e|es|or|ors)\b", re.I)),
    ("AI", re.compile(r"\bai\b|ai-powered", re.I)),
)
NOT_COMMERCIAL = re.compile(r"non-?commercial|not for commercial|personal use only", re.I)


def tags_for(description: str) -> list[str]:
    found = [tag for tag, pattern in RULES if pattern.search(description)]
    if "可商用" in found and NOT_COMMERCIAL.search(description):
        found.remove("可商用")
    return found
