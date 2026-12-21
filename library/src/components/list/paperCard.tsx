import { ChevronRight, ExternalLink } from 'lucide-react'
import { useState } from 'react'
import { STATUS_LABEL, TYPE_LABEL } from '../../services/archiveView'
import { labelOf, toKey, type FacetKey, type LabelBook, type ListFilters } from '../../services/listView'
import { displayTitle, formatBibtex, paperLink } from '../../services/papers'
import type { Paper } from '../../types/paper'
import { CopyBibtexButton } from '../common/copyBibtexButton'

interface PaperCardProps {
  paper: Paper
  book: LabelBook
  filters: ListFilters
  selected: boolean
  onOpen: (paper: Paper) => void
  onToggle: (facet: FacetKey, key: string) => void
}

/** http(s) 주소만 링크로 쓴다. */
const safeHref = (value: string) => (/^https?:\/\//i.test(value.trim()) ? value.trim() : null)

export function PaperCard({ paper, book, filters, selected, onOpen, onToggle }: PaperCardProps) {
  const [extraOpen, setExtraOpen] = useState(false)
  const { metadata, reading, classification } = paper
  const link = paperLink(paper)
  const website = safeHref(metadata.website)
  const doiHref = metadata.doi.trim() ? `https://doi.org/${metadata.doi.trim()}` : null
  const year = /^(\d{4})/.exec(metadata.date)?.[1]
  const authorSelected = (name: string) => filters.author.includes(toKey(name))
  const fieldSelected = (key: string) =>
    filters.field.some((s) => key === s || key.startsWith(`${s}/`))

  return (
    <article
      className={`pcard${selected ? ' pcard--selected' : ''}`}
      onClick={() => onOpen(paper)}
    >
      <div className="pcard__year" aria-hidden="true">
        {year ?? '—'}
      </div>

      <div className="pcard__main">
        {/* 카드 상단: 출판 유형, 출판 날짜, 학회/저널, 읽기 상태 */}
        <div className="pcard__top">
          <span className="tag tag--strong">{TYPE_LABEL[paper.pub_type]}</span>
          <span className="tag tag--date" title="Published">
            {metadata.date || 'No date'}
          </span>
          {metadata.venue && <span className="tag">{metadata.venue}</span>}
          <span className="tag tag--date" title="Created (등록한 날)">
            Created {reading.created || '—'}
          </span>
          <span className="tag tag--date" title="Updated (마지막으로 고친 날)">
            Updated {reading.updated || '—'}
          </span>
          <span className={`badge badge--${reading.status} pcard__status`}>
            {STATUS_LABEL[reading.status]}
          </span>
        </div>

        <h3 className="pcard__title">
          <button type="button" onClick={() => onOpen(paper)}>
            {displayTitle(paper)}
          </button>
        </h3>

        <p className="pcard__authors">
          {metadata.authors.length === 0
            ? '-'
            : metadata.authors.map((name, index) => (
                <span key={`${name}-${index}`}>
                  <button
                    type="button"
                    className={`pcard__author${authorSelected(name) ? ' pcard__author--on' : ''}`}
                    title="이 저자로 필터"
                    onClick={(event) => {
                      event.stopPropagation()
                      onToggle('author', toKey(name))
                    }}
                  >
                    {name}
                  </button>
                  {index < metadata.authors.length - 1 && ', '}
                </span>
              ))}
        </p>

        {classification.research_fields.length > 0 && (
          <ul className="chips">
            {classification.research_fields.map((field) => {
              const key = toKey(field)
              return (
                <li key={field}>
                  <button
                    type="button"
                    className={`chip chip--small${fieldSelected(key) ? ' chip--on' : ''}`}
                    onClick={(event) => {
                      event.stopPropagation()
                      onToggle('field', key)
                    }}
                  >
                    {labelOf(book, 'field', key)}
                  </button>
                </li>
              )
            })}
          </ul>
        )}

        <button
          type="button"
          className="pcard__toggle"
          aria-expanded={extraOpen}
          onClick={(event) => {
            event.stopPropagation()
            setExtraOpen((open) => !open)
          }}
        >
          <ChevronRight
            size={14}
            aria-hidden="true"
            className={`pcard__chevron${extraOpen ? ' pcard__chevron--open' : ''}`}
          />
          Links &amp; BibTeX
        </button>

        {extraOpen && (
          <div className="pcard__extra" onClick={(event) => event.stopPropagation()}>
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
              {!link && !doiHref && !website && <li className="pcard__muted">등록된 링크가 없습니다.</li>}
            </ul>
            {metadata.bibtex.trim() ? (
              <div className="bibtex">
                <div className="bibtex__bar">
                  <span>BibTeX</span>
                  <CopyBibtexButton bibtex={metadata.bibtex} withLabel />
                </div>
                <pre>{formatBibtex(metadata.bibtex)}</pre>
              </div>
            ) : (
              <p className="pcard__muted">BibTeX가 없습니다.</p>
            )}
          </div>
        )}
      </div>
    </article>
  )
}
