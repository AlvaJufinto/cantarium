import { useMemo } from 'react'
import { useI18n } from '../../i18n/useI18n'
import type { TranslationKey } from '../../i18n'
import { useChantBrowser } from '../../hooks/useChantBrowser'
import {
  buildFilterOptions,
  type ChantSort,
} from '../../services/chantService'
import type { Chant } from '../../types/gregobase'
import ChantList from './ChantList'
import EmptyState from '../ui/EmptyState'
import FilterPanel from '../ui/FilterPanel'
import Pagination from '../ui/Pagination'
import SearchBar from '../ui/SearchBar'

const SORT_OPTIONS: { value: ChantSort; labelKey: TranslationKey }[] = [
  { value: 'incipit', labelKey: 'browser.sort.incipit' },
  { value: 'mode', labelKey: 'browser.sort.mode' },
  { value: 'id-asc', labelKey: 'browser.sort.idAsc' },
  { value: 'id-desc', labelKey: 'browser.sort.idDesc' },
]

type RepertoireBrowserProps = {
  chants: Chant[]
  tagNames: Map<number, string>
  searchPlaceholder: string
}

export default function RepertoireBrowser({
  chants,
  tagNames,
  searchPlaceholder,
}: RepertoireBrowserProps) {
  const { t } = useI18n()
  const browser = useChantBrowser(chants, tagNames)
  const options = useMemo(
    () => buildFilterOptions(chants, tagNames),
    [chants, tagNames],
  )

  return (
    <div className="mt-8">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <SearchBar
          value={browser.query}
          onChange={browser.setQuery}
          onSubmit={browser.submitQuery}
          placeholder={searchPlaceholder}
          className="w-full lg:max-w-sm"
        />
        <label className="block lg:w-56">
          <span className="text-xs uppercase tracking-widest text-ink-muted">
            {t('browser.sortBy')}
          </span>
          <select
            value={browser.sort}
            onChange={(event) =>
              browser.setSort(event.target.value as ChantSort)
            }
            className="mt-1 w-full border border-line bg-white px-2 py-2 text-sm text-charcoal focus:border-gold focus:outline-none"
          >
            {SORT_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {t(option.labelKey)}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="mt-4">
        <FilterPanel
          filters={browser.filters}
          options={options}
          onChange={browser.setFilter}
          onClear={browser.clearAll}
        />
      </div>

      <p className="mt-6 text-sm text-ink-secondary">
        <span className="font-semibold text-charcoal">
          {browser.total.toLocaleString()}
        </span>{' '}
        {t('common.chants')}
      </p>

      <div className="mt-2">
        {browser.total === 0 ? (
          <EmptyState query={browser.query} onClear={browser.clearAll} />
        ) : (
          <>
            <ChantList chants={browser.chants} />
            <Pagination
              page={browser.page}
              totalPages={browser.totalPages}
              pageSize={browser.pageSize}
              total={browser.total}
              onPageChange={browser.setPage}
              onPageSizeChange={browser.setPageSize}
            />
          </>
        )}
      </div>
    </div>
  )
}
