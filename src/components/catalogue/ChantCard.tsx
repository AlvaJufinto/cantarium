import { Link } from 'react-router'
import { useI18n } from '../../i18n/useI18n'
import { chantTitle, officePartLabel } from '../../services/chantService'
import type { Chant } from '../../types/gregobase'
import BookmarkButton from '../ui/BookmarkButton'
import ModeBadge from '../ui/ModeBadge'

export default function ChantCard({ chant }: { chant: Chant }) {
  const { t } = useI18n()
  const source = chant.sources[0]

  return (
    <article className="flex flex-col border border-line bg-white p-5 transition-colors hover:border-burgundy">
      <div className="flex items-center justify-between gap-3">
        <span className="text-xs uppercase tracking-widest text-burgundy">
          {officePartLabel(chant.office_part, t('common.unclassified'))}
        </span>
        <div className="flex items-center gap-2">
          <ModeBadge mode={chant.mode} />
          <BookmarkButton chantId={chant.id} />
        </div>
      </div>
      <h3 className="mt-3 font-serif text-lg leading-snug line-clamp-2">
        <Link
          to={`/chants/${chant.id}`}
          className="transition-colors hover:text-burgundy"
        >
          {chantTitle(chant, t('common.chantNumber', { id: chant.id }))}
        </Link>
      </h3>
      <p className="mt-1 text-xs text-ink-muted">
        #{chant.id}
        {chant.version ? ` · ${chant.version}` : ''}
      </p>
      <p className="mt-3 flex-1 text-sm leading-relaxed text-ink-secondary line-clamp-2">
        {source
          ? `${source.title} (${source.year})${source.page ? `, ${t('common.pageAbbreviation')} ${source.page}` : ''}`
          : t('common.sourceUnavailable')}
      </p>
      <Link
        to={`/chants/${chant.id}`}
        className="mt-4 text-sm text-burgundy hover:underline"
      >
        {t('common.viewChant')}
      </Link>
    </article>
  )
}
