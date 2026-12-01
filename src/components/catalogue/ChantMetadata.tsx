import type { ReactNode } from 'react'
import { useI18n } from '../../i18n/useI18n'
import { formatMode } from '../../lib/notation/mode'
import { officePartLabel } from '../../services/chantService'
import type { Chant } from '../../types/gregobase'

export default function ChantMetadata({ chant }: { chant: Chant }) {
  const { t } = useI18n()
  const rows: { label: string; value: ReactNode }[] = [
    { label: t('chant.metadataLabels.chantId'), value: `#${chant.id}` },
  ]

  if (chant.cantusid) {
    rows.push({
      label: t('chant.metadataLabels.cantusIndex'),
      value: chant.cantusid,
    })
  }

  rows.push({
    label: t('chant.metadataLabels.officePart'),
    value: chant.office_part
      ? `${officePartLabel(chant.office_part)} (${chant.office_part})`
      : t('common.unclassified'),
  })
  rows.push({
    label: t('chant.metadataLabels.mode'),
    value: chant.mode ? formatMode(chant.mode) : t('common.unspecified'),
  })

  if (chant.mode_var) {
    rows.push({
      label: t('chant.metadataLabels.modeVariation'),
      value: chant.mode_var,
    })
  }
  if (chant.version) {
    rows.push({ label: t('chant.metadataLabels.version'), value: chant.version })
  }
  if (chant.transcriber) {
    rows.push({
      label: t('chant.metadataLabels.transcriber'),
      value: chant.transcriber,
    })
  }

  return (
    <dl className="space-y-3 text-sm">
      {rows.map((row) => (
        <div
          key={row.label}
          className="flex items-baseline justify-between gap-4 border-b border-line pb-3"
        >
          <dt className="text-xs uppercase tracking-widest text-ink-muted">
            {row.label}
          </dt>
          <dd className="text-right text-charcoal">{row.value}</dd>
        </div>
      ))}
    </dl>
  )
}
