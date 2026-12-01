import { useState } from 'react'
import NumberedNotation from '../../features/chant-notation/renderers/NumberedNotation'
import GregorianScore from './GregorianScore'

type NotationKind = 'gregorian' | 'numbered'

const NOTATIONS: Array<{ id: NotationKind; label: string; title: string }> = [
  {
    id: 'gregorian',
    label: 'Gregorian',
    title: 'Gregorian square notation',
  },
  {
    id: 'numbered',
    label: 'Numbered',
    title: 'Numbered notation (not angka)',
  },
]

type GabcDisplayProps = {
  gabc: string
  gabcVerses: string | null
  texVerses: string | null
  mode?: string | null
  title?: string
}

export default function GabcDisplay({
  gabc,
  gabcVerses,
  texVerses,
  mode,
  title,
}: GabcDisplayProps) {
  const [notation, setNotation] = useState<NotationKind>('gregorian')

  return (
    <div className="space-y-6">
      <div>
        <div className="flex items-center justify-between gap-4 border border-line bg-offwhite px-3 py-2">
          <div
            role="group"
            aria-label="Notation type"
            className="flex flex-wrap gap-1"
          >
            {NOTATIONS.map((item) => (
              <button
                key={item.id}
                type="button"
                title={item.title}
                aria-pressed={notation === item.id}
                onClick={() => setNotation(item.id)}
                className={`px-3 py-1 text-xs uppercase tracking-widest transition-colors ${
                  notation === item.id
                    ? 'bg-burgundy text-white'
                    : 'text-ink-secondary hover:text-burgundy'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
          <span className="hidden text-xs uppercase tracking-widest text-ink-muted sm:inline">
            Rendered from GABC
          </span>
        </div>
        <div className="border border-t-0 border-line bg-white p-4 md:p-6">
          {notation === 'gregorian' ? (
            <GregorianScore key={gabc} gabc={gabc} />
          ) : (
            <NumberedNotation gabc={gabc} mode={mode} title={title} />
          )}
        </div>
      </div>

      <details className="group">
        <summary className="flex cursor-pointer list-none items-center justify-between gap-4 border border-line bg-offwhite px-3 py-2 text-xs uppercase tracking-widest text-ink-muted">
          <span>GABC source</span>
          <span className="group-open:hidden">Show raw text</span>
          <span className="hidden group-open:inline">Hide raw text</span>
        </summary>
        {gabc.trim() ? (
          <pre className="max-h-96 overflow-auto whitespace-pre-wrap break-words border border-t-0 border-line bg-white p-4 font-mono text-xs leading-relaxed text-charcoal">
            {gabc}
          </pre>
        ) : (
          <p className="border border-t-0 border-line bg-white p-4 text-sm italic text-ink-muted">
            No GABC source is available for this chant.
          </p>
        )}
      </details>

      {gabcVerses && (
        <div>
          <h3 className="text-xs uppercase tracking-widest text-ink-muted">
            GABC verses
          </h3>
          <pre className="mt-2 max-h-72 overflow-auto whitespace-pre-wrap break-words border border-line bg-white p-4 font-mono text-xs leading-relaxed text-charcoal">
            {gabcVerses}
          </pre>
        </div>
      )}

      {texVerses && (
        <div>
          <h3 className="text-xs uppercase tracking-widest text-ink-muted">
            GregorioTeX verses
          </h3>
          <pre className="mt-2 max-h-72 overflow-auto whitespace-pre-wrap break-words border border-line bg-white p-4 font-mono text-xs leading-relaxed text-charcoal">
            {texVerses}
          </pre>
        </div>
      )}
    </div>
  )
}
