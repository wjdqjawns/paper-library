import { ChevronDown } from 'lucide-react'

interface CollapsibleHeadProps {
  title: string
  count: number
  /** 접힌 상태에서도 현재 걸린 필터 수를 보여준다 */
  selectedCount: number
  collapsed: boolean
  onToggle: () => void
  bodyId: string
}

/** 카드 제목 줄 전체가 접기/펴기 버튼이다. */
export function CollapsibleHead({
  title,
  count,
  selectedCount,
  collapsed,
  onToggle,
  bodyId,
}: CollapsibleHeadProps) {
  return (
    <button
      type="button"
      className="card__toggle"
      aria-expanded={!collapsed}
      aria-controls={bodyId}
      onClick={onToggle}
    >
      <ChevronDown
        size={16}
        aria-hidden="true"
        className={`card__chevron${collapsed ? ' card__chevron--closed' : ''}`}
      />
      <h2 className="card__title">{title}</h2>
      {selectedCount > 0 && <span className="card__selected">{selectedCount} selected</span>}
      <span className="card__count">{count}</span>
    </button>
  )
}
