import { Link, useParams } from 'react-router'
import ChantMetadata from '../components/catalogue/ChantMetadata'
import ChantSourceList from '../components/catalogue/ChantSourceList'
import ChantTagList from '../components/catalogue/ChantTagList'
import GabcDisplay from '../components/notation/GabcDisplay'
import BookmarkButton from '../components/ui/BookmarkButton'
import { ErrorState, LoadingState } from '../components/ui/DatasetStatus'
import ModeBadge from '../components/ui/ModeBadge'
import PageContainer from '../components/ui/PageContainer'
import { useChantDataset } from '../hooks/useChantDataset'
import { useI18n } from '../i18n/useI18n'
import type { TranslationKey } from '../i18n'
import {
  chantTitle,
  getAdjacentChants,
  getChantById,
  getRepertoire,
  officePartLabel,
  resolveChantSources,
  resolveChantTags,
  type Repertoire,
} from '../services/chantService'
import type { GregobaseDataset } from '../types/gregobase'

const REPERTOIRE_ROUTES: Record<Repertoire, string> = {
  mass: '/mass-chants',
  office: '/divine-office',
  other: '/other-chants',
}

const REPERTOIRE_LABELS: Record<Repertoire, TranslationKey> = {
  mass: 'repertoire.mass.title',
  office: 'repertoire.office.title',
  other: 'repertoire.other.title',
}

export default function ChantDetail() {
  const { chantId } = useParams()
  const { dataset, error } = useChantDataset()

  if (error) return <ErrorState />
  if (!dataset) return <LoadingState />

  return <ChantDetailContent dataset={dataset} chantId={chantId} />
}

