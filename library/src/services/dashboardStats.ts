import { topFieldLabel } from '../config/researchFields'
import type { Paper, PubType, ReadingStatus } from '../types/paper'

/** 출판 유형의 고정 순서. 차트 색(--series-1…8)이 이 순서로 정해져, 필터가 바뀌어도 색이 유지된다. */
export const TYPE_ORDER: PubType[] = [
  'conference',
  'journal',
  'preprint',
  'workshop',
  'korean',
  'technical_report',
  'thesis',
  'presentation',
]

export const typeColor = (type: PubType): string => `var(--series-${TYPE_ORDER.indexOf(type) + 1})`

export const STATUS_COLOR: Record<ReadingStatus, string> = {
  unread: 'var(--series-neutral)',
  reading: 'var(--series-1)',
  completed: 'var(--series-6)',
}

export interface RankItem {
  label: string
  count: number
}

/** 상위 연구 분야 하나와 그 안의 하위 분야들 */
export interface FieldGroup {
  key: string
  label: string
  /** 이 상위 분야에 속한 논문 수 (하위 분야가 여러 개여도 논문은 한 번만 센다) */
  count: number
  children: RankItem[]
}

export interface DashboardStats {
  total: number
  byStatus: Record<ReadingStatus, number>
  byType: { type: PubType; count: number }[]
  fields: FieldGroup[]
  venues: RankItem[]
  authors: RankItem[]
}

const normalize = (value: string) => value.trim().replace(/\s+/g, ' ')

/** 논문 하나당 같은 값은 한 번만 센다. 대소문자와 공백 차이는 같은 값으로 본다. */
function rank(lists: string[][]): RankItem[] {
  const counts = new Map<string, RankItem>()
  for (const list of lists) {
    const seen = new Set<string>()
    for (const raw of list) {
      const label = normalize(raw)
      const key = label.toLowerCase()
      if (!key || seen.has(key)) continue
      seen.add(key)
      const entry = counts.get(key)
      if (entry) entry.count++
      else counts.set(key, { label, count: 1 })
    }
  }
  return [...counts.values()].sort((a, b) => b.count - a.count || a.label.localeCompare(b.label))
}

/**
 * "control/adaptive-control" 처럼 적힌 연구 분야를 상위(control)별로 묶는다.
 * 슬래시가 없는 값은 하위 분야가 없는 상위 분야로 본다.
 */
function groupFields(lists: string[][]): FieldGroup[] {
  const groups = new Map<string, { papers: number; subs: string[][] }>()

  for (const list of lists) {
    const perTop = new Map<string, string[]>()
    for (const raw of list) {
      const [top, ...rest] = normalize(raw).split('/').map((part) => part.trim())
      const key = top.toLowerCase()
      if (!key) continue
      const subs = perTop.get(key) ?? []
      const sub = rest.filter(Boolean).join('/')
      if (sub) subs.push(sub)
      perTop.set(key, subs)
    }
    for (const [key, subs] of perTop) {
      const group = groups.get(key) ?? { papers: 0, subs: [] }
      group.papers++
      group.subs.push(subs)
      groups.set(key, group)
    }
  }

  return [...groups.entries()]
    .map(([key, group]) => ({
      key,
      label: topFieldLabel(key),
      count: group.papers,
      children: rank(group.subs),
    }))
    .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label))
}

export function computeStats(papers: Paper[]): DashboardStats {
  const byStatus: Record<ReadingStatus, number> = { unread: 0, reading: 0, completed: 0 }
  const typeCount = new Map<PubType, number>()

  for (const paper of papers) {
    byStatus[paper.reading.status]++
    typeCount.set(paper.pub_type, (typeCount.get(paper.pub_type) ?? 0) + 1)
  }

  return {
    total: papers.length,
    byStatus,
    byType: TYPE_ORDER.filter((type) => typeCount.has(type)).map((type) => ({
      type,
      count: typeCount.get(type)!,
    })),
    fields: groupFields(papers.map((p) => p.classification.research_fields)),
    venues: rank(papers.map((p) => [p.metadata.venue])),
    authors: rank(papers.map((p) => p.metadata.authors)),
  }
}

/** 축 눈금: 최댓값을 덮는 "깔끔한" 간격(1, 2, 5, 10…)으로 4~5개 이내. */
export function niceTicks(max: number): number[] {
  if (max <= 0) return [0, 1]
  let step = 1
  const unit = 10 ** Math.floor(Math.log10(max))
  for (const m of [1, 2, 5, 10]) {
    step = m * unit
    if (max / step <= 5) break
  }
  const ticks: number[] = []
  for (let v = 0; v < max + step; v += step) {
    ticks.push(v)
    if (v >= max) break
  }
  return ticks
}

// ---------------------------------------------------------------- 시간별 추이

/** 어떤 날짜를 기준으로 셀지: 내가 등록한 날(created), 마지막으로 고친 날(updated), 논문이 출판된 날(published) */
export type TrendBasis = 'created' | 'updated' | 'published'
export type TrendPeriod = 'year' | 'month' | 'week'

