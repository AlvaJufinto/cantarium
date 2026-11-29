import type { ReactNode } from 'react'
import { formatMode } from '../../lib/notation/mode'
import { officePartLabel } from '../../services/chantService'
import type { Chant } from '../../types/gregobase'

export default function ChantMetadata({ chant }: { chant: Chant }) {
  const rows: { label: string; value: ReactNode }[] = [
    { label: 'Chant ID', value: `#${chant.id}` },
  ]

  if (chant.cantusid) {
    rows.push({ label: 'Cantus Index', value: chant.cantusid })
  }

  rows.push({
    label: 'Office part',
    value: chant.office_part
      ? `${officePartLabel(chant.office_part)} (${chant.office_part})`
      : 'Unclassified',
  })
  rows.push({
    label: 'Mode',
    value: chant.mode ? formatMode(chant.mode) : 'Unspecified',
  })

  if (chant.mode_var) {
    rows.push({ label: 'Mode variation', value: chant.mode_var })
  }
  if (chant.version) {
    rows.push({ label: 'Version', value: chant.version })
  }
  if (chant.transcriber) {
    rows.push({ label: 'Transcriber', value: chant.transcriber })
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
