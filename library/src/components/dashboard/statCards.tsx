import type { ReadingStatus } from '../../types/paper'

interface StatCardsProps {
  total: number
  byStatus: Record<ReadingStatus, number>
  /** 필터가 걸린 화면에서는 "Visible Papers" 처럼 이름을 바꿔 쓴다. */
  totalLabel?: string
  totalCaption?: string
}

const CARDS: { key: 'total' | ReadingStatus; label: string; caption: string }[] = [
  { key: 'total', label: 'Total Papers', caption: 'In library' },
  { key: 'unread', label: 'Unread', caption: 'To explore' },
  { key: 'reading', label: 'Reading', caption: 'In progress' },
  { key: 'completed', label: 'Completed', caption: 'Finished' },
]

export function StatCards({
  total,
  byStatus,
  totalLabel = 'Total Papers',
  totalCaption = 'In library',
}: StatCardsProps) {
  return (
    <div className="stats">
      {CARDS.map(({ key, label, caption }) => (
        <div className="card stat" key={key}>
          <span className="stat__label">{key === 'total' ? totalLabel : label}</span>
          <span className="stat__value">{key === 'total' ? total : byStatus[key]}</span>
          <span className="stat__caption">{key === 'total' ? totalCaption : caption}</span>
        </div>
      ))}
    </div>
  )
}