export const BASIS_LABEL: Record<TrendBasis, string> = {
  created: 'Created',
  updated: 'Updated',
  published: 'Published',
}
export const PERIOD_LABEL: Record<TrendPeriod, string> = {
  year: 'Year',
  month: 'Month',
  week: 'Week',
}
/** 한 화면에 그리는 최대 막대 수. 넘으면 가장 최근 구간만 보여준다. */
export const TREND_LIMIT: Record<TrendPeriod, number> = { year: 20, month: 24, week: 26 }

export interface TrendRow {
  /** 구간 번호 (연: 연도, 월: 연*12+월, 주: 월요일 기준 주 번호) */
  key: number
  /** 축에 쓰는 짧은 이름 */
  label: string
  /** 툴팁 제목 */
  title: string
  /** 월/주 축에서 연도가 바뀌는 막대 (축에 연도를 함께 적는다) */
  yearMark?: string
  total: number
  byType: Partial<Record<PubType, number>>
}

export interface Trend {
  rows: TrendRow[]
  /** 기준 날짜가 없거나 형식이 잘못되어 제외된 논문 수 */
  undated: number
  /** 표시 범위(최근 N구간) 밖이라 빠진 논문 수 */
  outOfRange: number
}

const DAY_MS = 86_400_000
const pad2 = (n: number) => String(n).padStart(2, '0')

/** YYYY-MM-DD 를 UTC 자정 시각으로. 시간대에 따라 날짜가 밀리지 않게 직접 파싱한다. */
function parseDate(value: string): number | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(value)
  if (!m) return null
  const time = Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]))
  return Number.isNaN(time) ? null : time
}

function basisDate(paper: Paper, basis: TrendBasis): string {
  if (basis === 'created') return paper.reading.created
  if (basis === 'updated') return paper.reading.updated
  return paper.metadata.date
}

function bucketOf(time: number, period: TrendPeriod): number {
  const d = new Date(time)
  if (period === 'year') return d.getUTCFullYear()
  if (period === 'month') return d.getUTCFullYear() * 12 + d.getUTCMonth()
  // 1970-01-01 은 목요일이다. +3 을 하면 월요일마다 주 번호가 바뀐다.
  return Math.floor((Math.floor(time / DAY_MS) + 3) / 7)
}

function describe(key: number, period: TrendPeriod): Pick<TrendRow, 'label' | 'title' | 'yearMark'> & { year: number } {
  if (period === 'year') return { label: String(key), title: String(key), year: key }
  if (period === 'month') {
    const year = Math.floor(key / 12)
    const month = pad2((key % 12) + 1)
    return { label: month, title: `${year}-${month}`, year }
  }
  const start = new Date((key * 7 - 3) * DAY_MS)
  const end = new Date((key * 7 + 3) * DAY_MS)
  const md = (d: Date) => `${pad2(d.getUTCMonth() + 1)}-${pad2(d.getUTCDate())}`
  return {
    label: md(start).replace('-', '/'),
    title: `${start.getUTCFullYear()}-${md(start)} ~ ${end.getUTCFullYear() === start.getUTCFullYear() ? md(end) : `${end.getUTCFullYear()}-${md(end)}`}`,
    year: start.getUTCFullYear(),
  }
}

/** 기준 날짜와 단위에 따라 논문 수를 출판 유형별로 센다. 비어 있는 구간도 0 으로 채운다. */
export function computeTrend(papers: Paper[], basis: TrendBasis, period: TrendPeriod): Trend {
  const buckets = new Map<number, { total: number; byType: Partial<Record<PubType, number>> }>()
  let undated = 0

  for (const paper of papers) {
    const time = parseDate(basisDate(paper, basis))
    if (time === null) {
      undated++
      continue
    }
    const key = bucketOf(time, period)
    const entry = buckets.get(key) ?? { total: 0, byType: {} }
    entry.total++
    entry.byType[paper.pub_type] = (entry.byType[paper.pub_type] ?? 0) + 1
    buckets.set(key, entry)
  }

  if (buckets.size === 0) return { rows: [], undated, outOfRange: 0 }

  const keys = [...buckets.keys()]
  const last = Math.max(...keys)
  const first = Math.max(Math.min(...keys), last - TREND_LIMIT[period] + 1)
  const outOfRange = keys.filter((key) => key < first).reduce((sum, key) => sum + buckets.get(key)!.total, 0)

  const rows: TrendRow[] = []
  let previousYear: number | null = null
  for (let key = first; key <= last; key++) {
    const { year, ...meta } = describe(key, period)
    const entry = buckets.get(key) ?? { total: 0, byType: {} }
    rows.push({
      key,
      ...meta,
      yearMark: period !== 'year' && year !== previousYear ? String(year) : undefined,
      ...entry,
    })
    previousYear = year
  }
  return { rows, undated, outOfRange }
}
