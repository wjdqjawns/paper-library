"""papers.json (또는 레코드 리스트)을 paper.schema.json 으로 검증한다.

    python validate_papers.py [papers.json] [--schema paper.schema.json] [--papers-dir papers]
"""
from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path
from typing import Any

from jsonschema import Draft202012Validator, FormatChecker

from scan_paper import PAPERS_DIR, ROOT

LIBRARY = ROOT / "library"
DEFAULT_DATA = LIBRARY / "public" / "data" / "papers.json"
DEFAULT_SCHEMA = LIBRARY / "public" / "schema" / "paper.schema.json"


def load_json(path: Path) -> Any:
    with open(path, encoding="utf-8-sig") as f:
        return json.load(f)


def validate_records(records: Any, schema: dict[str, Any]) -> list[str]:
    """스키마 위반 + id 중복을 문장 리스트로 반환 (비어 있으면 통과)."""
    validator = Draft202012Validator(schema, format_checker=FormatChecker())
    messages = []
    for err in sorted(validator.iter_errors(records), key=lambda e: list(map(str, e.absolute_path))):
        path = list(err.absolute_path)
        label = "/".join(map(str, path)) or "(root)"
        if path and isinstance(path[0], int) and isinstance(records, list) and path[0] < len(records):
            rec = records[path[0]]
            if isinstance(rec, dict) and rec.get("id"):
                label = f"{rec['id']}: " + "/".join(map(str, path[1:]) or ["(record)"])
        messages.append(f"{label}: {err.message}")

    if isinstance(records, list):
        seen: set[str] = set()
        for rec in records:
            rid = rec.get("id") if isinstance(rec, dict) else None
            if rid in seen:
                messages.append(f"{rid}: id 중복")
            elif rid:
                seen.add(rid)
    return messages


def main(argv: list[str] | None = None) -> int:
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawTextHelpFormatter)
    ap.add_argument("data", nargs="?", type=Path, default=DEFAULT_DATA)
    ap.add_argument("--schema", type=Path, default=DEFAULT_SCHEMA)
    ap.add_argument("--papers-dir", type=Path, default=PAPERS_DIR)
    args = ap.parse_args(argv)

    records = load_json(args.data)
    messages = validate_records(records, load_json(args.schema))

    # papers.json 의 id 와 papers/ 폴더가 일치하는지
    if isinstance(records, list) and args.papers_dir.is_dir():
        folders = {d.name for d in args.papers_dir.iterdir() if d.is_dir() and not d.name.startswith((".", "_"))}
        ids = {r.get("id") for r in records if isinstance(r, dict)}
        messages += [f"{i}: papers/ 에 폴더가 없음" for i in sorted(ids - folders - {None})]
        messages += [f"{f}: papers.json 에 등록되지 않음" for f in sorted(folders - ids)]

    if messages:
        print(f"검증 실패 ({len(messages)}건)")
        for m in messages:
            print(f"  - {m}")
        return 1
    print(f"검증 통과: {len(records)}편")
    return 0


if __name__ == "__main__":
    sys.exit(main())
