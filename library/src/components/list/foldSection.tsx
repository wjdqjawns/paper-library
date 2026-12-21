import { ChevronDown } from 'lucide-react'
import type { ReactNode } from 'react'
import { useCollapsed } from '../../hook/useCollapsed'

interface FoldSectionProps {
  /** 접힘 상태를 저장할 때 쓰는 고유 이름 */
  id: string
  title: string
  /** 접혀 있을 때 제목 옆에 보여줄 요약 (걸린 필터 수, 현재 정렬 등) */
  summary?: string
  className?: string
  children: ReactNode
}

/** 제목을 누르면 접고 펴는 필터/정렬 묶음. 상태는 저장된다. */
export function FoldSection({ id, title, summary, className = '', children }: FoldSectionProps) {
  const [closed, toggle] = useCollapsed(`fold-${id}`)
  const bodyId = `fold-body-${id}`

  return (
    <div className={`fold ${className}`.trim()} role="group" aria-label={title}>
      <button
        type="button"
        className="fold__head"
        aria-expanded={!closed}
        aria-controls={bodyId}
        onClick={toggle}
      >
        <ChevronDown
          size={14}
          aria-hidden="true"
          className={`card__chevron${closed ? ' card__chevron--closed' : ''}`}
        />
        <span className="fpanel__label">{title}</span>
        {closed && summary && <span className="card__selected">{summary}</span>}
      </button>
      <div id={bodyId} className="fold__body" hidden={closed}>
        {children}
      </div>
    </div>
  )
}
