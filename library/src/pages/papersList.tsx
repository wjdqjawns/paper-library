import { useCallback, useMemo, useState } from 'react'
import { ChipFacetCard } from '../components/list/chipFacetCard'
import { FilterPanel } from '../components/list/filterPanel'
import { PaperCard } from '../components/list/paperCard'
import { PaperPanel } from '../components/list/paperPanel'
import { RankFacetCard } from '../components/list/rankFacetCard'
import { PublicationTrend } from '../components/dashboard/publicationTrend'
import { StatCards } from '../components/dashboard/statCards'
import type { LoadState } from '../hook/usePapers'
import { STATUS_LABEL, TYPE_LABEL } from '../services/archiveView'
import { TYPE_ORDER, computeStats } from '../services/dashboardStats'
import {
  EMPTY_LIST_FILTERS,
  applyFilters,
  buildLabelBook,
  flatOptions,
  groupedOptions,
  hasAnyFilter,
  sortList,
  toggleValue,
  yearsOf,
  type FacetKey,
  type FacetOption,
  type LabelBook,
  type ListFilters,
  type ListSort,
} from '../services/listView'
import type { Paper, ReadingStatus } from '../types/paper'

const NO_PAPERS: Paper[] = []
const PAGE = 20
const STATUS_ORDER: ReadingStatus[] = ['unread', 'reading', 'completed']

/** 유형/상태처럼 값이 정해져 있는 항목은 0편이어도 모두 보여주고, 정해진 순서로 나열한다. */
function fixedOptions(
  filtered: Paper[],
  facet: 'type' | 'status',
  selected: string[],
  book: LabelBook,
  order: readonly string[],
  labels: Record<string, string>,
): FacetOption[] {
  const counts = new Map(flatOptions(filtered, facet, selected, book).map((o) => [o.key, o.count]))
  const keys = [...book[facet].keys()].sort((a, b) => order.indexOf(a) - order.indexOf(b))
  return keys.map((key) => ({ key, label: labels[key] ?? key, count: counts.get(key) ?? 0 }))
}

interface PapersListPageProps {
  state: LoadState
}

