"""papers/<id>/README.md front matter -> library/public/data/papers.json

README 가 원본(source of truth)이고 papers.json 은 매번 전체를 다시 생성한다.
오류가 하나라도 있으면 papers.json 은 건드리지 않고 종료 코드 1 을 반환한다.

    python build_database.py [--dry-run] [--papers-dir papers] [--output papers.json] [--schema schema.json]
"""
from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path

from parse_frontmatter import ParseError, parse_readme
from scan_paper import PAPERS_DIR, scan_papers
from validate_papers import DEFAULT_DATA, DEFAULT_SCHEMA, load_json, validate_records


def build(papers_dir: Path) -> tuple[list[dict], list[str], list[str]]:
    """(레코드, 오류, 알림) 반환."""
    records, errors, notes = [], [], []
    for entry in scan_papers(papers_dir):
        if entry.readme is None:
            errors.append(f"{entry.id}: README.md 없음")
            continue
        try:
            record, ignored = parse_readme(entry.readme)
        except ParseError as exc:
            errors += [f"{entry.id}: {p}" for p in exc.problems]
            continue
        except (OSError, UnicodeDecodeError) as exc:
            errors.append(f"{entry.id}: README.md 읽기 실패 ({exc})")
            continue
        if record["id"] != entry.id:
            errors.append(f"{entry.id}: front matter id({record['id']})가 폴더 이름과 다름")
            continue
        if ignored:
            notes.append(f"{entry.id}: 스키마에 없어 제외된 키 -> {', '.join(ignored)}")
        records.append(record)
    records.sort(key=lambda r: r["id"])
    return records, errors, notes


def main(argv: list[str] | None = None) -> int:
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawTextHelpFormatter)
    ap.add_argument("--papers-dir", type=Path, default=PAPERS_DIR)
    ap.add_argument("--output", type=Path, default=DEFAULT_DATA)
    ap.add_argument("--schema", type=Path, default=DEFAULT_SCHEMA)
    ap.add_argument("--dry-run", action="store_true", help="검증만 하고 파일을 쓰지 않음")
    args = ap.parse_args(argv)

    records, errors, notes = build(args.papers_dir)
    errors += validate_records(records, load_json(args.schema)) if not errors else []

    for n in notes:
        print(f"[알림] {n}")
    if errors:
        print(f"빌드 실패 ({len(errors)}건), {args.output.name} 은 변경하지 않음")
        for e in errors:
            print(f"  - {e}")
        return 1

    if args.dry_run:
        print(f"dry-run 통과: {len(records)}편")
        return 0
    args.output.parent.mkdir(parents=True, exist_ok=True)
    with open(args.output, "w", encoding="utf-8", newline="\n") as f:
        json.dump(records, f, ensure_ascii=False, indent=2)
        f.write("\n")
    print(f"{len(records)}편 -> {args.output}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
