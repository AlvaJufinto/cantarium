import { ChantContext, Gabc, type ChantScore } from '@vagdur/exsurge'
import { useEffect, useRef, useState } from 'react'

type RenderStatus = 'loading' | 'ready' | 'empty' | 'error'

const FONT_STACK = "Georgia, 'Times New Roman', serif"

export default function GregorianScore({ gabc }: { gabc: string }) {
  const containerRef = useRef<HTMLDivElement>(null)
  const [status, setStatus] = useState<RenderStatus>(
    gabc.trim() ? 'loading' : 'empty',
  )

  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    const source = gabc.trim()
    if (!source) {
      container.replaceChildren()
      return
    }

    let disposed = false
    let layoutDone = false
    let lastWidth = 0
    let layoutVersion = 0
    let resizeTimer: ReturnType<typeof setTimeout> | undefined

    const fail = (error: unknown) => {
      if (disposed) return
      if (import.meta.env.DEV) {
        console.error('Exsurge could not render the Gregorian notation.', error)
      }
      container.replaceChildren()
      setStatus('error')
    }

    container.replaceChildren()

    const ctxt = new ChantContext()
    ctxt.setFont(FONT_STACK, 18)
    ctxt.setStaffHeight(48)
    ctxt.setRubricColor('#671012')
    ctxt.staffLineColor = '#4b5563'
    ctxt.neumeLineColor = '#111827'
    ctxt.dividerLineColor = '#111827'

    let score: ChantScore
    try {
      score = Gabc.createScoreFromSource(ctxt, source, true)
    } catch (error) {
      fail(error)
      return
    }

    // The first phase lays out neumes; only line breaking depends on width.
    const draw = () => {
      if (disposed) return
      const width = Math.floor(container.getBoundingClientRect().width)
      if (width <= 0) return

      const version = ++layoutVersion
      try {
        score.layoutChantLines(ctxt, width, () => {
          if (disposed || version !== layoutVersion) return
          try {
            const svg = score.createSvgNode(ctxt)
            svg.setAttribute('role', 'img')
            svg.setAttribute(
              'aria-label',
              'Gregorian square notation for this chant',
            )
            svg.setAttribute('focusable', 'false')
            svg.style.display = 'block'
            svg.style.width = '100%'
            svg.style.height = 'auto'
            container.replaceChildren(svg)
            lastWidth = width
            setStatus('ready')
          } catch (error) {
            fail(error)
          }
        })
      } catch (error) {
        fail(error)
      }
    }

    const observer = new ResizeObserver(() => {
      if (disposed || !layoutDone) return
      const width = Math.floor(container.getBoundingClientRect().width)
      if (width <= 0 || width === lastWidth) return
      if (resizeTimer) clearTimeout(resizeTimer)
      resizeTimer = setTimeout(draw, 150)
    })
    observer.observe(container)

    score.performLayoutAsync(
      ctxt,
      () => {
        if (disposed) return
        layoutDone = true
        draw()
      },
      fail,
    )

    return () => {
      disposed = true
      layoutVersion++
      if (resizeTimer) clearTimeout(resizeTimer)
      observer.disconnect()
      container.replaceChildren()
    }
  }, [gabc])

  return (
    <div>
      {status === 'loading' && (
        <p className="py-8 text-center text-xs uppercase tracking-widest text-ink-muted">
          Rendering Gregorian notation…
        </p>
      )}
      {status === 'empty' && (
        <p className="border border-line bg-offwhite px-4 py-6 text-sm italic text-ink-muted">
          Gregorian notation is unavailable for this chant.
        </p>
      )}
      {status === 'error' && (
        <div className="border border-line bg-offwhite px-4 py-6 text-sm text-ink-secondary">
          <p className="font-serif text-base text-charcoal">
            The Gregorian notation could not be rendered.
          </p>
          <p className="mt-2 text-xs text-ink-muted">
            The chant record is intact; only the notation display failed.
          </p>
        </div>
      )}
      <div
        ref={containerRef}
        aria-busy={status === 'loading'}
        className="w-full min-w-0"
      />
    </div>
  )
}
