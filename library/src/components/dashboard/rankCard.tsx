import type { RankItem } from '../../services/dashboardStats'

interface RankCardProps {
  title: string
  subtitle: string
  items: RankItem[]
  /** 막대로 보여줄지(연구 분야), 숫자만 나열할지(학회, 저자) */
  variant?: 'bars' | 'list'
  limit?: number
  emptyText: string
}

/** 상위 N개를 많은 순서로 보여준다. 숫자는 그 값을 가진 논문 수다. */
export function RankCard({
  title,
  subtitle,
  items,
  variant = 'list',
  limit = 8,
  emptyText,
}: RankCardProps) {
  const shown = items.slice(0, limit)
  const max = shown[0]?.count ?? 1

  return (
    <section className="card" aria-label={title}>
      <h2 className="card__title">{title}</h2>
      <p className="card__subtitle">{subtitle}</p>
      {shown.length === 0 ? (
        <p className="card__empty">{emptyText}</p>
      ) : (
        <ol className={`rank rank--${variant}`}>
          {shown.map((item, index) => (
            <li key={item.label} className="rank__row">
              <span className="rank__index">{index + 1}</span>
              <span className="rank__name" title={item.label}>
                {item.label}
              </span>
              <b className="rank__count">{item.count}</b>
              {variant === 'bars' && (
                <span className="rank__track" aria-hidden="true">
                  <span className="rank__fill" style={{ width: `${(item.count / max) * 100}%` }} />
                </span>
              )}
            </li>
          ))}
        </ol>
      )}
      {items.length > shown.length && (
        <p className="card__note">상위 {shown.length}개만 표시 (전체 {items.length}개)</p>
      )}
    </section>
  )
}
