import { Link, useParams } from 'react-router'
import ChantMetadata from '../components/catalogue/ChantMetadata'
import ChantSourceList from '../components/catalogue/ChantSourceList'
import ChantTagList from '../components/catalogue/ChantTagList'
import GabcDisplay from '../components/notation/GabcDisplay'
import { ErrorState, LoadingState } from '../components/ui/DatasetStatus'
import ModeBadge from '../components/ui/ModeBadge'
import PageContainer from '../components/ui/PageContainer'
import { useChantDataset } from '../hooks/useChantDataset'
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

const REPERTOIRE_LABELS: Record<Repertoire, string> = {
  mass: 'Mass Chants',
  office: 'Divine Office',
  other: 'Other Chants',
}

export default function ChantDetail() {
  const { chantId } = useParams()
  const { dataset, error } = useChantDataset()

  if (error) return <ErrorState message={error} />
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
  const id = Number(chantId)
  const chant = Number.isInteger(id) ? getChantById(dataset, id) : undefined

  if (!chant) {
    return (
      <PageContainer className="py-20">
        <div className="mx-auto max-w-xl border border-line bg-white p-8 text-center">
          <p className="text-xs uppercase tracking-widest text-burgundy">
            Not found
          </p>
          <h1 className="mt-3 font-serif text-3xl text-charcoal">
            Chant not found
          </h1>
          <p className="mt-3 text-sm text-ink-secondary">
            No chant matches the identifier “{chantId ?? 'unknown'}”. It may have
            been removed, or the link may be incorrect.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              to="/"
              className="bg-burgundy px-4 py-2 text-sm text-white transition-colors hover:bg-burgundy-dark"
            >
              Back to home
            </Link>
            <Link
              to="/mass-chants"
              className="border border-line px-4 py-2 text-sm transition-colors hover:border-burgundy hover:text-burgundy"
            >
              Browse the repertoire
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
        ← {REPERTOIRE_LABELS[repertoire]}
      </Link>

      <header className="mt-4 border-b border-line pb-8">
        <p className="text-xs uppercase tracking-widest text-burgundy">
          {REPERTOIRE_LABELS[repertoire]} ·{' '}
          {officePartLabel(chant.office_part)}
        </p>
        <h1 className="mt-3 font-serif text-4xl leading-tight text-charcoal">
          {chantTitle(chant)}
        </h1>
        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-ink-secondary">
          <ModeBadge mode={chant.mode} />
          <span>Chant #{chant.id}</span>
          {chant.version && <span>{chant.version}</span>}
          {chant.initial === 1 && <span>Decorative initial</span>}
        </div>
      </header>

      <div className="mt-10 grid gap-12 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <div className="space-y-12">
          <section aria-labelledby="chant-notation">
            <h2
              id="chant-notation"
              className="font-serif text-2xl text-charcoal"
            >
              Chant text and notation
            </h2>
            <div className="mt-6">
              <GabcDisplay
                gabc={chant.gabc}
                gabcVerses={chant.gabc_verses}
                texVerses={chant.tex_verses}
                mode={chant.mode}
                title={chantTitle(chant)}
              />
            </div>
          </section>

          {(commentary || remarks) && (
            <section aria-labelledby="chant-commentary">
              <h2
                id="chant-commentary"
                className="font-serif text-2xl text-charcoal"
              >
                Commentary
              </h2>
              {commentary && (
                <p className="mt-4 max-w-2xl whitespace-pre-line leading-relaxed text-ink-secondary">
                  {commentary}
                </p>
              )}
              {remarks && (
                <div className="mt-4">
                  <h3 className="text-xs uppercase tracking-widest text-ink-muted">
                    Remarks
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
            <h2 className="font-serif text-xl text-charcoal">Metadata</h2>
            <div className="mt-4">
              <ChantMetadata chant={chant} />
            </div>
          </section>

          <section>
            <h2 className="font-serif text-xl text-charcoal">
              Source references
            </h2>
            {sources.length > 0 ? (
              <div className="mt-3">
                <ChantSourceList sources={sources} />
              </div>
            ) : (
              <p className="mt-3 text-sm italic text-ink-muted">
                No source references are recorded for this chant.
              </p>
            )}
          </section>

          <section>
            <h2 className="font-serif text-xl text-charcoal">Tags</h2>
            {tags.length > 0 ? (
              <div className="mt-3">
                <ChantTagList tags={tags} />
              </div>
            ) : (
              <p className="mt-3 text-sm italic text-ink-muted">
                No tags are assigned to this chant.
              </p>
            )}
          </section>

          {related.length > 0 && (
            <section>
              <h2 className="font-serif text-xl text-charcoal">
                Related chants
              </h2>
              <ul className="mt-3 space-y-2 text-sm">
                {related.map((item) => (
                  <li key={item.id}>
                    <Link
                      to={`/chants/${item.id}`}
                      className="flex items-baseline justify-between gap-3 transition-colors hover:text-burgundy"
                    >
                      <span>{chantTitle(item)}</span>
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
        aria-label="Chant navigation"
        className="mt-12 grid gap-3 border-t border-line pt-6 sm:grid-cols-2"
      >
        {previous ? (
          <Link
            to={`/chants/${previous.id}`}
            className="group border border-line bg-white p-4 transition-colors hover:border-burgundy"
          >
            <span className="text-xs uppercase tracking-widest text-ink-muted">
              ← Previous
            </span>
            <span className="mt-1 block font-serif text-lg text-charcoal transition-colors group-hover:text-burgundy">
              {chantTitle(previous)}
            </span>
            <span className="mt-0.5 block text-xs text-ink-muted">
              #{previous.id}
            </span>
          </Link>
        ) : (
          <span className="border border-line bg-offwhite p-4 text-xs uppercase tracking-widest text-ink-muted">
            First chant in the archive
          </span>
        )}
        {next ? (
          <Link
            to={`/chants/${next.id}`}
            className="group border border-line bg-white p-4 text-right transition-colors hover:border-burgundy"
          >
            <span className="text-xs uppercase tracking-widest text-ink-muted">
              Next →
            </span>
            <span className="mt-1 block font-serif text-lg text-charcoal transition-colors group-hover:text-burgundy">
              {chantTitle(next)}
            </span>
            <span className="mt-0.5 block text-xs text-ink-muted">
              #{next.id}
            </span>
          </Link>
        ) : (
          <span className="border border-line bg-offwhite p-4 text-right text-xs uppercase tracking-widest text-ink-muted">
            Last chant in the archive
          </span>
        )}
      </nav>
    </PageContainer>
  )
}
