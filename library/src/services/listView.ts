import { topFieldLabel } from '../config/researchFields'
import type { Paper } from '../types/paper'
import { EMPTY_FILTERS, filterPapers, paperYear } from './archiveView'
import { displayTitle } from './papers'

/**
 * List View 의 필터.
 *  - 같은 항목 안에서는 OR (저자 A 또는 B), 서로 다른 항목끼리는 AND (저자 A 이면서 분야 X).
 *  - 모든 값은 소문자/공백 정리된 키로 다룬다.
 */
export type FacetKey = 'type' | 'status' | 'venue' | 'author' | 'field' | 'method' | 'application'

export const FACETS: FacetKey[] = ['type', 'status', 'venue', 'author', 'field', 'method', 'application']

/** 기간 필터의 기준 날짜: 내가 등록한 날 / 마지막으로 고친 날 / 논문 출판일 */
export type DateBasis = 'created' | 'updated' | 'published'

export const DATE_BASIS_LABEL: Record<DateBasis, string> = {
  created: 'Created',
  updated: 'Updated',
  published: 'Published',
}

export type ListFilters = {
  query: string
  dateBasis: DateBasis
  /** 'YYYY' 또는 'YYYY-MM'. 비어 있으면 시작(끝) 제한 없음. 연도만 있으면 시작은 1월, 끝은 12월로 본다. */
  from: string
  to: string
} & Record<FacetKey, string[]>

export const EMPTY_LIST_FILTERS: ListFilters = {
  query: '',
  dateBasis: 'created',
  from: '',
  to: '',
  type: [],
  status: [],
  venue: [],
  author: [],
  field: [],
  method: [],
  application: [],
}

export const FACET_TITLE: Record<FacetKey, string> = {
  type: 'Type',
  status: 'Status',
  venue: 'Venue',
  author: 'Author',
  field: 'Field',
  method: 'Method',
  application: 'Application',
}

/** "control/mpc" 처럼 상위/하위로 적는 항목. 상위만 골라도(control) 그 아래 전체가 걸린다. */
const HIERARCHICAL: Record<FacetKey, boolean> = {
  type: false,
  status: false,
  venue: false,
  author: false,
  field: true,
  method: true,
  application: false,
}

const clean = (value: string) => value.trim().replace(/\s+/g, ' ')
export const toKey = (value: string) => clean(value).toLowerCase()

/** 논문이 해당 항목에서 가지는 값들 (키 형태) */
export function valuesOf(paper: Paper, facet: FacetKey): string[] {
  let raw: string[]
  switch (facet) {
    case 'type':
      raw = [paper.pub_type]
      break
    case 'status':
      raw = [paper.reading.status]
      break
    case 'venue':
      raw = [paper.metadata.venue]
      break
    case 'author':
      raw = paper.metadata.authors
      break
    case 'field':
      raw = paper.classification.research_fields
      break
    case 'method':
      raw = paper.classification.methods
      break
    case 'application':
      raw = paper.classification.applications
      break
  }
  return [...new Set(raw.map(toKey).filter(Boolean))]
}

function matchesFacet(paper: Paper, facet: FacetKey, selected: string[]): boolean {
  if (selected.length === 0) return true
  const values = valuesOf(paper, facet)
  const hierarchical = HIERARCHICAL[facet]
  return values.some((value) =>
    selected.some((s) => value === s || (hierarchical && value.startsWith(`${s}/`))),
  )
}

/** skip 로 지정한 항목의 필터는 적용하지 않는다 (그 항목의 선택지 개수를 셀 때 사용). */
export function applyFilters(papers: Paper[], filters: ListFilters, skip?: FacetKey): Paper[] {
  const searched = filters.query.trim()
    ? filterPapers(papers, { ...EMPTY_FILTERS, query: filters.query })
    : papers
  return searched.filter((paper) =>
    inDateRange(paper, filters) &&
    FACETS.every((facet) => facet === skip || matchesFacet(paper, facet, filters[facet])),
  )
}

