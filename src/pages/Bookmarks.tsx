import { useMemo } from 'react'
import { Link } from 'react-router'
import ChantCard from '../components/catalogue/ChantCard'
import { ErrorState, LoadingState } from '../components/ui/DatasetStatus'
import PageContainer from '../components/ui/PageContainer'
import SectionHeading from '../components/ui/SectionHeading'
import { useBookmarks } from '../hooks/useBookmarks'
import { useChantDataset } from '../hooks/useChantDataset'
import { useI18n } from '../i18n/useI18n'
import { getChantById } from '../services/chantService'
import type { Bookmark } from '../types/bookmark'
import type { Chant } from '../types/gregobase'

export default function Bookmarks() {
  const { t } = useI18n()
  const { dataset, error } = useChantDataset()
  const { bookmarks, removeBookmark } = useBookmarks()

  const { resolved, missing } = useMemo(() => {
    const resolved: { bookmark: Bookmark; chant: Chant }[] = []
    const missing: Bookmark[] = []
    if (!dataset) return { resolved, missing }

    for (const bookmark of bookmarks) {
      const chant = getChantById(dataset, Number(bookmark.chantId))
      if (chant) resolved.push({ bookmark, chant })
      else missing.push(bookmark)
    }
    return { resolved, missing }
  }, [bookmarks, dataset])

  if (error) return <ErrorState />
  if (!dataset) return <LoadingState />

  return (
    <PageContainer className="py-12 lg:py-16">
      <SectionHeading
        level="h1"
        eyebrow={t('bookmarks.eyebrow')}
        title={t('bookmarks.title')}
        description={t('bookmarks.description')}
      />

      {bookmarks.length === 0 ? (
        <div className="mt-8 border border-line bg-white px-6 py-14 text-center">
          <p className="font-serif text-xl text-charcoal">
            {t('bookmarks.emptyTitle')}
          </p>
          <p className="mt-2 text-sm text-ink-secondary">
            {t('bookmarks.emptyMessage')}
          </p>
          <Link
            to="/mass-chants"
            className="mt-5 inline-block bg-burgundy px-4 py-2 text-sm text-white transition-colors hover:bg-burgundy-dark"
          >
            {t('common.browseRepertoire')}
          </Link>
        </div>
      ) : (
        <>
          <p className="mt-6 text-sm text-ink-secondary">
            <span className="font-semibold text-charcoal">
              {resolved.length.toLocaleString()}
            </span>{' '}
            {t('common.chants')}
          </p>

          {missing.length > 0 && (
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border border-line bg-white px-4 py-3 text-sm text-ink-secondary">
              <span>{t('bookmarks.missing', { count: missing.length })}</span>
              <button
                type="button"
                onClick={() =>
                  missing.forEach((bookmark) => removeBookmark(bookmark.chantId))
                }
                className="text-burgundy hover:underline"
              >
                {t('bookmarks.removeMissing')}
              </button>
            </div>
          )}

          <div className="mt-6 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {resolved.map(({ bookmark, chant }) => (
              <ChantCard key={bookmark.chantId} chant={chant} />
            ))}
          </div>
        </>
      )}
    </PageContainer>
  )
}
