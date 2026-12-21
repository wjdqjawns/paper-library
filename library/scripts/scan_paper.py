"""papers/ 아래의 논문 폴더(papers/<id>/README.md)를 찾는다."""
from __future__ import annotations

import sys
from dataclasses import dataclass
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]  # <repo>/library/scripts -> <repo>
PAPERS_DIR = ROOT / "papers"


@dataclass(frozen=True)
class PaperEntry:
    id: str                 # 폴더 이름 (= BibTeX 키)
    dir: Path
    readme: Path | None     # README.md 가 없으면 None


def scan_papers(papers_dir: Path = PAPERS_DIR) -> list[PaperEntry]:
    if not papers_dir.is_dir():
        raise FileNotFoundError(f"papers 폴더가 없음: {papers_dir}")
    entries = []
    for d in sorted(papers_dir.iterdir(), key=lambda p: p.name):
        if not d.is_dir() or d.name.startswith((".", "_")):
            continue
        readme = d / "README.md"
        entries.append(PaperEntry(d.name, d, readme if readme.is_file() else None))
    return entries


if __name__ == "__main__":
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    target = Path(sys.argv[1]) if len(sys.argv) > 1 else PAPERS_DIR
    for e in scan_papers(target):
        print(f"{e.id}\t{'README.md' if e.readme else 'README.md 없음'}")
