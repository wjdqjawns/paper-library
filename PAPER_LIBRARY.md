# Paper Library

읽은 논문을 한곳에 모아 **검색·필터·정렬·분석**하고, 직접 정리한 노트까지 바로 열어 볼 수 있는 개인용 논문 라이브러리입니다.
논문마다 `README.md` 하나만 쓰면 되고, 웹사이트는 그 파일들에서 자동으로 만들어집니다.

## 만든 사람

| 항목 | 내용 |
| --- | --- |
| 만든 사람 | Beomjun |
| 성격 | 개인 학습·연구용 프로젝트 |
| 구성 | `papers/`(논문 노트) + `library/`(웹사이트와 변환 스크립트) |

## 동작 방식

```text
papers/<id>/README.md        논문마다 직접 쓰는 원본 (front matter + 노트)
        │  python build_database.py
        ▼
library/public/data/papers.json   검증을 통과한 전체 목록 (매번 새로 생성)
        │  npm run dev / npm run build
        ▼
웹사이트  Dashboard · Papers(List / Kanban) · Archive
```

- 원본은 항상 `papers/<id>/README.md` 입니다. `papers.json` 은 직접 고치지 않습니다.
- 오류가 하나라도 있으면 `papers.json` 은 바뀌지 않고 어떤 논문의 어떤 항목이 문제인지 알려 줍니다.
- 노트 본문은 빌드 때 웹사이트에 포함되어, 논문 패널의 **Detail →** 에서 열립니다.

## 폴더 구조

```text
paper_study/
├─ PAPER_LIBRARY.md        이 문서 (사이드바의 ⓘ 에서 열림)
├─ papers/
│  └─ <id>/                id = BibTeX 키 (예: xiao2025anycar)
│     ├─ README.md         front matter + 내 노트
│     ├─ figures/  bibliography/  sections/
└─ library/
   ├─ scripts/             build_database.py · validate_papers.py · scan_paper.py
   ├─ public/data/         papers.json
   ├─ public/schema/       paper.schema.json
   └─ src/                 React + Vite + TypeScript 웹사이트
```

## 논문 추가하기

1. `papers/<id>/` 폴더를 만듭니다. 폴더 이름이 곧 `id` 입니다.
2. `README.md` 맨 위에 front matter(`---` 로 감싼 부분)를 채웁니다.
3. 그 아래에 노트를 자유롭게 씁니다 (마크다운, 표, 수식 `$...$` 지원).
4. 변환 스크립트를 실행해 `papers.json` 을 갱신합니다.

### front matter 항목

| 구분 | 키 | 설명 |
| --- | --- | --- |
| 기본 | `id`, `title`, `pub_type` | `pub_type`: conference · journal · preprint · workshop · korean · technical_report · thesis · presentation |
| 메타데이터 | `authors`, `publisher`, `venue`, `date`, `keyword`, `abstract`, `doi`, `url`, `website`, `bibtex` | `date` 는 출판일 (`2025.09.02.` 형식) |
| 읽기 기록 | `created`, `updated`, `status`, `priority`, `importance`, `summary` | `status`: unread · reading · completed |
| 분류 | `research_field`, `methods`, `applications` | 계층은 `control/adaptive-control` 처럼 `/` 로 구분 |

> 분류 값을 `control/mpc` 처럼 쓰면 상위(`control`)만 골라도 그 아래 전체가 걸립니다.

## 변환과 검증

저장소 루트에서 실행합니다 (Python 가상환경 `.venv` 사용).

```bash
pip install -r library/scripts/requirements.txt

python library/scripts/build_database.py --dry-run   # 검증만, 파일은 쓰지 않음
python library/scripts/build_database.py             # papers.json 생성
python library/scripts/validate_papers.py            # 생성된 papers.json 재검증
```

## 웹사이트 실행

```bash
cd library
npm install        # 처음 한 번 (패키지가 바뀌었을 때도)
npm run dev        # 개발 서버
npm run build      # 타입 검사 + 배포용 빌드 (library/dist)
```

## 화면 안내

| 메뉴 | 하는 일 |
| --- | --- |
| **Dashboard** | 전체 편수, 읽기 상태별 개수, 출판 추이(Created/Updated/Published 기준, 연·월·주), 연구 분야·학회·저자 순위 |
| **Papers → List View** | 저자·연구 분야·Method·Application·학회·유형을 여러 개 눌러 좁혀 보기. 위쪽 분석도 필터된 논문만으로 다시 계산됩니다 |
| **Papers → Kanban View** | 읽기 상태(Unread / Reading / Completed)별 열로 보기, 유형·학회·분야·기간 필터와 정렬 |
| **Archive** | 전체 논문 표. 정렬, 페이지 크기, BibTeX 복사 |
| **논문 패널** | 논문을 누르면 오른쪽에 메타데이터, 하단 **Detail →** 로 내가 쓴 노트 전체 보기 |

- 필터는 **같은 항목 안에서는 OR, 서로 다른 항목끼리는 AND** 입니다.
- 카드·패널의 URL 은 논문 원문으로 바로 연결됩니다.
- 필터·정렬·카드 영역은 접어 둘 수 있고, 접힘 상태는 브라우저에 저장됩니다.

## 알아 둘 점

- 노트 안의 상대 경로 이미지(`figures/...`)는 웹사이트에서 표시되지 않습니다.
- 노트를 고치면 개발 서버를 다시 불러오거나 다시 빌드해야 반영됩니다.
- Citation Graph, Research Field Graph 는 아직 준비 중입니다.
