import { ChevronDown, Search, X } from 'lucide-react'
import {
  STATUS_LABEL,
  TYPE_LABEL,
  EMPTY_FILTERS,
  hasActiveFilters,
  type ArchiveFilters,
  type FilterOptions,
} from '../../services/archiveView'

interface FilterSelectProps {
  label: string
  allLabel: string
  value: string
  options: { value: string; label: string }[]
  onChange: (value: string) => void
}

function FilterSelect({ label, allLabel, value, options, onChange }: FilterSelectProps) {
  return (
    <label className={`select${value ? ' select--active' : ''}`}>
      <select
        className="select__input"
        aria-label={label}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      >
        <option value="">{allLabel}</option>
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      <ChevronDown className="select__icon" size={14} aria-hidden="true" />
    </label>
  )
}

interface ArchiveToolBarProps {
  filters: ArchiveFilters
  options: FilterOptions
  onFiltersChange: (filters: ArchiveFilters) => void
  /** 현재 결과 수 / 전체 수 표시용 */
  resultCount: number
  totalCount: number
}

export function ArchiveToolBar({
  filters,
  options,
  onFiltersChange,
  resultCount,
  totalCount,
}: ArchiveToolBarProps) {
  const filtering = hasActiveFilters(filters)
  const update = (patch: Partial<ArchiveFilters>) => onFiltersChange({ ...filters, ...patch })

  return (
    <div className="toolbar">
      <label className="search">
        <Search size={16} aria-hidden="true" />
        <input
          type="search"
          className="search__input"
          placeholder="제목, 저자, 학회, 키워드 검색"
          value={filters.query}
          onChange={(event) => update({ query: event.target.value })}
          aria-label="Search papers"
        />
      </label>

      <FilterSelect
        label="Venue"
        allLabel="All venues"
        value={filters.venue}
        options={options.venues.map((venue) => ({ value: venue, label: venue }))}
        onChange={(venue) => update({ venue })}
      />
      <FilterSelect
        label="Published year"
        allLabel="All years"
        value={filters.year}
        options={options.years.map((year) => ({ value: year, label: year }))}
        onChange={(year) => update({ year })}
      />
      <FilterSelect
        label="Type"
        allLabel="All types"
        value={filters.type}
        options={options.types.map((type) => ({ value: type, label: TYPE_LABEL[type] }))}
        onChange={(type) => update({ type })}
      />
      <FilterSelect
        label="Status"
        allLabel="All statuses"
        value={filters.status}
        options={options.statuses.map((status) => ({ value: status, label: STATUS_LABEL[status] }))}
        onChange={(status) => update({ status })}
      />

      {filtering && (
        <button type="button" className="toolbar__reset" onClick={() => onFiltersChange(EMPTY_FILTERS)}>
          <X size={14} aria-hidden="true" />
          초기화
        </button>
      )}
      {filtering && (
        <span className="toolbar__count">
          {resultCount} / {totalCount}
        </span>
      )}
    </div>
  )
}