function ChantDetailContent({
  dataset,
  chantId,
}: {
  dataset: GregobaseDataset
  chantId: string | undefined
}) {
  const { t } = useI18n()
  const id = Number(chantId)
  const chant = Number.isInteger(id) ? getChantById(dataset, id) : undefined

  if (!chant) {
    return (
      <PageContainer className="py-20">
        <div className="mx-auto max-w-xl border border-line bg-white p-8 text-center">
          <p className="text-xs uppercase tracking-widest text-burgundy">
            {t('chant.notFoundEyebrow')}
          </p>
          <h1 className="mt-3 font-serif text-3xl text-charcoal">
            {t('chant.notFoundTitle')}
          </h1>
          <p className="mt-3 text-sm text-ink-secondary">
            {t('chant.notFoundMessage', { id: chantId ?? '—' })}
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              to="/"
              className="bg-burgundy px-4 py-2 text-sm text-white transition-colors hover:bg-burgundy-dark"
            >
              {t('common.backToHome')}
            </Link>
            <Link
              to="/mass-chants"
              className="border border-line px-4 py-2 text-sm transition-colors hover:border-burgundy hover:text-burgundy"
            >
              {t('common.browseRepertoire')}
            </Link>
          </div>
        </div>
      </PageContainer>
    )
  }

  const repertoire = getRepertoire(chant.office_part)
  const sources = resolveChantSources(dataset, chant)
  const tags = resolveChantTags(dataset, chant)
  const { previous, next } = getAdjacentChants(dataset, chant)
  const repertoireLabel = t(REPERTOIRE_LABELS[repertoire])
  const title = (item: typeof chant) =>
    chantTitle(item, t('common.chantNumber', { id: item.id }))

  const related = dataset.chants
    .filter(
      (item) =>
        item.id !== chant.id &&
        item.office_part === chant.office_part &&
        item.office_part !== null,
    )
    .sort((a, b) => Math.abs(a.id - chant.id) - Math.abs(b.id - chant.id))
    .slice(0, 4)

  const commentary = chant.commentary?.trim()
  const remarks = chant.remarks?.trim()

  return (
    <PageContainer className="py-10 lg:py-14">
      <Link
        to={REPERTOIRE_ROUTES[repertoire]}
        className="text-xs uppercase tracking-widest text-ink-muted transition-colors hover:text-burgundy"
      >
        {t('chant.backTo', { name: repertoireLabel })}
      </Link>

      <header className="mt-4 border-b border-line pb-8">
        <p className="text-xs uppercase tracking-widest text-burgundy">
          {repertoireLabel} ·{' '}
          {officePartLabel(chant.office_part, t('common.unclassified'))}
        </p>
        <h1 className="mt-3 font-serif text-4xl leading-tight text-charcoal">
          {title(chant)}
        </h1>
        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-ink-secondary">
          <ModeBadge mode={chant.mode} />
          <span>{t('chant.chantNumber', { id: chant.id })}</span>
          {chant.version && <span>{chant.version}</span>}
          {chant.initial === 1 && <span>{t('chant.decorativeInitial')}</span>}
          <BookmarkButton chantId={chant.id} className="sm:ml-auto" />
        </div>
      </header>

      <div className="mt-10 grid gap-12 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="space-y-12">
          <section aria-labelledby="chant-notation">
            <h2
              id="chant-notation"
              className="font-serif text-2xl text-charcoal"
            >
              {t('chant.textNotation')}
            </h2>
            <div className="mt-6">
              <GabcDisplay
                gabc={chant.gabc}
                gabcVerses={chant.gabc_verses}
                texVerses={chant.tex_verses}
                mode={chant.mode}
                title={title(chant)}
                transcriber={chant.transcriber}
                version={chant.version}
              />
            </div>
          </section>

          {(commentary || remarks) && (
            <section aria-labelledby="chant-commentary">
              <h2
                id="chant-commentary"
                className="font-serif text-2xl text-charcoal"
              >
                {t('chant.commentary')}
              </h2>
              {commentary && (
                <p className="mt-4 max-w-2xl whitespace-pre-line leading-relaxed text-ink-secondary">
                  {commentary}
                </p>
              )}
              {remarks && (
                <div className="mt-4">
                  <h3 className="text-xs uppercase tracking-widest text-ink-muted">
                    {t('chant.remarks')}
                  </h3>
                  <p className="mt-2 max-w-2xl whitespace-pre-line leading-relaxed text-ink-secondary">
                    {remarks}
                  </p>
                </div>
              )}
            </section>
          )}
        </div>

        <aside className="space-y-10">
          <section>
            <h2 className="font-serif text-xl text-charcoal">
              {t('chant.metadata')}
            </h2>
            <div className="mt-4">
              <ChantMetadata chant={chant} />
            </div>
          </section>

          <section>
            <h2 className="font-serif text-xl text-charcoal">
              {t('chant.sourceReferences')}
            </h2>
            {sources.length > 0 ? (
              <div className="mt-3">
                <ChantSourceList sources={sources} />
              </div>
            ) : (
              <p className="mt-3 text-sm italic text-ink-muted">
                {t('chant.noSources')}
              </p>
            )}
          </section>

          <section>
            <h2 className="font-serif text-xl text-charcoal">
              {t('chant.tags')}
            </h2>
            {tags.length > 0 ? (
              <div className="mt-3">
                <ChantTagList tags={tags} />
              </div>
            ) : (
              <p className="mt-3 text-sm italic text-ink-muted">
                {t('chant.noTags')}
              </p>
            )}
          </section>

          {related.length > 0 && (
            <section>
              <h2 className="font-serif text-xl text-charcoal">
                {t('chant.related')}
              </h2>
              <ul className="mt-3 space-y-2 text-sm">
                {related.map((item) => (
                  <li key={item.id}>
                    <Link
                      to={`/chants/${item.id}`}
                      className="flex items-baseline justify-between gap-3 transition-colors hover:text-burgundy"
                    >
                      <span>{title(item)}</span>
                      <span className="shrink-0 text-xs text-ink-muted">
                        #{item.id}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </aside>
      </div>

      <nav
        aria-label={t('chant.navigation')}
        className="mt-12 grid gap-3 border-t border-line pt-6 sm:grid-cols-2"
      >
        {previous ? (
          <Link
            to={`/chants/${previous.id}`}
            className="group border border-line bg-white p-4 transition-colors hover:border-burgundy"
          >
            <span className="text-xs uppercase tracking-widest text-ink-muted">
              {t('chant.previous')}
            </span>
            <span className="mt-1 block font-serif text-lg text-charcoal transition-colors group-hover:text-burgundy">
              {title(previous)}
            </span>
            <span className="mt-0.5 block text-xs text-ink-muted">
              #{previous.id}
            </span>
          </Link>
        ) : (
          <span className="border border-line bg-offwhite p-4 text-xs uppercase tracking-widest text-ink-muted">
            {t('chant.first')}
          </span>
        )}
        {next ? (
          <Link
            to={`/chants/${next.id}`}
            className="group border border-line bg-white p-4 text-right transition-colors hover:border-burgundy"
          >
            <span className="text-xs uppercase tracking-widest text-ink-muted">
              {t('chant.next')}
            </span>
            <span className="mt-1 block font-serif text-lg text-charcoal transition-colors group-hover:text-burgundy">
              {title(next)}
            </span>
            <span className="mt-0.5 block text-xs text-ink-muted">
              #{next.id}
            </span>
          </Link>
        ) : (
          <span className="border border-line bg-offwhite p-4 text-right text-xs uppercase tracking-widest text-ink-muted">
            {t('chant.last')}
          </span>
        )}
      </nav>
    </PageContainer>
  )
}