/** 기준 날짜의 'YYYY-MM' (날짜가 없거나 형식이 틀리면 null) */
export function monthOf(paper: Paper, basis: DateBasis): string | null {
  const raw =
    basis === 'created' ? paper.reading.created : basis === 'updated' ? paper.reading.updated : paper.metadata.date
  const match = /^(\d{4})-(\d{2})/.exec(raw ?? '')
  return match ? `${match[1]}-${match[2]}` : null
}

const boundFrom = (value: string) => (value.length === 4 ? `${value}-01` : value)
const boundTo = (value: string) => (value.length === 4 ? `${value}-12` : value)

export const hasDateRange = (filters: ListFilters) => filters.from !== '' || filters.to !== ''

function inDateRange(paper: Paper, filters: ListFilters): boolean {
  if (!hasDateRange(filters)) return true
  const month = monthOf(paper, filters.dateBasis)
  if (!month) return false // 기간을 걸면 날짜 없는 논문은 제외한다
  if (filters.from && month < boundFrom(filters.from)) return false
  if (filters.to && month > boundTo(filters.to)) return false
  return true
}

/** 기준 날짜에 등장하는 연도 목록 (기간 선택지용, 오름차순) */
export function yearsOf(papers: Paper[], basis: DateBasis): number[] {
  const years = new Set<number>()
  for (const paper of papers) {
    const month = monthOf(paper, basis)
    if (month) years.add(Number(month.slice(0, 4)))
  }
  return [...years].sort((a, b) => a - b)
}

export function hasAnyFilter(filters: ListFilters): boolean {
  return (
    filters.query.trim() !== '' ||
    hasDateRange(filters) ||
    FACETS.some((facet) => filters[facet].length > 0)
  )
}

export function toggleValue(filters: ListFilters, facet: FacetKey, key: string): ListFilters {
  const current = filters[facet]
  return {
    ...filters,
    [facet]: current.includes(key) ? current.filter((k) => k !== key) : [...current, key],
  }
}

// ---------------------------------------------------------------- 선택지 만들기

export interface FacetOption {
  key: string
  label: string
  count: number
}

export interface FacetGroup extends FacetOption {
  children: FacetOption[]
}

/** 데이터에 나온 모양 그대로의 이름. 처음 본 표기를 쓴다. */
export type LabelBook = Record<FacetKey, Map<string, string>>

export function buildLabelBook(papers: Paper[]): LabelBook {
  const book = Object.fromEntries(FACETS.map((facet) => [facet, new Map<string, string>()])) as LabelBook
  const rawValues = (paper: Paper, facet: FacetKey): string[] => {
    switch (facet) {
      case 'type':
        return [paper.pub_type]
      case 'status':
        return [paper.reading.status]
      case 'venue':
        return [paper.metadata.venue]
      case 'author':
        return paper.metadata.authors
      case 'field':
        return paper.classification.research_fields
      case 'method':
        return paper.classification.methods
      case 'application':
        return paper.classification.applications
    }
  }
  for (const paper of papers) {
    for (const facet of FACETS) {
      for (const raw of rawValues(paper, facet)) {
        const text = clean(raw)
        const key = text.toLowerCase()
        if (key && !book[facet].has(key)) book[facet].set(key, text)
      }
    }
  }
  return book
}

/** 키를 화면에 쓸 이름으로. 하위 분야는 "상위 / 하위" 로 적는다. */
export function labelOf(book: LabelBook, facet: FacetKey, key: string): string {
  if (!HIERARCHICAL[facet]) return book[facet].get(key) ?? key
  const [top, ...rest] = key.split('/')
  if (rest.length === 0) return topFieldLabel(top)
  const original = book[facet].get(key)?.split('/').slice(1).join('/') ?? rest.join('/')
  return `${topFieldLabel(top)} / ${original}`
}

/** 평평한 항목(저자, 학회, 응용 분야…)의 선택지. 많은 순으로 정렬하고, 선택된 값은 0편이어도 남긴다. */
export function flatOptions(
  papers: Paper[],
  facet: FacetKey,
  selected: string[],
  book: LabelBook,
): FacetOption[] {
  const counts = new Map<string, number>()
  for (const paper of papers) {
    for (const key of valuesOf(paper, facet)) counts.set(key, (counts.get(key) ?? 0) + 1)
  }
  for (const key of selected) if (!counts.has(key)) counts.set(key, 0)
  return [...counts.entries()]
    .map(([key, count]) => ({ key, label: book[facet].get(key) ?? key, count }))
    .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label))
}

