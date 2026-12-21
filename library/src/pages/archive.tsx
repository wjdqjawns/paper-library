import { useMemo, useState } from 'react'
import { ArchivePagination, PAGE_SIZE_OPTIONS } from '../components/archive/archivePagination'
import { ArchiveTable } from '../components/archive/archiveTable'
import { ArchiveToolBar } from '../components/archive/archiveToolBar'
import { PaperDialog } from '../components/list/paperDialog'
import {
  EMPTY_FILTERS,
  filterPapers,
  getFilterOptions,
  nextSort,
  sortPapers,
  type ArchiveFilters,
  type SortKey,
  type SortState,
} from '../services/archiveView'
import type { LoadState } from '../hook/usePapers'
import type { Paper } from '../types/paper'

const NO_PAPERS: Paper[] = []

// 페이지당 개수는 표시 설정이므로 저장해 두고 다음 방문에도 유지한다.
const PAGE_SIZE_KEY = 'paper-library-archive-page-size'
const DEFAULT_PAGE_SIZE = 50

function readPageSize(): number {
  try {
    const stored = Number(localStorage.getItem(PAGE_SIZE_KEY))
    if ((PAGE_SIZE_OPTIONS as readonly number[]).includes(stored)) return stored
  } catch {
    // localStorage 접근이 막힌 환경에서는 기본값을 사용한다.
  }
  return DEFAULT_PAGE_SIZE
}

interface ArchivePageProps {
  state: LoadState
}

export function ArchivePage({ state }: ArchivePageProps) {
  const [filters, setFilters] = useState<ArchiveFilters>(EMPTY_FILTERS)
  const [sort, setSort] = useState<SortState | null>(null)
  const [openId, setOpenId] = useState<string | null>(null)
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(readPageSize)

  const papers = state.status === 'ready' ? state.papers : NO_PAPERS
  const openPaper = openId ? papers.find((paper) => paper.id === openId) : undefined
  const options = useMemo(() => getFilterOptions(papers), [papers])
  const visible = useMemo(
    () => sortPapers(filterPapers(papers, filters), sort),
    [papers, filters, sort],
  )

  // 필터/정렬/개수가 바뀌면 1페이지로, 항목이 줄어 현재 페이지가 없어지면 마지막 페이지로 맞춘다.
  const pageCount = Math.max(1, Math.ceil(visible.length / pageSize))
  const currentPage = Math.min(page, pageCount)
  const startIndex = (currentPage - 1) * pageSize
  const pageItems = useMemo(
    () => visible.slice(startIndex, startIndex + pageSize),
    [visible, startIndex, pageSize],
  )

  const handleFiltersChange = (next: ArchiveFilters) => {
    setFilters(next)
    setPage(1)
  }
  const handleSortChange = (key: SortKey) => {
    setSort((current) => nextSort(current, key))
    setPage(1)
  }
  const handlePageSizeChange = (next: number) => {
    setPageSize(next)
    setPage(1)
    try {
      localStorage.setItem(PAGE_SIZE_KEY, String(next))
    } catch {
      // 저장 실패는 무시한다 (현재 세션에서는 계속 적용됨).
    }
  }

  return (
    <div className="page">
      <div className="page__header">
        <h1 className="page__title">Archive</h1>
        {state.status === 'ready' && <p className="page__meta">전체 논문 {papers.length}편</p>}
        <p className="page__description">읽은 논문과 읽을 논문을 한곳에서 조회합니다.</p>
      </div>

      <ArchiveToolBar
        filters={filters}
        options={options}
        onFiltersChange={handleFiltersChange}
        resultCount={visible.length}
        totalCount={papers.length}
      />

      {state.status === 'loading' && <div className="status-message">불러오는 중…</div>}
      {state.status === 'error' && (
        <div className="status-message status-message--error" role="alert">
          {state.message}
        </div>
      )}
      {state.status === 'ready' && (
        <ArchivePagination
          total={visible.length}
          page={currentPage}
          pageSize={pageSize}
          onPageChange={setPage}
          onPageSizeChange={handlePageSizeChange}
        />
      )}
      {state.status === 'ready' && (
        <ArchiveTable
          papers={pageItems}
          startIndex={startIndex}
          sort={sort}
          onSortChange={handleSortChange}
          onOpen={(paper) => setOpenId(paper.id)}
          emptyTitle={papers.length === 0 ? '등록된 논문이 없습니다' : '조건에 맞는 논문이 없습니다'}
          emptyDescription={
            papers.length === 0
              ? 'papers/ 에 논문을 추가하고 build_database.py 를 실행하세요.'
              : '검색어나 필터를 바꿔 보세요.'
          }
        />
      )}
      {openPaper && <PaperDialog paper={openPaper} papers={papers} onClose={() => setOpenId(null)} />}
    </div>
  )
}
