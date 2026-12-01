import { formatMode } from '../../lib/notation/mode'
import { useI18n } from '../../i18n/useI18n'

export default function ModeBadge({ mode }: { mode: string | null }) {
  const { t } = useI18n()

  return (
    <span className="inline-flex items-center border border-line bg-offwhite px-2 py-0.5 text-xs uppercase tracking-wide text-ink-secondary">
      {mode
        ? t('common.modeWithNumber', { mode: formatMode(mode) })
        : t('common.modeUnspecified')}
    </span>
  )
}
