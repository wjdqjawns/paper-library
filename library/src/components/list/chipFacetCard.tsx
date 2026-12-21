import { useCollapsed } from '../../hook/useCollapsed'
import type { FacetGroup } from '../../services/listView'
import { CollapsibleHead } from './collapsibleHead'

interface ChipFacetCardProps {
  title: string
  subtitle: string
  groups: FacetGroup[]
  selected: string[]
  onToggle: (key: string) => void
  emptyText: string
  /** 상위/하위 구분 없이 칩만 나열한다 (응용 분야처럼 평평한 항목) */
  flat?: boolean
}

/** 항목을 칩으로 나열한다. 상위 분야 이름을 누르면 그 아래 전체가, 칩을 누르면 해당 값만 걸린다. */
export function ChipFacetCard({
  title,
  subtitle,
  groups,
  selected,
  onToggle,
  emptyText,
  flat = false,
}: ChipFacetCardProps) {
  const [collapsed, toggleCollapsed] = useCollapsed(`facet-${title}`)
  const bodyId = `facet-body-${title}`
  const total = groups.reduce((sum, group) => sum + 1 + group.children.length, 0)

  return (
    <section className="card" aria-label={title}>
      <CollapsibleHead
        title={title}
        count={flat ? groups.length : total}
        selectedCount={selected.length}
        collapsed={collapsed}
        onToggle={toggleCollapsed}
        bodyId={bodyId}
      />
      <div id={bodyId} hidden={collapsed}>
      <p className="card__subtitle">{subtitle}</p>

      {groups.length === 0 ? (
        <p className="card__empty">{emptyText}</p>
      ) : flat ? (
        <ul className="chips chips--scroll">
          {groups.map((group) => (
            <li key={group.key}>
              <button
                type="button"
                className={`chip${selected.includes(group.key) ? ' chip--on' : ''}`}
                aria-pressed={selected.includes(group.key)}
                onClick={() => onToggle(group.key)}
              >
                {group.label}
                <b>{group.count}</b>
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <div className="chipgroups">
          {groups.map((group) => {
            const groupOn = selected.includes(group.key)
            return (
              <div key={group.key} className="chipgroup">
                <button
                  type="button"
                  className={`chipgroup__head${groupOn ? ' chipgroup__head--on' : ''}`}
                  aria-pressed={groupOn}
                  title={`${group.label} 전체`}
                  onClick={() => onToggle(group.key)}
                >
                  {group.label}
                  <b>{group.count}</b>
                </button>
                {group.children.length > 0 && (
                  <ul className="chips">
                    {group.children.map((child) => {
                      const on = selected.includes(child.key)
                      return (
                        <li key={child.key}>
                          <button
                            type="button"
                            className={`chip${on ? ' chip--on' : groupOn ? ' chip--implied' : ''}`}
                            aria-pressed={on}
                            onClick={() => onToggle(child.key)}
                          >
                            {child.label}
                            <b>{child.count}</b>
                          </button>
                        </li>
                      )
                    })}
                  </ul>
                )}
              </div>
            )
          })}
        </div>
      )}
      </div>
    </section>
  )
}
