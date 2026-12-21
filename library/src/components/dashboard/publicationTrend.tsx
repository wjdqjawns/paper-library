import { useMemo, useState } from 'react'
import { TYPE_LABEL } from '../../services/archiveView'
import {
  BASIS_LABEL,
  PERIOD_LABEL,
  TYPE_ORDER,
  computeTrend,
  niceTicks,
  typeColor,
  type TrendBasis,
  type TrendPeriod,
} from '../../services/dashboardStats'
import type { Paper } from '../../types/paper'

const BASIS_OPTIONS = Object.keys(BASIS_LABEL) as TrendBasis[]
const PERIOD_OPTIONS = Object.keys(PERIOD_LABEL) as TrendPeriod[]
const BASIS_KEY = 'paper-library-trend-basis'
const PERIOD_KEY = 'paper-library-trend-period'

/** 저장된 설정을 읽는다. 값이 없거나 잘못되면 기본값을 쓴다. */
function readSetting<T extends string>(key: string, options: readonly T[], fallback: T): T {
  try {
    const stored = localStorage.getItem(key)
    if (stored && (options as readonly string[]).includes(stored)) return stored as T
  } catch {
    // localStorage 접근이 막힌 환경에서는 기본값을 사용한다.
  }
  return fallback
}

function saveSetting(key: string, value: string) {
  try {
    localStorage.setItem(key, value)
  } catch {
    // 저장 실패는 무시한다 (현재 세션에서는 계속 적용됨).
  }
}

interface SegmentedProps<T extends string> {
  label: string
  options: readonly T[]
  names: Record<T, string>
  value: T
  onChange: (value: T) => void
}

function Segmented<T extends string>({ label, options, names, value, onChange }: SegmentedProps<T>) {
  return (
    <div className="segmented" role="radiogroup" aria-label={label}>
      {options.map((option) => (
        <button
          key={option}
          type="button"
          role="radio"
          aria-checked={option === value}
          className={`segmented__option${option === value ? ' segmented__option--active' : ''}`}
          onClick={() => onChange(option)}
        >
          {names[option]}
        </button>
      ))}
    </div>
  )
}

interface PublicationTrendProps {
  papers: Paper[]
}

