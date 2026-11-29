import GregorianScore from './GregorianScore'

type GabcDisplayProps = {
  gabc: string
  gabcVerses: string | null
  texVerses: string | null
}

export default function GabcDisplay({
  gabc,
  gabcVerses,
  texVerses,
}: GabcDisplayProps) {
  return (
    <div className="space-y-6">
      <div>
        <div className="flex items-center justify-between gap-4 border border-line bg-offwhite px-3 py-2 text-xs uppercase tracking-widest text-ink-muted">
          <span>Gregorian notation</span>
          <span>Rendered from GABC</span>
        </div>
        <div className="border border-t-0 border-line bg-white p-4">
          <GregorianScore key={gabc} gabc={gabc} />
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
