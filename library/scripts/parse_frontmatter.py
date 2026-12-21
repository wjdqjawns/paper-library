"""papers/<id>/README.md 의 YAML front matter 를 paper.schema.json 레코드로 변환.

README front matter 키 -> 스키마 필드
    keyword / keywords          -> metadata.keywords
    research_field(s)           -> classification.research_fields
    date, created, updated      -> "YYYY.MM.DD." 등을 "YYYY-MM-DD" 로 정규화
    그 외 스키마에 없는 키(예: dataset)는 출력에서 제외하고 무시 목록으로 반환
"""
from __future__ import annotations

import re
import sys
from datetime import date, datetime
from pathlib import Path
from typing import Any

import yaml

FRONTMATTER_RE = re.compile(r"\A---[ \t]*\n(.*?)\n---[ \t]*(?:\n|\Z)", re.DOTALL)
DATE_RE = re.compile(r"\s*(\d{4})[.\-/](\d{1,2})[.\-/](\d{1,2})\.?\s*")
BIBKEY_RE = re.compile(r"@\w+\s*\{\s*([^,\s]+)\s*,")

# front matter 에서 읽는 키 (별칭 포함). 여기에 없는 키는 "무시된 키" 로 보고한다.
KNOWN_KEYS = {
    "id", "title", "pub_type",
    "authors", "publisher", "venue", "date", "keyword", "keywords",
    "abstract", "doi", "url", "website", "bibtex",
    "created", "updated", "status", "priority", "importance", "summary",
    "research_field", "research_fields", "methods", "applications",
}


class ParseError(ValueError):
    """front matter 가 없거나 값이 잘못된 경우. problems 에 문제 목록을 담는다."""

    def __init__(self, problems: list[str] | str):
        self.problems = [problems] if isinstance(problems, str) else list(problems)
        super().__init__("; ".join(self.problems))


def read_frontmatter(path: Path) -> dict[str, Any]:
    # utf-8-sig: Windows 에디터가 붙이는 BOM 제거, CRLF -> LF 정규화
    text = Path(path).read_text(encoding="utf-8-sig")
    text = text.replace("\r\n", "\n").replace("\r", "\n")
    match = FRONTMATTER_RE.match(text)
    if not match:
        raise ParseError("front matter(--- ... ---)를 찾을 수 없음")
    try:
        data = yaml.safe_load(match.group(1))
    except yaml.YAMLError as exc:
        raise ParseError(f"YAML 파싱 실패: {exc}") from exc
    if not isinstance(data, dict):
        raise ParseError("front matter 가 key: value 구조가 아님")
    return data


# ---------------------------------------------------------------- 값 정규화

def _text(value: Any) -> str:
    return "" if value is None else str(value).strip()


def _text_list(value: Any, field: str, problems: list[str]) -> list[str]:
    if value is None:
        return []
    if isinstance(value, str):
        value = [value]
    if not isinstance(value, list):
        problems.append(f"{field}: 리스트여야 함")
        return []
    out = []
    for item in value:
        if isinstance(item, (dict, list)):
            problems.append(f"{field}: 리스트 항목은 문자열이어야 함")
            return []
        s = _text(item)
        if s:
            out.append(s)
    return out


def _iso_date(value: Any, field: str, problems: list[str]) -> str:
    if isinstance(value, datetime):
        return value.date().isoformat()
    if isinstance(value, date):
        return value.isoformat()
    if isinstance(value, str):
        m = DATE_RE.fullmatch(value)
        if m:
            try:
                return date(*map(int, m.groups())).isoformat()
            except ValueError:
                pass
    problems.append(f"{field}: 날짜 형식 오류 ({value!r}), 'YYYY.MM.DD.' 또는 'YYYY-MM-DD' 필요")
    return ""


def _int_or_none(value: Any, field: str, problems: list[str]) -> int | None:
    if value is None or value == "":
        return None
    if isinstance(value, bool):
        problems.append(f"{field}: 정수 또는 비움이어야 함")
        return None
    if isinstance(value, int):
        return value
    if isinstance(value, str) and re.fullmatch(r"\s*\d+\s*", value):
        return int(value)
    problems.append(f"{field}: 정수 또는 비움이어야 함 ({value!r})")
    return None


def _first(data: dict[str, Any], *keys: str) -> Any:
    for key in keys:
        if key in data:
            return data[key]
    return None


# ---------------------------------------------------------------- 변환

def build_record(data: dict[str, Any]) -> dict[str, Any]:
    problems: list[str] = []

    for key in ("id", "title", "pub_type", "date", "created", "updated", "status"):
        if data.get(key) in (None, ""):
            problems.append(f"{key}: 필수 값이 비어 있음")

    paper_id = _text(data.get("id"))
    # 스키마: 제목의 공백은 밑줄(_)로 대체
    title = re.sub(r"\s+", "_", _text(data.get("title")))

    bibtex = _text(data.get("bibtex"))
    key_match = BIBKEY_RE.search(bibtex)
    if bibtex and paper_id and (not key_match or key_match.group(1) != paper_id):
        found = key_match.group(1) if key_match else "(없음)"
        problems.append(f"bibtex: 인용 키({found})가 id({paper_id})와 다름")

    record = {
        "id": paper_id,
        "title": title,
        "pub_type": _text(data.get("pub_type")),
        "metadata": {
            "authors": _text_list(data.get("authors"), "authors", problems),
            "publisher": _text(data.get("publisher")),
            "venue": _text(data.get("venue")),
            "date": _iso_date(data.get("date"), "date", problems),
            "keywords": _text_list(_first(data, "keywords", "keyword"), "keywords", problems),
            "abstract": _text(data.get("abstract")),
            "doi": _text(data.get("doi")),
            "url": _text(data.get("url")),
            "website": _text(data.get("website")),
            "bibtex": bibtex,
        },
        "reading": {
            "created": _iso_date(data.get("created"), "created", problems),
            "updated": _iso_date(data.get("updated"), "updated", problems),
            "status": _text(data.get("status")),
            "priority": _int_or_none(data.get("priority"), "priority", problems),
            "importance": _int_or_none(data.get("importance"), "importance", problems),
            "summary": _text(data.get("summary")),
        },
        "classification": {
            "research_fields": _text_list(
                _first(data, "research_fields", "research_field"), "research_fields", problems),
            "methods": _text_list(data.get("methods"), "methods", problems),
            "applications": _text_list(data.get("applications"), "applications", problems),
        },
    }
    if problems:
        raise ParseError(problems)
    return record


def parse_readme(path: Path) -> tuple[dict[str, Any], list[str]]:
    """README.md -> (레코드, 무시된 front matter 키 목록)."""
    data = read_frontmatter(path)
    ignored = sorted(set(data) - KNOWN_KEYS)
    return build_record(data), ignored


if __name__ == "__main__":
    import json

    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8")
    if len(sys.argv) != 2:
        sys.exit("usage: python parse_frontmatter.py <README.md>")
    try:
        rec, ign = parse_readme(Path(sys.argv[1]))
    except ParseError as exc:
        sys.exit("\n".join(f"  - {p}" for p in exc.problems))
    print(json.dumps(rec, ensure_ascii=False, indent=2))
    if ign:
        print(f"무시된 키: {', '.join(ign)}", file=sys.stderr)
