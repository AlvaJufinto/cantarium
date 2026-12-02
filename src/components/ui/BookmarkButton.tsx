import { Bookmark } from 'lucide-react'
import { useBookmarks } from '../../hooks/useBookmarks'
import { useI18n } from '../../i18n/useI18n'

type BookmarkButtonProps = {
  chantId: number
  className?: string
}

export default function BookmarkButton({
  chantId,
  className = '',
}: BookmarkButtonProps) {
  const { t } = useI18n()
  const { addBookmark, isBookmarked, removeBookmark } = useBookmarks()
  const id = String(chantId)
  const bookmarked = isBookmarked(id)
  const label = bookmarked ? t('bookmark.remove') : t('bookmark.add')

  return (
    <button
      type="button"
      aria-label={label}
      aria-pressed={bookmarked}
      title={label}
      onClick={(event) => {
        event.preventDefault()
        event.stopPropagation()
        if (bookmarked) removeBookmark(id)
        else addBookmark(id)
      }}
      className={`inline-flex size-8 shrink-0 items-center justify-center border transition-colors ${
        bookmarked
          ? 'border-burgundy bg-burgundy text-white'
          : 'border-line bg-white text-ink-muted hover:border-burgundy hover:text-burgundy'
      } ${className}`}
    >
      <Bookmark className="size-4" fill={bookmarked ? 'currentColor' : 'none'} aria-hidden />
    </button>
  )
}
