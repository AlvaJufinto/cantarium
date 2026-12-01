import { memo } from 'react'
import type { NumberedScoreLine } from '../types/notation.ts'
import NumberedScoreLineView from '../renderers/NumberedScoreLine.tsx'
import { A4, CONTENT_HEIGHT_MM, LINE_GAP_PX } from './constants.ts'

/**
 * One printable A4 sheet. It carries no editor chrome: no shadow, no handles,
 * no selection outline. The preview wraps it in a decorative frame, the export
 * renderer rasterises it directly, so both show the same document.
 *
 * CONTENT_HEIGHT_PX is the pagination budget; the inner content box must stay
 * exactly this tall or pagination and rendering would disagree.
 */
function A4Page({
  lines,
  pageNumber,
  pageCount,
  title,
  subtitle,
  finalisLabel,
}: {
  lines: NumberedScoreLine[]
  pageNumber: number
  pageCount: number
  title: string
  subtitle: string
  finalisLabel: string
}) {
  return (
    <article
      className="a4-page relative bg-white text-charcoal"
      style={{
        width: `${A4.widthMm}mm`,
        height: `${A4.heightMm}mm`,
        padding: `${A4.marginMm}mm`,
      }}
      aria-label={`A4 page ${pageNumber} of ${pageCount}`}
    >
      <header
        className="flex items-baseline justify-between gap-4 border-b border-line pb-1.5"
        style={{ height: `${A4.headerMm}mm` }}
      >
        <h2 className="min-w-0 truncate font-serif text-[1.05rem] leading-tight text-charcoal">
          {title}
        </h2>
        <span className="shrink-0 text-[0.6rem] uppercase tracking-[0.18em] text-ink-muted">
          {subtitle}
        </span>
      </header>

      <div
        className="overflow-hidden"
        style={{
          // CONTENT_HEIGHT_MM and CONTENT_HEIGHT_PX are the same length; the
          // paginator budgets against the px form.
          height: `${CONTENT_HEIGHT_MM}mm`,
          marginTop: `${A4.sectionGapMm}mm`,
        }}
      >
        <div className="flex flex-col" style={{ rowGap: `${LINE_GAP_PX}px` }}>
          {lines.map((line, index) => (
            <NumberedScoreLineView key={index} line={line} />
          ))}
        </div>
      </div>

      <footer
        className="flex items-center justify-between border-t border-line pt-1 text-[0.6rem] uppercase tracking-[0.18em] text-ink-muted"
        style={{
          height: `${A4.footerMm}mm`,
          marginTop: `${A4.sectionGapMm}mm`,
        }}
      >
        <span>{finalisLabel}</span>
        <span>
          Page {pageNumber} / {pageCount}
        </span>
      </footer>
    </article>
  )
}

export default memo(A4Page)
