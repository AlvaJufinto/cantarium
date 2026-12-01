import { useLayoutEffect, useRef, useState } from 'react'
import type { NumberedScoreLine } from '../types/notation.ts'

/**
 * Measure every rendered line at the real page content width. Pagination needs
 * heights, not guesses: lines wrap differently depending on how many syllables
 * a phrase carries. Re-measures when the lines change and once the fonts finish
 * loading, since both can change wrapping.
 */
export function useLineHeights(lines: NumberedScoreLine[]) {
  const ref = useRef<HTMLDivElement>(null)
  const [heights, setHeights] = useState<number[]>([])

  useLayoutEffect(() => {
    const container = ref.current
    if (!container) return

    let cancelled = false
    const measure = () => {
      if (cancelled) return
      const nodes = Array.from(
        container.querySelectorAll<HTMLElement>('[data-measure-line]'),
      )
      setHeights(nodes.map((node) => node.getBoundingClientRect().height))
    }

    measure()
    document.fonts?.ready.then(measure).catch(() => undefined)

    return () => {
      cancelled = true
    }
  }, [lines])

  return { ref, heights }
}
