import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
} from 'lucide-react'

export const PAGE_SIZE_OPTIONS = [10, 25, 50, 100] as const

type PageItem = number | 'gap'

/** 1 … 4 5 6 … 20 형태의 페이지 번호 목록 */
function pageItems(current: number, count: number): PageItem[] {
  if (count <= 7) return Array.from({ length: count }, (_, index) => index + 1)
  const items: PageItem[] = [1]
  const start = Math.max(2, current - 1)
  const end = Math.min(count - 1, current + 1)
  if (start > 2) items.push('gap')
  for (let page = start; page <= end; page++) items.push(page)
  if (end < count - 1) items.push('gap')
  items.push(count)
  return items
}

interface ArchivePaginationProps {
  total: number
  page: number
  pageSize: number
  onPageChange: (page: number) => void
  onPageSizeChange: (pageSize: number) => void
}

export function ArchivePagination({
  total,
  page,
  pageSize,
  onPageChange,
  onPageSizeChange,
}: ArchivePaginationProps) {
  const pageCount = Math.max(1, Math.ceil(total / pageSize))
  const first = total === 0 ? 0 : (page - 1) * pageSize + 1
  const last = Math.min(page * pageSize, total)

  return (
    <div className="pagebar">
      <span className="pagebar__range">
        {total === 0 ? '0편' : `${total}편 중 ${first}–${last}`}
      </span>

      <div className="pagebar__controls">
        <div className="pagebar__size">
          <span>페이지당</span>
          <label className="select">
            <select
              className="select__input"
              aria-label="Rows per page"
              value={pageSize}
              onChange={(event) => onPageSizeChange(Number(event.target.value))}
            >
              {PAGE_SIZE_OPTIONS.map((size) => (
                <option key={size} value={size}>
                  {size}개씩
                </option>
              ))}
            </select>
            <ChevronDown className="select__icon" size={14} aria-hidden="true" />
          </label>
        </div>

        <nav className="pager" aria-label="Pagination">
          <button
            type="button"
            className="icon-button"
            aria-label="First page"
            title="First page"
            disabled={page <= 1}
            onClick={() => onPageChange(1)}
          >
            <ChevronsLeft size={16} aria-hidden="true" />
          </button>
          <button
            type="button"
            className="icon-button"
            aria-label="Previous page"
            title="Previous page"
            disabled={page <= 1}
            onClick={() => onPageChange(page - 1)}
          >
            <ChevronLeft size={16} aria-hidden="true" />
          </button>

          {pageItems(page, pageCount).map((item, index) =>
            item === 'gap' ? (
              <span key={`gap-${index}`} className="pager__gap" aria-hidden="true">
                …
              </span>
            ) : (
              <button
                key={item}
                type="button"
                className={`pager__page${item === page ? ' pager__page--active' : ''}`}
                aria-label={`Page ${item}`}
                aria-current={item === page ? 'page' : undefined}
                onClick={() => onPageChange(item)}
              >
                {item}
              </button>
            ),
          )}

          <button
            type="button"
            className="icon-button"
            aria-label="Next page"
            title="Next page"
            disabled={page >= pageCount}
            onClick={() => onPageChange(page + 1)}
          >
            <ChevronRight size={16} aria-hidden="true" />
          </button>
          <button
            type="button"
            className="icon-button"
            aria-label="Last page"
            title="Last page"
            disabled={page >= pageCount}
            onClick={() => onPageChange(pageCount)}
          >
            <ChevronsRight size={16} aria-hidden="true" />
          </button>
        </nav>
      </div>
    </div>
  )
}
