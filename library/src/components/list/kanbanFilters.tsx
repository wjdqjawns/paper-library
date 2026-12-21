import { ChevronDown, Search, X } from 'lucide-react'
import { useCollapsed } from '../../hook/useCollapsed'
import {
  DATE_BASIS_LABEL,
  hasAnyFilter,
  hasDateRange,
  type DateBasis,
  type FacetKey,
  type FacetOption,
  type ListFilters,
  type ListSort,
  SORT_LABEL,
  SORT_OPTIONS,
} from '../../services/listView'
import { MonthBound } from './filterPanel'
import { FoldSection } from './foldSection'

interface KanbanFiltersProps {
  filters: ListFilters
  typeOptions: FacetOption[]
  venueOptions: FacetOption[]
  fieldOptions: FacetOption[]
  years: number[]
  sort: ListSort
  onSortChange: (sort: ListSort) => void
  onQueryChange: (query: string) => void
  onToggle: (facet: FacetKey, key: string) => void
  onDateChange: (patch: Partial<Pick<ListFilters, 'dateBasis' | 'from' | 'to'>>) => void
  onReset: () => void
}

function ChipGroup({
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
      className="kfilter__group"
      summary={selected.length > 0 ? `${selected.length} selected` : undefined}
    >
      {options.length === 0 ? (
        <span className="fpanel__none">없음</span>
      ) : (
        <ul className="chips chips--scroll kfilter__chips">
          {options.map((option) => {
            const on = selected.includes(option.key)
            return (
              <li key={option.key}>
                <button
                  type="button"
                  className={`chip${on ? ' chip--on' : ''}`}
                  aria-pressed={on}
                  onClick={() => onToggle(option.key)}
                >
                  {option.label}
                  <b>{option.count}</b>
                </button>
              </li>
            )
          })}
        </ul>
      )}
    </FoldSection>
  )
}

/** 칸반 위쪽 필터: 검색 + (유형, 학회/저널, 상위 연구 분야, 기간). 열기/접기 상태는 저장된다. */
export function KanbanFilters({
  filters,
  typeOptions,
  venueOptions,
  fieldOptions,
  years,
  sort,
  onSortChange,
  onQueryChange,
  onToggle,
  onDateChange,
  onReset,
}: KanbanFiltersProps) {
  const [closed, toggleClosed] = useCollapsed('kanban-filters')
  const count =
    filters.type.length + filters.venue.length + filters.field.length + (hasDateRange(filters) ? 1 : 0)

  return (
    <div className="kfilter card">
      {/* 이 줄만 항상 보인다. 누르면 검색창과 필터 전체가 접힌다. */}
      <div className="kfilter__bar">
        <button
          type="button"
          className="kfilter__toggle"
          aria-expanded={!closed}
          aria-controls="kanban-filter-body"
          onClick={toggleClosed}
        >
          <ChevronDown
            size={16}
            aria-hidden="true"
            className={`card__chevron${closed ? ' card__chevron--closed' : ''}`}
          />
          <span className="card__title">Sort &amp; Filters</span>
          {count > 0 && <span className="card__selected">{count} selected</span>}
          {filters.query.trim() && <span className="card__selected">“{filters.query.trim()}”</span>}
        </button>
        <button type="button" className="text-button" disabled={!hasAnyFilter(filters)} onClick={onReset}>
          <X size={14} aria-hidden="true" />
          Reset
        </button>
      </div>

      <div id="kanban-filter-body" className="kfilter__all" hidden={closed}>
        <span className="fpanel__search kfilter__search">
          <Search size={14} aria-hidden="true" />
          <input
            type="search"
            placeholder="Title, author, venue, topic"
            aria-label="Search"
            value={filters.query}
            onChange={(event) => onQueryChange(event.target.value)}
          />
        </span>

      <div className="kfilter__body">
        <ChipGroup id="kanban-type" title="Paper Type" options={typeOptions} selected={filters.type} onToggle={(k) => onToggle('type', k)} />
        <ChipGroup id="kanban-venue" title="Venue" options={venueOptions} selected={filters.venue} onToggle={(k) => onToggle('venue', k)} />
        <ChipGroup
          id="kanban-field"
          title="Research Field"
          options={fieldOptions}
          selected={filters.field}
          onToggle={(k) => onToggle('field', k)}
        />
        <div className="kfilter__stack">
        <FoldSection
          id="kanban-date"
          title="Date Range"
          className="kfilter__group kfilter__dates"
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
        <FoldSection id="kanban-sort" title="Sort" className="kfilter__group" summary={SORT_LABEL[sort]}>
          <select
            aria-label="Sort"
            className="select__input"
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
        </div>
      </div>
      </div>
    </div>
  )
}
