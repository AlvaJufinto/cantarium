type EmptyStateProps = {
  query: string
  onClear: () => void
}

export default function EmptyState({ query, onClear }: EmptyStateProps) {
  const trimmed = query.trim()

  return (
    <div className="border border-line bg-white px-6 py-14 text-center">
      <p className="font-serif text-xl text-charcoal">No chants found</p>
      <p className="mt-2 text-sm text-ink-secondary">
        {trimmed
          ? `Nothing matches “${trimmed}” with the current filters.`
          : 'No chants match the current filters.'}
      </p>
      <button
        type="button"
        onClick={onClear}
        className="mt-5 border border-line px-4 py-2 text-sm transition-colors hover:border-burgundy hover:text-burgundy"
      >
        Clear search and filters
      </button>
    </div>
  )
}
