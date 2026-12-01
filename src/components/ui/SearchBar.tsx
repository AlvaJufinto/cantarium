import { Search, X } from 'lucide-react'
import { useI18n } from '../../i18n/useI18n'

type SearchBarProps = {
  value: string
  onChange: (value: string) => void
  onSubmit?: (value: string) => void
  placeholder?: string
  size?: 'sm' | 'lg'
  className?: string
}

export default function SearchBar({
  value,
  onChange,
  onSubmit,
  placeholder,
  size = 'sm',
  className = '',
}: SearchBarProps) {
  const { t } = useI18n()
  const sizing =
    size === 'lg' ? 'h-12 gap-3 px-4 text-base' : 'h-10 gap-2 px-3 text-sm'

  return (
    <form
      role="search"
      onSubmit={(event) => {
        event.preventDefault()
        onSubmit?.(value)
      }}
      className={`flex items-center border border-line bg-white transition-colors focus-within:border-gold ${sizing} ${className}`}
    >
      <Search aria-hidden className="size-4 shrink-0 text-ink-muted" />
      <input
        type="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        aria-label={t('common.searchChants')}
        placeholder={placeholder ?? t('common.searchChants')}
        className="w-full bg-transparent text-charcoal placeholder:text-ink-muted focus:outline-none"
      />
      {value && (
        <button
          type="button"
          onClick={() => onChange('')}
          aria-label={t('common.clearSearch')}
          className="text-ink-muted transition-colors hover:text-burgundy"
        >
          <X aria-hidden className="size-4" />
        </button>
      )}
    </form>
  )
}