/** 상위/하위 항목(연구 분야, 방법)의 선택지. 상위별로 묶고, 논문은 상위당 한 번만 센다. */
export function groupedOptions(
  papers: Paper[],
  facet: FacetKey,
  selected: string[],
  book: LabelBook,
): FacetGroup[] {
  const groups = new Map<string, { papers: number; subs: Map<string, number> }>()
  const ensure = (top: string) => {
    const existing = groups.get(top)
    if (existing) return existing
    const created = { papers: 0, subs: new Map<string, number>() }
    groups.set(top, created)
    return created
  }

  for (const paper of papers) {
    const tops = new Set<string>()
    for (const key of valuesOf(paper, facet)) {
      const top = key.split('/')[0]
      tops.add(top)
      if (key.includes('/')) {
        const group = ensure(top)
        group.subs.set(key, (group.subs.get(key) ?? 0) + 1)
      }
    }
    for (const top of tops) ensure(top).papers++
  }
  // 선택한 값은 지금 조건에서 0편이어도 목록에 남겨 해제할 수 있게 한다.
  for (const key of selected) {
    const group = ensure(key.split('/')[0])
    if (key.includes('/') && !group.subs.has(key)) group.subs.set(key, 0)
  }

  const subLabel = (key: string) => {
    const original = book[facet].get(key)
    return (original ?? key).split('/').slice(1).join('/')
  }

  return [...groups.entries()]
    .map(([top, group]) => ({
      key: top,
      label: topFieldLabel(top),
      count: group.papers,
      children: [...group.subs.entries()]
        .map(([key, count]) => ({ key, label: subLabel(key), count }))
        .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label)),
    }))
    .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label))
}

// ---------------------------------------------------------------- 정렬

export type SortKey = 'created' | 'updated' | 'published'
export type ListSort = `${SortKey}-${'desc' | 'asc'}` | 'title-asc' | 'title-desc'

const SORT_KEY_LABEL: Record<SortKey, string> = { created: 'Created', updated: 'Updated', published: 'Published' }

/** 선택 목록에 나오는 순서: 날짜 기준(최신/오래된 순) → 제목 */
export const SORT_OPTIONS: ListSort[] = [
  'published-desc',
  'published-asc',
  'created-desc',
  'created-asc',
  'updated-desc',
  'updated-asc',
  'title-asc',
  'title-desc',
]

export const SORT_LABEL: Record<ListSort, string> = {
  'published-desc': `${SORT_KEY_LABEL.published} · newest first`,
  'published-asc': `${SORT_KEY_LABEL.published} · oldest first`,
  'created-desc': `${SORT_KEY_LABEL.created} · newest first`,
  'created-asc': `${SORT_KEY_LABEL.created} · oldest first`,
  'updated-desc': `${SORT_KEY_LABEL.updated} · newest first`,
  'updated-asc': `${SORT_KEY_LABEL.updated} · oldest first`,
  'title-asc': 'Title · A to Z',
  'title-desc': 'Title · Z to A',
}

const dateOf = (paper: Paper, key: SortKey) =>
  key === 'created' ? paper.reading.created : key === 'updated' ? paper.reading.updated : paper.metadata.date

/** 날짜가 없는 논문은 방향과 상관없이 맨 뒤로 보낸다. */
export function sortList(papers: Paper[], sort: ListSort): Paper[] {
  const [key, direction] = sort.split('-') as [SortKey | 'title', 'asc' | 'desc']
  return [...papers].sort((a, b) => {
    if (key === 'title') {
      const order = displayTitle(a).localeCompare(displayTitle(b))
      return direction === 'asc' ? order : -order
    }
    const da = dateOf(a, key)
    const db = dateOf(b, key)
    if (!da && !db) return 0
    if (!da) return 1
    if (!db) return -1
    return direction === 'asc' ? da.localeCompare(db) : db.localeCompare(da)
  })
}

export { paperYear }
