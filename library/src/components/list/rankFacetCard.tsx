import { useState } from 'react'
import { useCollapsed } from '../../hook/useCollapsed'
import type { FacetOption } from '../../services/listView'
import { CollapsibleHead } from './collapsibleHead'

interface RankFacetCardProps {
  title: string
  subtitle: string
  options: FacetOption[]
  selected: string[]
  onToggle: (key: string) => void
  emptyText: string
  limit?: number
}

/** 많은 순서의 막대 목록. 항목을 누르면 필터로 걸리고(여러 개 선택 가능), 다시 누르면 풀린다. */
export function RankFacetCard({
  title,
  subtitle,
  options,
  selected,
  onToggle,
  emptyText,
  limit = 7,
}: RankFacetCardProps) {
  const [expanded, setExpanded] = useState(false)
  const [collapsed, toggleCollapsed] = useCollapsed(`facet-${title}`)
  const bodyId = `facet-body-${title}`
  // 선택한 항목은 순위 밖이어도 접힌 목록에 항상 보이게 한다.
  const base = options.slice(0, limit)
  const pinned = options.slice(limit).filter((option) => selected.includes(option.key))
  const shown = expanded ? options : [...base, ...pinned]
  const max = Math.max(1, options[0]?.count ?? 1)

  return (
    <section className="card" aria-label={title}>
      <CollapsibleHead
        title={title}
        count={options.length}
        selectedCount={selected.length}
        collapsed={collapsed}
        onToggle={toggleCollapsed}
        bodyId={bodyId}
      />
      <div id={bodyId} hidden={collapsed}>
      <p className="card__subtitle">{subtitle}</p>

      {options.length === 0 ? (
        <p className="card__empty">{emptyText}</p>
      ) : (
        <ul className="rankf">
          {shown.map((option) => {
            const on = selected.includes(option.key)
            return (
              <li key={option.key}>
                <button
                  type="button"
                  className={`rankf__row${on ? ' rankf__row--on' : ''}`}
                  aria-pressed={on}
                  onClick={() => onToggle(option.key)}
                >
                  <span className="rankf__name" title={option.label}>
                    {option.label}
                  </span>
                  <span className="rankf__track" aria-hidden="true">
                    <span className="rankf__fill" style={{ width: `${(option.count / max) * 100}%` }} />
                  </span>
                  <b className="rankf__count">{option.count}</b>
                </button>
              </li>
            )
          })}
        </ul>
      )}

      {options.length > limit && (
        <button type="button" className="card__more" onClick={() => setExpanded((v) => !v)}>
          {expanded ? 'Show less' : `Show all ${options.length}`}
        </button>
      )}
      </div>
    </section>
  )
}
