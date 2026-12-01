import { useI18n } from '../../i18n/useI18n'

type EmptyStateProps = {
  query: string
  onClear: () => void
}

export default function EmptyState({ query, onClear }: EmptyStateProps) {
  const { t } = useI18n()
  const trimmed = query.trim()

  return (
    <div className="border border-line bg-white px-6 py-14 text-center">
      <p className="font-serif text-xl text-charcoal">
        {t('browser.emptyTitle')}
      </p>
      <p className="mt-2 text-sm text-ink-secondary">
        {trimmed
          ? t('browser.emptyQuery', { query: trimmed })
          : t('browser.emptyFilters')}
      </p>
      <button
        type="button"
        onClick={onClear}
        className="mt-5 border border-line px-4 py-2 text-sm transition-colors hover:border-burgundy hover:text-burgundy"
      >
        {t('browser.clear')}
      </button>
    </div>
  )
}