export function PapersListPage({ state }: PapersListPageProps) {
  const papers = state.status === 'ready' ? state.papers : NO_PAPERS
  const [filters, setFilters] = useState<ListFilters>(EMPTY_LIST_FILTERS)
  const [sort, setSort] = useState<ListSort>('published-desc')
  const [shownCount, setShownCount] = useState(PAGE)
  const [openId, setOpenId] = useState<string | null>(null)

  const book = useMemo(() => buildLabelBook(papers), [papers])

  const visible = useMemo(() => sortList(applyFilters(papers, filters), sort), [papers, filters, sort])
  const years = useMemo(() => yearsOf(papers, filters.dateBasis), [papers, filters.dateBasis])
  const stats = useMemo(() => computeStats(visible), [visible])

  // 각 항목의 선택지 개수는 "그 항목 자신의 필터만 빼고" 센다.
  // 그래야 저자 A 를 골라도 저자 B 가 사라지지 않아 여러 명을 함께 고를 수 있다.
  const facets = useMemo(() => {
    const without = (facet: FacetKey) => applyFilters(papers, filters, facet)
    return {
      type: fixedOptions(without('type'), 'type', filters.type, book, TYPE_ORDER, TYPE_LABEL),
      status: fixedOptions(without('status'), 'status', filters.status, book, STATUS_ORDER, STATUS_LABEL),
      venue: flatOptions(without('venue'), 'venue', filters.venue, book),
      author: flatOptions(without('author'), 'author', filters.author, book),
      field: groupedOptions(without('field'), 'field', filters.field, book),
      method: groupedOptions(without('method'), 'method', filters.method, book),
      application: groupedOptions(without('application'), 'application', filters.application, book),
    }
  }, [papers, filters, book])

  const changeFilters = useCallback((next: ListFilters) => {
    setFilters(next)
    setShownCount(PAGE)
  }, [])
  const toggle = useCallback(
    (facet: FacetKey, key: string) => changeFilters(toggleValue(filters, facet, key)),
    [filters, changeFilters],
  )

  const openPaper = papers.find((paper) => paper.id === openId) ?? null
  const closePanel = useCallback(() => setOpenId(null), [])

  return (
    <div className="plist">
      <div className="page__header plist__head">
        <h1 className="page__title">Papers</h1>
        <p className="page__meta">List View</p>
        {state.status === 'ready' && (
          <p className="page__description">
            {visible.length === papers.length
              ? `전체 ${papers.length}편`
              : `${papers.length}편 중 ${visible.length}편`}
          </p>
        )}
      </div>

      {state.status === 'loading' && <div className="status-message">불러오는 중…</div>}
      {state.status === 'error' && (
        <div className="status-message status-message--error" role="alert">
          {state.message}
        </div>
      )}

      {state.status === 'ready' && (
        <div className="plist__body">
          <FilterPanel
            filters={filters}
            typeOptions={facets.type}
            statusOptions={facets.status}
            book={book}
            sort={sort}
            years={years}
            onDateChange={(patch) => changeFilters({ ...filters, ...patch })}
            onSortChange={setSort}
            onQueryChange={(query) => changeFilters({ ...filters, query })}
            onToggle={toggle}
            onReset={() => changeFilters(EMPTY_LIST_FILTERS)}
            hasFilter={hasAnyFilter(filters)}
          />

          <div className="plist__main">
            {/* 아래 분석은 모두 "필터가 적용된 논문"만으로 계산한다. */}
            <StatCards
              total={stats.total}
              byStatus={stats.byStatus}
              totalLabel="Visible Papers"
              totalCaption={`of ${papers.length} in library`}
            />
            <PublicationTrend papers={visible} />

            <div className="plist__pair">
              <RankFacetCard
                title="Venues"
                subtitle="Click to filter · select several"
                options={facets.venue}
                selected={filters.venue}
                onToggle={(key) => toggle('venue', key)}
                emptyText="학회/저널 정보가 없습니다."
              />
              <RankFacetCard
                title="Authors"
                subtitle="Click to filter · select several"
                options={facets.author}
                selected={filters.author}
                onToggle={(key) => toggle('author', key)}
                emptyText="저자 정보가 없습니다."
              />
            </div>

            <div className="plist__trio">
              <ChipFacetCard
                title="Research Topics"
                subtitle="Field name selects the whole group"
                groups={facets.field}
                selected={filters.field}
                onToggle={(key) => toggle('field', key)}
                emptyText="연구 분야가 없습니다."
              />
              <ChipFacetCard
                title="Methods"
                subtitle="Techniques used in the papers"
                groups={facets.method}
                selected={filters.method}
                onToggle={(key) => toggle('method', key)}
                emptyText="방법 정보가 없습니다."
              />
              <ChipFacetCard
                title="Applications"
                subtitle="Where the work is applied"
                groups={facets.application}
                selected={filters.application}
                onToggle={(key) => toggle('application', key)}
                emptyText="응용 분야 정보가 없습니다."
                flat
              />
            </div>

            <section aria-label="Papers">
              <div className="plist__listhead">
                <h2>Papers</h2>
                <span>
                  {Math.min(shownCount, visible.length)} / {visible.length} shown
                </span>
              </div>

              {visible.length === 0 ? (
                <div className="card card__empty plist__empty">조건에 맞는 논문이 없습니다. 필터를 풀어 보세요.</div>
              ) : (
                <div className="plist__cards">
                  {visible.slice(0, shownCount).map((paper) => (
                    <PaperCard
                      key={paper.id}
                      paper={paper}
                      book={book}
                      filters={filters}
                      selected={paper.id === openId}
                      onOpen={(p) => setOpenId(p.id)}
                      onToggle={toggle}
                    />
                  ))}
                </div>
              )}

              {visible.length > shownCount && (
                <button type="button" className="plist__more" onClick={() => setShownCount((n) => n + PAGE)}>
                  Show more ({visible.length - shownCount} left)
                </button>
              )}
            </section>
          </div>
        </div>
      )}

      {openPaper && (
        <PaperPanel
          paper={openPaper}
          book={book}
          filters={filters}
          onToggle={toggle}
          onClose={closePanel}
        />
      )}
    </div>
  )
}
