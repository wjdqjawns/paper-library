import { ArrowLeft, ArrowRight, AppWindow, ExternalLink, Maximize2, Minimize2, PanelRight, X } from 'lucide-react'
import { Suspense, lazy, useEffect, useState } from 'react'
import { useCollapsed } from '../../hook/useCollapsed'
import { usePanelMode } from '../../hook/usePanelMode'
import { createPortal } from 'react-dom'
import { STATUS_LABEL, TYPE_LABEL } from '../../services/archiveView'
import { labelOf, toKey, type FacetKey, type LabelBook, type ListFilters } from '../../services/listView'
import { loadNote, noteIds } from '../../services/notes'
import { ErrorBoundary } from '../common/errorBoundary'
import { displayTitle, formatBibtex, paperLink } from '../../services/papers'
import type { Paper } from '../../types/paper'
import { CopyBibtexButton } from '../common/copyBibtexButton'

// 마크다운 렌더러(수식 포함)는 무거우므로 노트를 열 때 처음 내려받는다.
const MarkdownView = lazy(() => import('../common/markdownView'))

type NoteState =
  | { status: 'loading' }
  | { status: 'ready'; text: string }
  | { status: 'missing' }
  | { status: 'error'; message: string }

interface PaperPanelProps {
  paper: Paper
  book: LabelBook
  filters: ListFilters
  /** 없으면 분류 칩은 누를 수 없는 표시용으로만 보인다 (필터가 없는 화면, 예: 칸반) */
  onToggle?: (facet: FacetKey, key: string) => void
  onClose: () => void
}

const safeHref = (value: string) => (/^https?:\/\//i.test(value.trim()) ? value.trim() : null)

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="panel__field">
      <dt>{label}</dt>
      <dd>{children}</dd>
    </div>
  )
}

