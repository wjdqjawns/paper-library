import type { Paper, PubType, ReadingStatus } from '../types/paper'
import { displayTitle } from './papers'

export const TYPE_LABEL: Record<PubType, string> = {
  journal: 'Journal',
  conference: 'Conference',
  korean: 'Korean',
  preprint: 'Preprint',
  workshop: 'Workshop',
  presentation: 'Presentation',
  technical_report: 'Tech Report',
  thesis: 'Thesis',
}

export const STATUS_LABEL: Record<ReadingStatus, string> = {
  unread: 'Unread',
  reading: 'Reading',
  completed: 'Completed',
}

// 상태 정렬은 알파벳이 아니라 읽기 진행 순서를 따른다.
const STATUS_ORDER: ReadingStatus[] = ['unread', 'reading', 'completed']

// ---------------------------------------------------------------- 표시용 값

/** 첫 번째 저자. 공저자가 더 있으면 "et al." 을 붙인다 (전체 저자는 셀 툴팁으로 보여준다). */
export function firstAuthor(paper: Paper): string {
  const { authors } = paper.metadata
  if (authors.length === 0) return '-'
  return authors.length > 1 ? `${authors[0]} et al.` : authors[0]
}

/** 연도 문자열. 날짜가 없으면 빈 문자열 */
export function paperYear(paper: Paper): string {
  const match = /^(\d{4})/.exec(paper.metadata.date)
  return match ? match[1] : ''
}

// ---------------------------------------------------------------- 필터

/** 빈 문자열('')은 "전체"를 뜻한다. */
export interface ArchiveFilters {
  query: string
  venue: string
  year: string
  type: string
  status: string
}

export const EMPTY_FILTERS: ArchiveFilters = { query: '', venue: '', year: '', type: '', status: '' }

export function hasActiveFilters(filters: ArchiveFilters): boolean {
  return Object.values(filters).some((value) => value.trim() !== '')
}

function matchesQuery(paper: Paper, query: string): boolean {
  const haystack = [
    paper.id,
    displayTitle(paper),
    paper.metadata.venue,
    paper.metadata.date,
    ...paper.metadata.authors,
    ...paper.metadata.keywords,
  ]
    .join('\n')
    .toLowerCase()
  return query
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean)
    .every((term) => haystack.includes(term))
}

export function filterPapers(papers: Paper[], filters: ArchiveFilters): Paper[] {
  return papers.filter(
    (paper) =>
      (!filters.venue || paper.metadata.venue === filters.venue) &&
      (!filters.year || paperYear(paper) === filters.year) &&
      (!filters.type || paper.pub_type === filters.type) &&
      (!filters.status || paper.reading.status === filters.status) &&
      (!filters.query.trim() || matchesQuery(paper, filters.query)),
  )
}

export interface FilterOptions {
  venues: string[]
  years: string[]
  types: PubType[]
  statuses: ReadingStatus[]
}

/** 실제 데이터에 존재하는 값만 선택지로 만든다. */
export function getFilterOptions(papers: Paper[]): FilterOptions {
  const venues = new Set<string>()
  const years = new Set<string>()
  const types = new Set<PubType>()
  const statuses = new Set<ReadingStatus>()
  for (const paper of papers) {
    if (paper.metadata.venue) venues.add(paper.metadata.venue)
    if (paperYear(paper)) years.add(paperYear(paper))
    types.add(paper.pub_type)
    statuses.add(paper.reading.status)
  }
  return {
    venues: [...venues].sort((a, b) => a.localeCompare(b, 'en', { sensitivity: 'base' })),
    years: [...years].sort((a, b) => Number(b) - Number(a)),
    types: [...types].sort((a, b) => TYPE_LABEL[a].localeCompare(TYPE_LABEL[b])),
    statuses: STATUS_ORDER.filter((status) => statuses.has(status)),
  }
}

// ---------------------------------------------------------------- 정렬

export type SortKey = 'title' | 'venue' | 'year' | 'created' | 'updated' | 'type' | 'status'
export type SortDirection = 'asc' | 'desc'
export interface SortState {
  key: SortKey
  direction: SortDirection
}

/** 같은 열을 누를 때마다 오름차순 -> 내림차순 -> 정렬 해제 순으로 바뀐다. */
export function nextSort(current: SortState | null, key: SortKey): SortState | null {
  if (!current || current.key !== key) return { key, direction: 'asc' }
  return current.direction === 'asc' ? { key, direction: 'desc' } : null
}

function dateValue(iso: string): number | null {
  const time = Date.parse(iso)
  return Number.isNaN(time) ? null : time
}

function sortValue(paper: Paper, key: SortKey): string | number | null {
  switch (key) {
    case 'title':
      return displayTitle(paper)
    case 'venue':
      return paper.metadata.venue || null
    case 'year':
      return paperYear(paper) ? Number(paperYear(paper)) : null
    case 'created':
      return dateValue(paper.reading.created)
    case 'updated':
      return dateValue(paper.reading.updated)
    case 'type':
      return TYPE_LABEL[paper.pub_type]
    case 'status':
      return STATUS_ORDER.indexOf(paper.reading.status)
  }
}

export function sortPapers(papers: Paper[], sort: SortState | null): Paper[] {
  if (!sort) return papers
  const sign = sort.direction === 'asc' ? 1 : -1
  return [...papers].sort((a, b) => {
    const x = sortValue(a, sort.key)
    const y = sortValue(b, sort.key)
    // 값이 없는 항목은 방향과 무관하게 맨 뒤로 보낸다.
    if (x === null || y === null) return x === y ? 0 : x === null ? 1 : -1
    if (typeof x === 'number' && typeof y === 'number') return (x - y) * sign
    return String(x).localeCompare(String(y), 'en', { numeric: true, sensitivity: 'base' }) * sign
  })
}
