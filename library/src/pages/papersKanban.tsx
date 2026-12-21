import { ChevronDown, ExternalLink } from 'lucide-react'
import { useCallback, useMemo, useState } from 'react'
import { KanbanFilters } from '../components/list/kanbanFilters'
import { PaperPanel } from '../components/list/paperPanel'
import { useCollapsed } from '../hook/useCollapsed'
import type { LoadState } from '../hook/usePapers'
import { STATUS_LABEL, TYPE_LABEL } from '../services/archiveView'
import { TYPE_ORDER } from '../services/dashboardStats'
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
  type ListFilters,
  type ListSort,
} from '../services/listView'
import { displayTitle, paperLink } from '../services/papers'
import type { Paper, ReadingStatus } from '../types/paper'

const NO_PAPERS: Paper[] = []
const COLUMNS: ReadingStatus[] = ['unread', 'reading', 'completed']

interface KanbanColumnProps {
  status: ReadingStatus
  items: Paper[]
  openId: string | null
  emptyText: string
  onOpen: (id: string) => void
}

function KanbanColumn({ status, items, openId, emptyText, onOpen }: KanbanColumnProps) {
  const [collapsed, toggle] = useCollapsed(`kanban-${status}`)
  const bodyId = `kanban-body-${status}`

  return (
    <section
      className={`kanban__col${collapsed ? ' kanban__col--collapsed' : ''}`}
      aria-label={STATUS_LABEL[status]}
    >
      <button
        type="button"
        className="kanban__colhead"
        aria-expanded={!collapsed}
        aria-controls={bodyId}
        title={collapsed ? '펼치기' : '접기'}
        onClick={toggle}
      >
        <ChevronDown
          size={16}
          aria-hidden="true"
          className={`card__chevron${collapsed ? ' card__chevron--closed' : ''}`}
        />
        <span className={`badge badge--${status}`}>{STATUS_LABEL[status]}</span>
        <span className="card__count">{items.length}</span>
      </button>

      <ul className="kanban__list" id={bodyId} hidden={collapsed}>
        {items.length === 0 && <li className="kanban__empty">{emptyText}</li>}
        {items.map((paper) => {
          const link = paperLink(paper)
          return (
            <li key={paper.id}>
              <article
                className={`kcard${paper.id === openId ? ' kcard--selected' : ''}`}
                onClick={() => onOpen(paper.id)}
              >
                <div className="kcard__top">
                  <span className="tag tag--strong">{TYPE_LABEL[paper.pub_type]}</span>
                  <span className="tag tag--date">{paper.metadata.date || 'No date'}</span>
                </div>
                <h3 className="kcard__title">
                  <button type="button" onClick={() => onOpen(paper.id)}>
                    {displayTitle(paper)}
                  </button>
                </h3>
                <p className="kcard__meta">
                  {paper.metadata.authors[0]
                    ? `${paper.metadata.authors[0]}${paper.metadata.authors.length > 1 ? ' et al.' : ''}`
                    : '-'}
                  {paper.metadata.venue && ` · ${paper.metadata.venue}`}
                </p>
                <p className="kcard__dates">
                  <span title="Created (등록한 날)">Created {paper.reading.created || '—'}</span>
                  <span title="Updated (마지막으로 고친 날)">Updated {paper.reading.updated || '—'}</span>
                </p>
                {link && (
                  <a
                    className="kcard__link"
                    href={link}
                    target="_blank"
                    rel="noopener noreferrer"
                    title="Open Paper"
                    aria-label="Open Paper"
                    onClick={(event) => event.stopPropagation()}
                  >
                    <ExternalLink size={13} aria-hidden="true" />
                  </a>
                )}
              </article>
            </li>
          )
        })}
      </ul>
    </section>
  )
}

interface PapersKanbanPageProps {
  state: LoadState
}

/** 읽기 상태별로 논문을 나열만 하는 단순한 칸반. 카드를 누르면 List View 와 같은 오른쪽 패널이 열린다. */
export function PapersKanbanPage({ state }: PapersKanbanPageProps) {
  const papers = state.status === 'ready' ? state.papers : NO_PAPERS
  const [openId, setOpenId] = useState<string | null>(null)
  const [filters, setFilters] = useState<ListFilters>(EMPTY_LIST_FILTERS)
  const [sort, setSort] = useState<ListSort>('updated-desc')

  const book = useMemo(() => buildLabelBook(papers), [papers])
  // 각 열 안의 순서는 정렬 선택을 따른다 (기본: 최근에 고친 순).
  const visible = useMemo(() => applyFilters(papers, filters), [papers, filters])
  const years = useMemo(() => yearsOf(papers, filters.dateBasis), [papers, filters.dateBasis])

  // 각 항목의 선택지 개수는 그 항목 자신의 필터만 뺀 결과로 센다 (여러 개를 함께 고를 수 있게).
  const options = useMemo(() => {
    const without = (facet: FacetKey) => applyFilters(papers, filters, facet)
    const counts = new Map(
      flatOptions(without('type'), 'type', filters.type, book).map((o) => [o.key, o.count]),
    )
    const order: readonly string[] = TYPE_ORDER
    const labels: Record<string, string> = TYPE_LABEL
    const typeKeys = [...book.type.keys()].sort((a, b) => order.indexOf(a) - order.indexOf(b))
    return {
      type: typeKeys.map((key) => ({
        key,
        label: labels[key] ?? key,
        count: counts.get(key) ?? 0,
      })),
      venue: flatOptions(without('venue'), 'venue', filters.venue, book),
      // 칸반에서는 상위 분야(control, estimation …)만 고른다. 상위를 고르면 그 아래 전체가 걸린다.
      field: groupedOptions(without('field'), 'field', filters.field, book).map(({ key, label, count }) => ({
        key,
        label,
        count,
      })),
    }
  }, [papers, filters, book])

  const columns = useMemo(() => {
    const sorted = sortList(visible, sort)
    return COLUMNS.map((status) => ({
      status,
      papers: sorted.filter((paper) => paper.reading.status === status),
    }))
  }, [visible, sort])

  const openPaper = papers.find((paper) => paper.id === openId) ?? null
  const closePanel = useCallback(() => setOpenId(null), [])

  return (
    <div className="kanban">
      <div className="page__header kanban__head">
        <h1 className="page__title">Papers</h1>
        <p className="page__meta">Kanban View</p>
        {state.status === 'ready' && (
          <p className="page__description">
            {hasAnyFilter(filters) ? `${papers.length}편 중 ${visible.length}편` : `전체 ${papers.length}편`}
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
        <KanbanFilters
          filters={filters}
          typeOptions={options.type}
          venueOptions={options.venue}
          fieldOptions={options.field}
          years={years}
          sort={sort}
          onSortChange={setSort}
          onQueryChange={(query) => setFilters({ ...filters, query })}
          onToggle={(facet, key) => setFilters(toggleValue(filters, facet, key))}
          onDateChange={(patch) => setFilters({ ...filters, ...patch })}
          onReset={() => setFilters(EMPTY_LIST_FILTERS)}
        />
      )}

      {state.status === 'ready' && (
        <div className="kanban__board">
          {columns.map(({ status, papers: items }) => (
            <KanbanColumn
              key={status}
              status={status}
              items={items}
              openId={openId}
              emptyText={hasAnyFilter(filters) ? '조건에 맞는 논문이 없습니다.' : '논문이 없습니다.'}
              onOpen={setOpenId}
            />
          ))}
        </div>
      )}

      {openPaper && (
        <PaperPanel paper={openPaper} book={book} filters={EMPTY_LIST_FILTERS} onClose={closePanel} />
      )}
    </div>
  )
}
