import { Link } from 'react-router'
import { useI18n } from '../../i18n/useI18n'
import { chantTitle, officePartLabel } from '../../services/chantService'
import type { Chant } from '../../types/gregobase'
import ModeBadge from '../ui/ModeBadge'

export default function ChantList({ chants }: { chants: Chant[] }) {
  const { t } = useI18n()

  return (
    <ul className="divide-y divide-line border-y border-line">
      {chants.map((chant) => {
        const firstTag = chant.tags[0]
        const tagName =
          firstTag && typeof firstTag === 'object' ? firstTag.tag : null

        return (
          <li key={chant.id}>
            <Link
              to={`/chants/${chant.id}`}
              className="group -mx-3 grid gap-2 px-3 py-3.5 transition-colors hover:bg-white sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center sm:gap-6"
            >
              <span>
                <span className="block font-serif text-lg leading-snug line-clamp-2 transition-colors group-hover:text-burgundy">
                  {chantTitle(chant, t('common.chantNumber', { id: chant.id }))}
                </span>
                <span className="mt-0.5 block text-xs text-ink-muted">
                  #{chant.id} ·{' '}
                  {officePartLabel(chant.office_part, t('common.unclassified'))}
                  {chant.version ? ` · ${chant.version}` : ''}
                  {tagName ? ` · ${tagName}` : ''}
                </span>
              </span>
              <span className="flex items-center gap-3 sm:justify-end">
                <ModeBadge mode={chant.mode} />
              </span>
            </Link>
          </li>
        )
      })}
    </ul>
  )
}
