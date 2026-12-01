import { useI18n } from '../../i18n/useI18n'
import type { TranslationKey } from '../../i18n'
import {
  OTHER_MODE,
  UNCLASSIFIED,
  UNSPECIFIED_VERSION,
  type ChantFilters,
  type ChantFilterKey,
  type FilterOption,
  type FilterOptions,
} from '../../services/chantService'

const FILTER_LABELS: Record<ChantFilterKey, TranslationKey> = {
  officePart: 'browser.filters.officePart',
  mode: 'browser.filters.mode',
  version: 'browser.filters.version',
  tag: 'browser.filters.tag',
  source: 'browser.filters.source',
}

const ALL_LABELS: Record<ChantFilterKey, TranslationKey> = {
  officePart: 'browser.filters.allOfficeParts',
  mode: 'browser.filters.allModes',
  version: 'browser.filters.allVersions',
  tag: 'browser.filters.allTags',
  source: 'browser.filters.allSources',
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
  const { t } = useI18n()
  const active = FILTER_ORDER.filter((key) => filters[key])

  const optionLabel = (key: ChantFilterKey, option: FilterOption) => {
    if (key === 'officePart' && option.value === UNCLASSIFIED) {
      return t('common.unclassified')
    }
    if (key === 'mode' && option.value === OTHER_MODE) {
      return t('common.unspecifiedOther')
    }
    if (key === 'version' && option.value === UNSPECIFIED_VERSION) {
      return t('common.unspecified')
    }
    if (key === 'tag' && option.label === `Tag #${option.value}`) {
      return t('common.tagNumber', { id: option.value })
    }
    return option.label
  }

  const labelFor = (key: ChantFilterKey, value: string) => {
    const option = options[key].find((item) => item.value === value)
    return option ? optionLabel(key, option) : value
  }

  return (
    <div className="space-y-3">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {FILTER_ORDER.map((key) => {
          if (options[key].length === 0) return null

          return (
            <label key={key} className="block">
              <span className="text-xs uppercase tracking-widest text-ink-muted">
                {t(FILTER_LABELS[key])}
              </span>
              <select
                value={filters[key]}
                onChange={(event) => onChange(key, event.target.value)}
                className="mt-1 w-full border border-line bg-white px-2 py-2 text-sm text-charcoal focus:border-gold focus:outline-none"
              >
                <option value="">{t(ALL_LABELS[key])}</option>
                {options[key].map((option) => (
                  <option key={option.value} value={option.value}>
                    {optionLabel(key, option)} ({option.count.toLocaleString()})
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
              {t(FILTER_LABELS[key])}: {labelFor(key, filters[key])}
              <span aria-hidden>×</span>
            </button>
          ))}
          <button
            type="button"
            onClick={onClear}
            className="text-xs text-burgundy hover:underline"
          >
            {t('browser.filters.clearAll')}
          </button>
        </div>
      )}
    </div>
  )
}
