import { formatMode } from '../../lib/notation/mode'

export default function ModeBadge({ mode }: { mode: string | null }) {
  return (
    <span className="inline-flex items-center border border-line bg-offwhite px-2 py-0.5 text-xs uppercase tracking-wide text-ink-secondary">
      {mode ? `Mode ${formatMode(mode)}` : 'Mode unspecified'}
    </span>
  )
}
