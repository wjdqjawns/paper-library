import { useState } from 'react'

export interface DonutSlice {
  key: string
  label: string
  value: number
  color: string
}

interface DonutCardProps {
  title: string
  slices: DonutSlice[]
}

const SIZE = 160
const CENTER = SIZE / 2
const RADIUS = 60
const STROKE = 20
const GAP_DEG = 2.5

function point(angle: number) {
  const rad = ((angle - 90) * Math.PI) / 180
  return [CENTER + RADIUS * Math.cos(rad), CENTER + RADIUS * Math.sin(rad)]
}

function arcPath(start: number, end: number) {
  const [x0, y0] = point(start)
  const [x1, y1] = point(end)
  return `M ${x0} ${y0} A ${RADIUS} ${RADIUS} 0 ${end - start > 180 ? 1 : 0} 1 ${x1} ${y1}`
}

/** 한 덩어리를 나눠 보여주는 도넛. 값과 비율은 오른쪽 범례에도 숫자로 적는다. */
export function DonutCard({ title, slices }: DonutCardProps) {
  const [hover, setHover] = useState<string | null>(null)
  const visible = slices.filter((slice) => slice.value > 0)
  const total = slices.reduce((sum, slice) => sum + slice.value, 0)
  const focus = visible.find((slice) => slice.key === hover)

  let cursor = 0
  const arcs = visible.map((slice) => {
    const sweep = (slice.value / total) * 360
    const start = cursor
    cursor += sweep
    return { slice, start, end: cursor, sweep }
  })

  return (
    <section className="card donut" aria-label={title}>
      <h2 className="card__title">{title}</h2>
      {total === 0 ? (
        <p className="card__empty">데이터가 없습니다.</p>
      ) : (
        <>
          <div className="donut__chart">
            <svg viewBox={`0 0 ${SIZE} ${SIZE}`} role="img" aria-label={`${title} 도넛 차트`}>
              {arcs.map(({ slice, start, end, sweep }) => {
                const dim = hover && hover !== slice.key ? 0.35 : 1
                const common = {
                  fill: 'none',
                  stroke: slice.color,
                  strokeWidth: STROKE,
                  opacity: dim,
                  onMouseEnter: () => setHover(slice.key),
                  onMouseLeave: () => setHover(null),
                }
                if (arcs.length === 1) {
                  return <circle key={slice.key} cx={CENTER} cy={CENTER} r={RADIUS} {...common} />
                }
                const gap = Math.min(GAP_DEG, sweep / 3)
                return (
                  <path key={slice.key} d={arcPath(start + gap / 2, end - gap / 2)} {...common} />
                )
              })}
            </svg>
            <div className="donut__center" aria-hidden="true">
              <strong>{focus ? focus.value : total}</strong>
              <span>{focus ? focus.label : 'Total'}</span>
            </div>
          </div>

          <ul className="legend legend--list">
            {slices.map((slice) => (
              <li
                key={slice.key}
                className={hover && hover !== slice.key ? 'is-dim' : undefined}
                onMouseEnter={() => slice.value > 0 && setHover(slice.key)}
                onMouseLeave={() => setHover(null)}
              >
                <i style={{ background: slice.color }} aria-hidden="true" />
                <span className="legend__name">{slice.label}</span>
                <b>{slice.value}</b>
                <span className="legend__pct">{Math.round((slice.value / total) * 100)}%</span>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  )
}