export function PaperPanel({ paper, book, filters, onToggle, onClose }: PaperPanelProps) {
  // 가운데 창 / 오른쪽 패널은 모든 화면에서 공통인 설정이다 (창 머리글의 버튼으로 바꾼다).
  const [panelMode, togglePanelMode] = usePanelMode()
  const variant = panelMode === 'center' ? 'dialog' : 'side'
  const [mode, setMode] = useState<'meta' | 'detail'>('meta')
  const [note, setNote] = useState<NoteState>({ status: 'loading' })
  // 전체 화면 여부는 저장해 두고 다음에 열 때도 유지한다.
  const [full, toggleFull] = useCollapsed('panel-full')
  const { metadata, reading, classification } = paper

  // 다른 논문을 고르면 메타데이터 보기로 돌아간다.
  useEffect(() => {
    setMode('meta')
  }, [paper.id])

  useEffect(() => {
    if (mode !== 'detail') return
    let cancelled = false
    setNote({ status: 'loading' })
    loadNote(paper.id).then(
      (text) => {
        if (cancelled) return
        setNote(text === null ? { status: 'missing' } : { status: 'ready', text })
      },
      (error: unknown) => {
        if (!cancelled)
          setNote({ status: 'error', message: error instanceof Error ? error.message : String(error) })
      },
    )
    return () => {
      cancelled = true
    }
  }, [mode, paper.id])

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  const link = paperLink(paper)
  const website = safeHref(metadata.website)
  const doiHref = metadata.doi.trim() ? `https://doi.org/${metadata.doi.trim()}` : null
  const score = (value: number | null) => (value === null ? '—' : `${value} / 10`)
  const chipOn = (facet: FacetKey, key: string) =>
    filters[facet].some((s) => key === s || (facet !== 'application' && key.startsWith(`${s}/`)))

  const chipList = (facet: 'field' | 'method' | 'application', values: string[]) =>
    values.length === 0 ? (
      <span className="panel__muted">—</span>
    ) : (
      <ul className="chips">
        {values.map((value) => {
          const key = toKey(value)
          if (!onToggle) {
            return (
              <li key={value}>
                <span className="chip chip--static chip--small">{labelOf(book, facet, key)}</span>
              </li>
            )
          }
          return (
            <li key={value}>
              <button
                type="button"
                className={`chip chip--small${chipOn(facet, key) ? ' chip--on' : ''}`}
                onClick={() => onToggle(facet, key)}
              >
                {labelOf(book, facet, key)}
              </button>
            </li>
          )
        })}
      </ul>
    )

  const panel = (
    <aside
      className={`panel${variant === 'dialog' ? ' panel--dialog' : ''}${mode === 'detail' ? ' panel--wide' : ''}${full ? ' panel--full' : ''}`}
      role="dialog"
      aria-modal={variant === 'dialog' ? true : undefined}
      aria-label={`${displayTitle(paper)} 정보`}
      onClick={variant === 'dialog' ? (event) => event.stopPropagation() : undefined}
    >
      <header className="panel__header">
        <div className="panel__heading">
          <span className="panel__kicker">
            {mode === 'detail' ? 'Notes · README.md' : 'Paper metadata'}
          </span>
          <h2 className="panel__title">{displayTitle(paper)}</h2>
        </div>
        <div className="panel__actions">
          <button
            type="button"
            className="icon-button"
            aria-label={variant === 'dialog' ? '오른쪽 패널로 보기' : '가운데 창으로 보기'}
            title={variant === 'dialog' ? '오른쪽 패널로 보기' : '가운데 창으로 보기'}
            onClick={togglePanelMode}
          >
            {variant === 'dialog' ? <PanelRight size={15} aria-hidden="true" /> : <AppWindow size={15} aria-hidden="true" />}
          </button>
          <button
            type="button"
            className="icon-button"
            aria-label={full ? '창 크기 줄이기' : '전체 화면'}
            aria-pressed={full}
            title={full ? '창 크기 줄이기' : '전체 화면'}
            onClick={toggleFull}
          >
            {full ? <Minimize2 size={15} aria-hidden="true" /> : <Maximize2 size={15} aria-hidden="true" />}
          </button>
          <button type="button" className="icon-button" aria-label="닫기" title="닫기 (Esc)" onClick={onClose}>
            <X size={16} aria-hidden="true" />
          </button>
        </div>
      </header>

      <div className="panel__body">
        {mode === 'meta' ? (
          <>
            <div className="panel__badges">
              <span className="tag tag--strong">{TYPE_LABEL[paper.pub_type]}</span>
              <span className={`badge badge--${reading.status}`}>{STATUS_LABEL[reading.status]}</span>
            </div>

            <dl className="panel__fields">
              <Field label="Authors">{metadata.authors.join(', ') || '—'}</Field>
              <Field label="Published">{metadata.date || '—'}</Field>
              <Field label="Venue">{metadata.venue || '—'}</Field>
              <Field label="Publisher">{metadata.publisher || '—'}</Field>
              <Field label="Priority">{score(reading.priority)}</Field>
              <Field label="Importance">{score(reading.importance)}</Field>
              <Field label="Created">{reading.created || '—'}</Field>
              <Field label="Updated">{reading.updated || '—'}</Field>
            </dl>

            <section className="panel__section">
              <h3>Links</h3>
              <ul className="pcard__links">
                {link && (
                  <li>
                    <span>URL</span>
                    <a href={link} target="_blank" rel="noopener noreferrer">
                      {link} <ExternalLink size={12} aria-hidden="true" />
                    </a>
                  </li>
                )}
                {doiHref && (
                  <li>
                    <span>DOI</span>
                    <a href={doiHref} target="_blank" rel="noopener noreferrer">
                      {metadata.doi}
                    </a>
                  </li>
                )}
                {website && (
                  <li>
                    <span>Website</span>
                    <a href={website} target="_blank" rel="noopener noreferrer">
                      {website}
                    </a>
                  </li>
                )}
                {!link && !doiHref && !website && <li className="panel__muted">등록된 링크가 없습니다.</li>}
              </ul>
            </section>

            {reading.summary.trim() && (
              <section className="panel__section">
                <h3>Summary</h3>
                <p className="panel__text">{reading.summary.trim()}</p>
              </section>
            )}

            {metadata.abstract.trim() && (
              <section className="panel__section">
                <h3>Abstract</h3>
                <p className="panel__text">{metadata.abstract.trim()}</p>
              </section>
            )}

            {metadata.keywords.length > 0 && (
              <section className="panel__section">
                <h3>Keywords</h3>
                <ul className="chips">
                  {metadata.keywords.map((keyword) => (
                    <li key={keyword}>
                      <span className="chip chip--static chip--small">{keyword}</span>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            <section className="panel__section">
              <h3>Research Fields</h3>
              {chipList('field', classification.research_fields)}
              <h3>Methods</h3>
              {chipList('method', classification.methods)}
              <h3>Applications</h3>
              {chipList('application', classification.applications)}
            </section>

            {metadata.bibtex.trim() && (
              <section className="panel__section">
                <div className="bibtex">
                  <div className="bibtex__bar">
                    <span>BibTeX</span>
                    <CopyBibtexButton bibtex={metadata.bibtex} withLabel />
                  </div>
                  <pre>{formatBibtex(metadata.bibtex)}</pre>
                </div>
              </section>
            )}
          </>
        ) : note.status === 'loading' ? (
          <p className="panel__muted">노트를 불러오는 중…</p>
        ) : note.status === 'missing' ? (
          <p className="panel__muted">
            이 논문의 노트(papers/{paper.id}/README.md)를 찾지 못했습니다. (번들에 포함된 노트: {noteIds().length}개
            {noteIds().length > 0 && ` — ${noteIds().join(', ')}`})
          </p>
        ) : note.status === 'error' ? (
          <p className="panel__error" role="alert">
            노트를 불러오지 못했습니다: {note.message}
          </p>
        ) : (
          <ErrorBoundary title="노트를 화면에 그리지 못했습니다.">
            <Suspense fallback={<p className="panel__muted">노트를 그리는 중…</p>}>
              <MarkdownView source={note.text} />
            </Suspense>
          </ErrorBoundary>
        )}
      </div>

      <footer className="panel__footer">
        {mode === 'meta' ? (
          <button type="button" className="panel__detail" onClick={() => setMode('detail')}>
            Detail <ArrowRight size={14} aria-hidden="true" />
          </button>
        ) : (
          <button type="button" className="panel__detail" onClick={() => setMode('meta')}>
            <ArrowLeft size={14} aria-hidden="true" /> Metadata
          </button>
        )}
        {link && (
          <a className="panel__open" href={link} target="_blank" rel="noopener noreferrer">
            Open Paper <ExternalLink size={12} aria-hidden="true" />
          </a>
        )}
      </footer>
    </aside>
  )

  // 가운데 창은 배경을 눌러도 닫힌다.
  return variant === 'dialog'
    ? createPortal(
        <div className={`panel__backdrop${full ? ' panel__backdrop--full' : ''}`} onClick={onClose}>
          {panel}
        </div>,
        document.body,
      )
    : panel
}
