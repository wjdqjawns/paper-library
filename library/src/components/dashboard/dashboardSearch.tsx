import { Search } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { EMPTY_FILTERS, STATUS_LABEL, filterPapers, paperYear } from '../../services/archiveView'
import { displayTitle } from '../../services/papers'
import { PaperDialog } from '../list/paperDialog'
import type { Paper } from '../../types/paper'

const MAX_RESULTS = 8
const IS_MAC = /mac|iphone|ipad/i.test(navigator.platform)

interface DashboardSearchProps {
  papers: Paper[]
  onOpenArchive: () => void
}

/** 제목, 저자, 학회, 키워드로 논문을 찾는다. 결과를 누르면 가운데에 논문 정보 창이 열린다. */
export function DashboardSearch({ papers, onOpenArchive }: DashboardSearchProps) {
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)
  const rootRef = useRef<HTMLDivElement>(null)
  const [open, setOpen] = useState(false)
  const [selected, setSelected] = useState<Paper | null>(null)

  const matches = useMemo(
    () => (query.trim() ? filterPapers(papers, { ...EMPTY_FILTERS, query }) : []),
    [papers, query],
  )
  const shown = matches.slice(0, MAX_RESULTS)

  // Ctrl/⌘ + K 로 검색창에 바로 이동한다.
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        inputRef.current?.focus()
        inputRef.current?.select()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  // 바깥을 누르면 결과 목록을 닫는다.
  useEffect(() => {
    const onPointer = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false)
    }
    document.addEventListener('pointerdown', onPointer)
    return () => document.removeEventListener('pointerdown', onPointer)
  }, [])

  // 결과를 고르면 가운데 정보 창을 띄운다. 원문으로 갈지는 그 창에서 고른다.
  const openPaper = (paper: Paper) => {
    setOpen(false)
    setSelected(paper)
  }

  const onKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      setActive((index) => Math.min(index + 1, shown.length - 1))
    } else if (event.key === 'ArrowUp') {
      event.preventDefault()
      setActive((index) => Math.max(index - 1, 0))
    } else if (event.key === 'Enter' && shown[active]) {
      openPaper(shown[active])
    } else if (event.key === 'Escape') {
      if (query) setQuery('')
      else inputRef.current?.blur()
      setOpen(false)
    }
  }

  const showPanel = open && query.trim() !== ''

  return (
    <div className="dsearch" ref={rootRef}>
      <label className="dsearch__field">
        <Search size={16} aria-hidden="true" />
        <input
          ref={inputRef}
          type="search"
          className="dsearch__input"
          placeholder="Search papers, authors, venues…"
          aria-label="Search papers"
          aria-expanded={showPanel}
          aria-controls="dsearch-results"
          autoComplete="off"
          value={query}
          onChange={(event) => {
            setQuery(event.target.value)
            setActive(0)
            setOpen(true)
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={onKeyDown}
        />
        <kbd className="dsearch__kbd" aria-hidden="true">
          {IS_MAC ? '⌘ K' : 'Ctrl K'}
        </kbd>
      </label>

      {showPanel && (
        <div className="dsearch__panel" id="dsearch-results" role="listbox">
          {shown.length === 0 ? (
            <p className="dsearch__empty">검색 결과가 없습니다.</p>
          ) : (
            <>
              {shown.map((paper, index) => {
                const meta = [
                  paper.metadata.authors[0],
                  paper.metadata.venue,
                  paperYear(paper),
                ]
                  .filter(Boolean)
                  .join(' · ')
                const className = `dsearch__item${index === active ? ' dsearch__item--active' : ''}`
                const content = (
                  <>
                    <span className="dsearch__title">{displayTitle(paper)}</span>
                    <span className="dsearch__meta">{meta}</span>
                    <span className={`badge badge--${paper.reading.status}`}>
                      {STATUS_LABEL[paper.reading.status]}
                    </span>
                  </>
                )
                return (
                  <button
                    key={paper.id}
                    type="button"
                    className={className}
                    role="option"
                    aria-selected={index === active}
                    onMouseEnter={() => setActive(index)}
                    onClick={() => openPaper(paper)}
                  >
                    {content}
                  </button>
                )
              })}
              <div className="dsearch__footer">
                <span>
                  {matches.length}편 중 {shown.length}편 표시
                </span>
                {matches.length > shown.length && (
                  <button type="button" className="dsearch__link" onClick={onOpenArchive}>
                    Archive에서 전체 보기
                  </button>
                )}
              </div>
            </>
          )}
        </div>
      )}
      {selected && <PaperDialog paper={selected} papers={papers} onClose={() => setSelected(null)} />}
    </div>
  )
}
