import type { ResolvedChantSource } from '../../services/chantService'

export default function ChantSourceList({
  sources,
}: {
  sources: ResolvedChantSource[]
}) {
  return (
    <ul className="divide-y divide-line border-y border-line text-sm">
      {sources.map(({ reference, source }, index) => (
        <li key={`${reference.source_id}-${index}`} className="py-3">
          <p className="text-charcoal">
            {source?.title ?? reference.title}
            {reference.page ? (
              <span className="text-ink-muted"> · p. {reference.page}</span>
            ) : null}
          </p>
          <p className="mt-1 text-xs text-ink-secondary">
            {[source?.year ?? reference.year, source?.editor ?? reference.editor]
              .filter(Boolean)
              .join(' · ')}
            {reference.sequence > 0 ? ` · sequence ${reference.sequence}` : ''}
            {reference.extent > 0 ? ` · extent ${reference.extent}` : ''}
          </p>
        </li>
      ))}
    </ul>
  )
}
