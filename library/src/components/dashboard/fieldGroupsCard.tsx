import { ChevronDown } from 'lucide-react'
import { useState } from 'react'
import type { FieldGroup } from '../../services/dashboardStats'

interface FieldGroupsCardProps {
  groups: FieldGroup[]
  limit?: number
}

/** 상위 연구 분야별 논문 수. 분야를 누르면 그 안의 하위 분야가 펼쳐진다. */
export function FieldGroupsCard({ groups, limit = 8 }: FieldGroupsCardProps) {
  const [openKeys, setOpenKeys] = useState<string[]>([])
  const shown = groups.slice(0, limit)
  const max = shown[0]?.count ?? 1

  const toggle = (key: string) =>
    setOpenKeys((current) =>
      current.includes(key) ? current.filter((k) => k !== key) : [...current, key],
    )

  return (
    <section className="card" aria-label="Research Fields">
      <h2 className="card__title">Research Fields</h2>
      <p className="card__subtitle">Papers by research area · click to see sub-fields</p>

      {shown.length === 0 ? (
        <p className="card__empty">연구 분야가 입력된 논문이 없습니다.</p>
      ) : (
        <ul className="fields">
          {shown.map((group) => {
            const open = openKeys.includes(group.key)
            const expandable = group.children.length > 0
            return (
              <li key={group.key} className="fields__group">
                <button
                  type="button"
                  className="fields__head"
                  aria-expanded={expandable ? open : undefined}
                  aria-controls={expandable ? `fields-${group.key}` : undefined}
                  disabled={!expandable}
                  onClick={() => toggle(group.key)}
                >
                  <ChevronDown
                    size={14}
                    aria-hidden="true"
                    className={`fields__chevron${open ? '' : ' fields__chevron--closed'}${
                      expandable ? '' : ' fields__chevron--none'
                    }`}
                  />
                  <span className="rank__name" title={group.label}>
                    {group.label}
                  </span>
                  <b className="rank__count">{group.count}</b>
                  <span className="rank__track" aria-hidden="true">
                    <span className="rank__fill" style={{ width: `${(group.count / max) * 100}%` }} />
                  </span>
                </button>

                {expandable && (
                  <ul id={`fields-${group.key}`} className="fields__subs" hidden={!open}>
                    {group.children.map((child) => (
                      <li key={child.label} className="fields__sub">
                        <span className="rank__name" title={child.label}>
                          {child.label}
                        </span>
                        <b className="rank__count">{child.count}</b>
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            )
          })}
        </ul>
      )}
      {groups.length > shown.length && (
        <p className="card__note">상위 {shown.length}개만 표시 (전체 {groups.length}개)</p>
      )}
    </section>
  )
}