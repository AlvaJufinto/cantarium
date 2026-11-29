import type {
  ChantFilters,
  ChantFilterKey,
  FilterOptions,
} from '../../services/chantService'

const FILTER_LABELS: Record<ChantFilterKey, string> = {
  officePart: 'Chant type',
  mode: 'Mode',
  version: 'Version',
  tag: 'Tag',
  source: 'Source',
}

const ALL_LABELS: Record<ChantFilterKey, string> = {
  officePart: 'All chant types',
  mode: 'All modes',
  version: 'All versions',
  tag: 'All tags',
  source: 'All sources',
}

const FILTER_ORDER: ChantFilterKey[] = [
  'officePart',
  'mode',
  'version',
  'tag',
  'source',
]

type FilterPanelProps = {
  filters: ChantFilters
  options: FilterOptions
  onChange: (key: ChantFilterKey, value: string) => void
  onClear: () => void
}

export default function FilterPanel({
  filters,
  options,
  onChange,
  onClear,
}: FilterPanelProps) {
  const active = FILTER_ORDER.filter((key) => filters[key])

  const labelFor = (key: ChantFilterKey, value: string) =>
    options[key].find((option) => option.value === value)?.label ?? value

  return (
    <div className="space-y-3">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {FILTER_ORDER.map((key) => {
          if (options[key].length === 0) return null

          return (
            <label key={key} className="block">
              <span className="text-xs uppercase tracking-widest text-ink-muted">
                {FILTER_LABELS[key]}
              </span>
              <select
                value={filters[key]}
                onChange={(event) => onChange(key, event.target.value)}
                className="mt-1 w-full border border-line bg-white px-2 py-2 text-sm text-charcoal focus:border-gold focus:outline-none"
              >
                <option value="">{ALL_LABELS[key]}</option>
                {options[key].map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label} ({option.count.toLocaleString()})
                  </option>
                ))}
              </select>
            </label>
          )
        })}
      </div>

      {active.length > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          {active.map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => onChange(key, '')}
              className="inline-flex items-center gap-1.5 border border-line bg-white px-2 py-1 text-xs text-ink-secondary transition-colors hover:border-burgundy hover:text-burgundy"
            >
              {FILTER_LABELS[key]}: {labelFor(key, filters[key])}
              <span aria-hidden>×</span>
            </button>
          ))}
          <button
            type="button"
            onClick={onClear}
            className="text-xs text-burgundy hover:underline"
          >
            Clear all filters
          </button>
        </div>
      )}
    </div>
  )
}
