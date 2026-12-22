"""建置網站資料：python -m app.build readme.md content/guides.json site（由 AI 維護）。"""
from __future__ import annotations

import json
import sys
from pathlib import Path

from app.resources import parse_readme
from app.site_data import build_site_data

PREFIX = "window.SITE_DATA = "


def build(readme: Path, guides: Path, out_dir: Path) -> Path:
    categories = parse_readme(readme.read_bytes().decode())
    data = build_site_data(categories, json.loads(guides.read_bytes()))
    out_dir.mkdir(parents=True, exist_ok=True)
    target = out_dir / "data.js"
    target.write_bytes((PREFIX + json.dumps(data) + ";\n").encode())
    return target


def main(argv: list[str]) -> int:
    readme, guides, out_dir = argv
    build(Path(readme), Path(guides), Path(out_dir))
    return 0


if __name__ == "__main__":  # pragma: no cover
    sys.exit(main(sys.argv[1:]))
