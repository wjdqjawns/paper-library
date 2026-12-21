import { Check, Search, X } from 'lucide-react'
import { FoldSection } from './foldSection'
import {
  DATE_BASIS_LABEL,
  FACETS,
  FACET_TITLE,
  SORT_LABEL,
  SORT_OPTIONS,
  hasDateRange,
  labelOf,
  type DateBasis,
  type FacetKey,
  type FacetOption,
  type LabelBook,
  type ListFilters,
  type ListSort,
} from '../../services/listView'

interface FilterPanelProps {
  filters: ListFilters
  typeOptions: FacetOption[]
  statusOptions: FacetOption[]
  book: LabelBook
  sort: ListSort
  years: number[]
  onDateChange: (patch: Partial<Pick<ListFilters, 'dateBasis' | 'from' | 'to'>>) => void
  onSortChange: (sort: ListSort) => void
  onQueryChange: (query: string) => void
  onToggle: (facet: FacetKey, key: string) => void
  onReset: () => void
  hasFilter: boolean
}

function CheckList({
  id,
  title,
  options,
  selected,
  onToggle,
}: {
  id: string
  title: string
  options: FacetOption[]
  selected: string[]
  onToggle: (key: string) => void
}) {
  return (
    <FoldSection
      id={id}
      title={title}
      className="fpanel__group"
      summary={selected.length > 0 ? `${selected.length} selected` : undefined}
    >
      {options.map((option) => {
        const on = selected.includes(option.key)
        return (
          <button
            key={option.key}
            type="button"
            role="checkbox"
            aria-checked={on}
            className={`fpanel__option${on ? ' fpanel__option--on' : ''}${
              option.count === 0 && !on ? ' fpanel__option--empty' : ''
            }`}
            onClick={() => onToggle(option.key)}
          >
            <span className="fpanel__check" aria-hidden="true">
              {on && <Check size={12} />}
            </span>
            <span className="fpanel__name">{option.label}</span>
            <b>{option.count}</b>
          </button>
        )
      })}
    </FoldSection>
  )
}

const MONTHS = Array.from({ length: 12 }, (_, i) => i + 1)

/** 'YYYY' 또는 'YYYY-MM' 한쪽 끝(시작/끝)을 년 + 월 선택으로 편집한다. */
export function MonthBound({
  label,
  value,
  years,
  onChange,
}: {
  label: string
  value: string
  years: number[]
  onChange: (value: string) => void
}) {
  const [year, month] = value.split('-')
  // 선택된 연도가 기준을 바꾼 뒤 목록에 없어도 계속 보이게 한다.
  const yearList = year && !years.includes(Number(year)) ? [...years, Number(year)].sort() : years
  return (
    <div className="fpanel__bound">
      <span className="fpanel__boundlabel">{label}</span>
      <select
        className="select__input fpanel__select"
        aria-label={`${label} year`}
        value={year ?? ''}
        onChange={(event) => onChange(event.target.value ? `${event.target.value}${month ? `-${month}` : ''}` : '')}
      >
        <option value="">Year</option>
        {yearList.map((y) => (
          <option key={y} value={y}>
            {y}
          </option>
        ))}
      </select>
      <select
        className="select__input fpanel__select"
        aria-label={`${label} month`}
        value={month ?? ''}
        disabled={!year}
        onChange={(event) => onChange(event.target.value ? `${year}-${event.target.value}` : (year ?? ''))}
      >
        <option value="">Month</option>
        {MONTHS.map((m) => (
          <option key={m} value={String(m).padStart(2, '0')}>
            {m}
          </option>
        ))}
      </select>
    </div>
  )
}

/** 왼쪽 필터: 검색, 유형, 읽기 상태, 정렬, 적용 중인 필터 */
export function FilterPanel({
  filters,
  typeOptions,
  statusOptions,
  book,
  sort,
  years,
  onDateChange,
  onSortChange,
  onQueryChange,
  onToggle,
  onReset,
  hasFilter,
}: FilterPanelProps) {
  const active = FACETS.flatMap((facet) =>
    filters[facet].map((key) => ({ facet, key, label: labelOf(book, facet, key) })),
  )

  const rangeText = hasDateRange(filters)
    ? `${filters.from.replace('-', '.') || '…'} ~ ${filters.to.replace('-', '.') || '…'}`
    : ''

  return (
    <aside className="fpanel card" aria-label="Filters">
      <label className="fpanel__group">
        <span className="fpanel__label">Search</span>
        <span className="fpanel__search">
          <Search size={14} aria-hidden="true" />
          <input
            type="search"
            placeholder="Title, author, venue, topic"
            value={filters.query}
            onChange={(event) => onQueryChange(event.target.value)}
          />
        </span>
      </label>

      <CheckList
        id="list-type"
        title="Paper Type"
        options={typeOptions}
        selected={filters.type}
        onToggle={(key) => onToggle('type', key)}
      />
      <CheckList
        id="list-status"
        title="Reading Status"
        options={statusOptions}
        selected={filters.status}
        onToggle={(key) => onToggle('status', key)}
      />

      <FoldSection
        id="list-date"
        title="Date Range"
        className="fpanel__group"
        summary={hasDateRange(filters) ? 'on' : undefined}
      >
        <div className="segmented fpanel__basis" role="group" aria-label="Date basis">
          {(Object.keys(DATE_BASIS_LABEL) as DateBasis[]).map((basis) => (
            <button
              key={basis}
              type="button"
              className={`segmented__option${filters.dateBasis === basis ? ' segmented__option--active' : ''}`}
              aria-pressed={filters.dateBasis === basis}
              onClick={() => onDateChange({ dateBasis: basis })}
            >
              {DATE_BASIS_LABEL[basis]}
            </button>
          ))}
        </div>
        <MonthBound label="From" value={filters.from} years={years} onChange={(from) => onDateChange({ from })} />
        <MonthBound label="To" value={filters.to} years={years} onChange={(to) => onDateChange({ to })} />
      </FoldSection>

      <FoldSection id="list-sort" title="Sort" className="fpanel__group" summary={SORT_LABEL[sort]}>
        <select
          aria-label="Sort"
          className="select__input fpanel__select"
          value={sort}
          onChange={(event) => onSortChange(event.target.value as ListSort)}
        >
          {SORT_OPTIONS.map((option) => (
            <option key={option} value={option}>
              {SORT_LABEL[option]}
            </option>
          ))}
        </select>
      </FoldSection>

      <div className="fpanel__group">
        <span className="fpanel__label">Active Filters</span>
        {active.length === 0 && !rangeText ? (
          <span className="fpanel__none">All papers</span>
        ) : (
          <ul className="fpanel__chips">
            {rangeText && (
              <li>
                <button
                  type="button"
                  className="chip chip--on"
                  title="기간 필터 해제"
                  onClick={() => onDateChange({ from: '', to: '' })}
                >
                  <span className="chip__facet">{DATE_BASIS_LABEL[filters.dateBasis]}</span>
                  {rangeText}
                  <X size={12} aria-hidden="true" />
                </button>
              </li>
            )}
            {active.map(({ facet, key, label }) => (
              <li key={`${facet}:${key}`}>
                <button
                  type="button"
                  className="chip chip--on"
                  title={`${FACET_TITLE[facet]} 필터 해제`}
                  onClick={() => onToggle(facet, key)}
                >
                  <span className="chip__facet">{FACET_TITLE[facet]}</span>
                  {label}
                  <X size={12} aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
        )}
        <button type="button" className="fpanel__reset" disabled={!hasFilter} onClick={onReset}>
          Reset
        </button>
      </div>
    </aside>
  )
}