/** 논문 수를 날짜 기준(등록/수정/출판)과 단위(연/월/주)별로 출판 유형을 쌓아 보여주는 막대 차트 */
export function PublicationTrend({ papers }: PublicationTrendProps) {
  const [basis, setBasis] = useState<TrendBasis>(() => readSetting(BASIS_KEY, BASIS_OPTIONS, 'created'))
  const [period, setPeriod] = useState<TrendPeriod>(() => readSetting(PERIOD_KEY, PERIOD_OPTIONS, 'year'))

  const { rows, undated, outOfRange } = useMemo(
    () => computeTrend(papers, basis, period),
    [papers, basis, period],
  )

  const usedTypes = TYPE_ORDER.filter((type) => rows.some((row) => row.byType[type]))
  const ticks = niceTicks(Math.max(0, ...rows.map((row) => row.total)))
  const top = ticks[ticks.length - 1]
  const showTotals = rows.length <= 14

  // 막대가 많으면 축 이름을 건너뛰며 보여준다. 연도가 바뀌는 막대는 항상 표시한다.
  const step = Math.max(1, Math.ceil(rows.length / 13))
  const marked = rows.flatMap((row, index) => (row.yearMark ? [index] : []))
  const labelShown = (index: number) =>
    marked.includes(index) || (index % step === 0 && !marked.some((m) => m !== index && Math.abs(m - index) < step))

  return (
    <section className="card" aria-labelledby="trend-title">
      <div className="card__head">
        <div>
          <h2 className="card__title" id="trend-title">
            Publication Trend
          </h2>
          <p className="card__subtitle">
            Papers by {BASIS_LABEL[basis].toLowerCase()} date, per {period}
          </p>
        </div>
        <div className="card__controls">
          <Segmented
            label="Date basis"
            options={BASIS_OPTIONS}
            names={BASIS_LABEL}
            value={basis}
            onChange={(next) => {
              setBasis(next)
              saveSetting(BASIS_KEY, next)
            }}
          />
          <Segmented
            label="Period"
            options={PERIOD_OPTIONS}
            names={PERIOD_LABEL}
            value={period}
            onChange={(next) => {
              setPeriod(next)
              saveSetting(PERIOD_KEY, next)
            }}
          />
        </div>
      </div>

      {rows.length === 0 ? (
        <p className="card__empty">{BASIS_LABEL[basis]} 날짜가 있는 논문이 없습니다.</p>
      ) : (
        <>
          <div className="trend">
            <div className="trend__axis" aria-hidden="true">
              {[...ticks].reverse().map((tick) => (
                <span key={tick} style={{ bottom: `${(tick / top) * 100}%` }}>
                  {tick}
                </span>
              ))}
            </div>
            <div className="trend__plot">
              {ticks.map((tick) => (
                <div
                  key={tick}
                  className="trend__grid"
                  style={{ bottom: `${(tick / top) * 100}%` }}
                  aria-hidden="true"
                />
              ))}
              <div className="trend__cols">
                {rows.map((row, index) => {
                  const edge =
                    rows.length > 2 && index === 0
                      ? ' trend__tip--left'
                      : rows.length > 2 && index === rows.length - 1
                        ? ' trend__tip--right'
                        : ''
                  const parts = usedTypes.filter((type) => row.byType[type])
                  return (
                    <div
                      className="trend__col"
                      key={row.key}
                      tabIndex={0}
                      aria-label={`${row.title}: ${row.total}편`}
                    >
                      <div className="trend__stack" style={{ height: `${(row.total / top) * 100}%` }}>
                        {showTotals && row.total > 0 && (
                          <span className="trend__total">{row.total}</span>
                        )}
                        {parts.map((type) => (
                          <div
                            key={type}
                            className="trend__seg"
                            style={{ flexGrow: row.byType[type], background: typeColor(type) }}
                          />
                        ))}
                      </div>
                      <div className={`trend__tip${edge}`} role="tooltip">
                        <strong>{row.title}</strong>
                        {parts.map((type) => (
                          <span key={type} className="trend__tiprow">
                            <i style={{ background: typeColor(type) }} />
                            {TYPE_LABEL[type]}
                            <b>{row.byType[type]}</b>
                          </span>
                        ))}
                        <span className="trend__tiprow trend__tiprow--sum">
                          Total<b>{row.total}</b>
                        </span>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          </div>

          <div className="trend__years" aria-hidden="true">
            <span className="trend__yspacer" />
            <div className="trend__ylabels">
              {rows.map((row, index) => (
                <span key={row.key} className={labelShown(index) ? undefined : 'is-hidden'}>
                  {row.label}
                  {row.yearMark && <em>{row.yearMark}</em>}
                </span>
              ))}
            </div>
          </div>

          <ul className="legend legend--inline">
            {usedTypes.map((type) => (
              <li key={type}>
                <i style={{ background: typeColor(type) }} aria-hidden="true" />
                {TYPE_LABEL[type]}
              </li>
            ))}
          </ul>
          {undated > 0 && (
            <p className="card__note">
              {BASIS_LABEL[basis]} 날짜가 없거나 형식이 잘못된 {undated}편은 제외됩니다.
            </p>
          )}
          {outOfRange > 0 && (
            <p className="card__note">
              최근 {rows.length}개 {period === 'year' ? '연도' : period === 'month' ? '개월' : '주'}만 표시합니다 (이전{' '}
              {outOfRange}편 제외).
            </p>
          )}

          {/* 화면에는 보이지 않는 표: 스크린리더와 값 확인용 */}
          <table className="sr-only">
            <caption>Publication Trend</caption>
            <thead>
              <tr>
                <th>Period</th>
                {usedTypes.map((type) => (
                  <th key={type}>{TYPE_LABEL[type]}</th>
                ))}
                <th>Total</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.key}>
                  <td>{row.title}</td>
                  {usedTypes.map((type) => (
                    <td key={type}>{row.byType[type] ?? 0}</td>
                  ))}
                  <td>{row.total}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}
    </section>
  )
}
