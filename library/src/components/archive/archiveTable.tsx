import { useEffect, useRef, useState } from 'react'
import { ArrowDown, ArrowUp, ChevronsUpDown, FileText, Inbox } from 'lucide-react'
import { CopyBibtexButton } from '../common/copyBibtexButton'
import { displayTitle } from '../../services/papers'
import {
  STATUS_LABEL,
  TYPE_LABEL,
  firstAuthor,
  paperYear,
  type SortKey,
  type SortState,
} from '../../services/archiveView'
import type { Paper } from '../../types/paper'

const COLUMNS: { label: string; className: string; sortKey?: SortKey }[] = [
  { label: '#', className: 'col-index' },
  { label: 'Title', className: 'col-title', sortKey: 'title' },
  { label: 'Author', className: 'col-author' },
  { label: 'Venue', className: 'col-venue', sortKey: 'venue' },
  { label: 'Published', className: 'col-year', sortKey: 'year' },
  { label: 'Created', className: 'col-date', sortKey: 'created' },
  { label: 'Updated', className: 'col-date', sortKey: 'updated' },
  { label: 'Type', className: 'col-type', sortKey: 'type' },
  { label: 'Status', className: 'col-status', sortKey: 'status' },
  { label: 'BibTeX', className: 'col-bib' },
]

function SortIcon({ direction }: { direction?: SortState['direction'] }) {
  const props = { size: 13, className: 'th-sort__icon', 'aria-hidden': true } as const
  if (direction === 'asc') return <ArrowUp {...props} />
  if (direction === 'desc') return <ArrowDown {...props} />
  return <ChevronsUpDown {...props} />
}

interface ArchiveTableProps {
  papers: Paper[]
  /** 이 페이지 첫 행의 전체 목록 기준 위치(0부터). # 열 번호가 페이지를 넘어 이어지게 한다. */
  startIndex?: number
  sort: SortState | null
  onSortChange: (key: SortKey) => void
  /** 제목을 누르면 호출된다 (정보 창 열기) */
  onOpen: (paper: Paper) => void
  emptyTitle: string
  emptyDescription?: string
}

export function ArchiveTable({
  papers,
  startIndex = 0,
  sort,
  onSortChange,
  onOpen,
  emptyTitle,
  emptyDescription,
}: ArchiveTableProps) {
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const wrapRef = useRef<HTMLDivElement>(null)

  // 페이지, 정렬, 필터로 목록이 바뀌면 세로 스크롤만 맨 위로 되돌린다 (가로 위치는 유지).
  useEffect(() => {
    wrapRef.current?.scrollTo({ top: 0 })
  }, [papers])

  if (papers.length === 0) {
    return (
      <div className="empty">
        <Inbox size={28} aria-hidden="true" />
        <p className="empty__title">{emptyTitle}</p>
        {emptyDescription && <p className="empty__description">{emptyDescription}</p>}
      </div>
    )
  }

  return (
    <div className="table-wrap" ref={wrapRef}>
      <table className="table">
        <thead>
          <tr>
            {COLUMNS.map(({ label, className, sortKey }) => {
              const direction = sortKey && sort?.key === sortKey ? sort.direction : undefined
              return (
                <th
                  key={label}
                  className={className}
                  aria-sort={
                    sortKey
                      ? direction === 'asc'
                        ? 'ascending'
                        : direction === 'desc'
                          ? 'descending'
                          : 'none'
                      : undefined
                  }
                >
                  {sortKey ? (
                    <button
                      type="button"
                      className={`th-sort${direction ? ' th-sort--active' : ''}`}
                      onClick={() => onSortChange(sortKey)}
                    >
                      {label}
                      <SortIcon direction={direction} />
                    </button>
                  ) : (
                    label
                  )}
                </th>
              )
            })}
          </tr>
        </thead>
        <tbody>
          {papers.map((paper, index) => {
            const title = displayTitle(paper)
            return (
              <tr
                key={paper.id}
                className={paper.id === selectedId ? 'is-selected' : undefined}
                onClick={() => setSelectedId(paper.id === selectedId ? null : paper.id)}
              >
                <td className="col-index cell-muted">{startIndex + index + 1}</td>
                <td className="col-title">
                  <span className="cell-name">
                    <FileText className="cell-name__icon" size={16} aria-hidden="true" />
                    <button
                      type="button"
                      className="cell-title cell-title--link"
                      title={title}
                      onClick={(event) => {
                        event.stopPropagation()
                        onOpen(paper)
                      }}
                    >
                      {title}
                    </button>
                  </span>
                </td>
                <td className="col-author" title={paper.metadata.authors.join(', ')}>
                  {firstAuthor(paper)}
                </td>
                <td className="col-venue">{paper.metadata.venue || '-'}</td>
                <td className="col-year cell-muted">{paperYear(paper) || '-'}</td>
                <td className="col-date cell-muted">{paper.reading.created || '-'}</td>
                <td className="col-date cell-muted">{paper.reading.updated || '-'}</td>
                <td className="col-type">{TYPE_LABEL[paper.pub_type]}</td>
                <td className="col-status">
                  <span className={`badge badge--${paper.reading.status}`}>
                    {STATUS_LABEL[paper.reading.status]}
                  </span>
                </td>
                <td className="col-bib">
                  <CopyBibtexButton bibtex={paper.metadata.bibtex} />
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
