import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import {
  ChevronLeft,
  ChevronRight,
  Maximize2,
  Minimize2,
  ZoomIn,
  ZoomOut,
} from 'lucide-react'
import { formatMode } from '../../../lib/notation/mode.ts'
import type { NumberedScore } from '../types/notation.ts'
import NumberedScoreLineView from '../renderers/NumberedScoreLine.tsx'
import A4Page from './A4Page.tsx'
import { paginate } from './paginate.ts'
import { useLineHeights } from './useLineHeights.ts'
import { useElementSize } from './useElementSize.ts'
import { useViewportGestures } from './useViewportGestures.ts'
import {
  CONTENT_HEIGHT_PX,
  CONTENT_WIDTH_PX,
  LINE_GAP_PX,
  MAX_ZOOM,
  MIN_ZOOM,
  PAGE_HEIGHT_PX,
  PAGE_SAFETY_PX,
  PAGE_WIDTH_PX,
  VIEWPORT_PADDING_PX,
} from './constants.ts'

type FitMode = 'page' | 'width' | 'none'
type ExportKind = 'png-page' | 'png-all' | 'pdf'

const clampZoom = (zoom: number) =>
  Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, zoom))

function ToolButton({
  title,
  onClick,
  disabled,
  active,
  label,
  children,
}: {
  title: string
  onClick: () => void
  disabled?: boolean
  active?: boolean
  label?: string
  children?: ReactNode
}) {
  return (
    <button
      type="button"
      title={title}
      aria-label={title}
      aria-pressed={active}
      onClick={onClick}
      disabled={disabled}
      className={`inline-flex h-10 min-w-10 items-center justify-center gap-1.5 border px-2 text-xs transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${
        active
          ? 'border-burgundy bg-burgundy text-white'
          : 'border-line bg-white text-ink-secondary hover:border-burgundy hover:text-burgundy'
      }`}
    >
      {children}
      {label && <span className="uppercase tracking-wider">{label}</span>}
    </button>
  )
}

/**
 * A4 document editor for the numbered notation. The document itself is a list of
 * A4 sheets rendered by `A4Page`; this component only adds viewport concerns:
 * pagination, zoom, navigation, fullscreen and export.
 */
export default function NotationDocument({
  score,
  title,
}: {
  score: NumberedScore
  title: string
}) {
  const { ref: measureRef, heights } = useLineHeights(score.lines)
  const { ref: viewportRef, size } = useElementSize<HTMLDivElement>()
  const rootRef = useRef<HTMLDivElement>(null)
  const exportRef = useRef<HTMLDivElement>(null)
  const zoomRef = useRef(1)

  const [manualZoom, setManualZoom] = useState(1)
  const [fit, setFit] = useState<FitMode>('page')
  const [currentPage, setCurrentPage] = useState(0)
  const [immersive, setImmersive] = useState(false)
  const [busy, setBusy] = useState<ExportKind | null>(null)
  const [error, setError] = useState<string | null>(null)

  const pages = useMemo(() => {
    if (heights.length === 0 || heights.length !== score.lines.length) {
      return []
    }
    return paginate(
      heights,
      CONTENT_HEIGHT_PX - PAGE_SAFETY_PX,
      LINE_GAP_PX,
    ).map(([start, end], index) => ({
      index,
      lines: score.lines.slice(start, end),
    }))
  }, [heights, score.lines])

  const safePage = Math.min(currentPage, Math.max(0, pages.length - 1))

  // Fit is derived from the live viewport, so rotation and window resizing keep
  // the whole sheet visible. Manual zoom is kept separately, and the document's
  // A4 geometry is never touched.
  const zoom = useMemo(() => {
    if (fit === 'none' || size.width === 0 || size.height === 0) {
      return manualZoom
    }
    const availableWidth = Math.max(
      80,
      size.width - VIEWPORT_PADDING_PX * 2,
    )
    const availableHeight = Math.max(
      80,
      size.height - VIEWPORT_PADDING_PX * 2,
    )
    const widthScale = availableWidth / PAGE_WIDTH_PX
    return clampZoom(
      fit === 'width'
        ? widthScale
        : Math.min(widthScale, availableHeight / PAGE_HEIGHT_PX),
    )
  }, [fit, manualZoom, size])

  useEffect(() => {
    zoomRef.current = zoom
  }, [zoom])

  // Leaving fit mode must keep the current scale instead of jumping back to a
  // stale manual zoom.
  const beginManualZoom = () => {
    setManualZoom(zoomRef.current)
    setFit('none')
  }

  const gestures = useViewportGestures(
    viewportRef,
    zoomRef,
    zoom,
    setManualZoom,
    beginManualZoom,
  )

  const zoomTo = (next: number) => {
    const value = clampZoom(next)
    if (Math.abs(value - zoomRef.current) < 0.001) return
    zoomRef.current = value
    setManualZoom(value)
    setFit('none')
  }

  const scrollToPage = (index: number) => {
    const viewport = viewportRef.current
    if (!viewport || pages.length === 0) return
    const clamped = Math.max(0, Math.min(index, pages.length - 1))
    const node = viewport.querySelectorAll<HTMLElement>('.a4-page')[clamped]
    if (!node) return
    const viewportRect = viewport.getBoundingClientRect()
    const nodeRect = node.getBoundingClientRect()
    viewport.scrollBy({
      top: nodeRect.top - viewportRect.top - VIEWPORT_PADDING_PX,
    })
    setCurrentPage(clamped)
  }

  // Keep the page counter in sync when the user scrolls by hand.
  useEffect(() => {
    const viewport = viewportRef.current
    if (!viewport || pages.length === 0) return
    let frame = 0
    const update = () => {
      frame = 0
      const viewportRect = viewport.getBoundingClientRect()
      const middle = viewportRect.top + viewportRect.height / 2
      const nodes = viewport.querySelectorAll<HTMLElement>('.a4-page')
      let best = 0
      let bestDistance = Number.POSITIVE_INFINITY
      nodes.forEach((node, index) => {
        const rect = node.getBoundingClientRect()
        const distance = Math.abs((rect.top + rect.bottom) / 2 - middle)
        if (distance < bestDistance) {
          bestDistance = distance
          best = index
        }
      })
      setCurrentPage(best)
    }
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }
    viewport.addEventListener('scroll', onScroll, { passive: true })
    update()
    return () => {
      viewport.removeEventListener('scroll', onScroll)
      if (frame) cancelAnimationFrame(frame)
    }
  }, [pages.length, viewportRef])

  useEffect(() => {
    const onChange = () => {
      if (!document.fullscreenElement) setImmersive(false)
    }
    document.addEventListener('fullscreenchange', onChange)
    return () => document.removeEventListener('fullscreenchange', onChange)
  }, [])

  useEffect(() => {
    if (!immersive) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      if (document.fullscreenElement) {
        document.exitFullscreen().catch(() => undefined)
      }
      setImmersive(false)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [immersive])

  const toggleImmersive = () => {
    if (immersive) {
      if (document.fullscreenElement) {
        document.exitFullscreen().catch(() => undefined)
      }
      setImmersive(false)
      return
    }
    setImmersive(true)
    // Native fullscreen where available; the fixed overlay is the fallback.
    rootRef.current?.requestFullscreen?.().catch(() => undefined)
  }

  const pageNodes = useCallback(() => {
    const stage = exportRef.current
    if (!stage) return []
    return Array.from(stage.querySelectorAll<HTMLElement>('.a4-page'))
  }, [])

  const runExport = async (kind: ExportKind, task: () => Promise<void>) => {
    if (busy) return
    setError(null)
    setBusy(kind)
    try {
      await task()
    } catch (cause) {
      if (import.meta.env.DEV) console.error('Document export failed.', cause)
      setError('Export failed. Please try again.')
    } finally {
      setBusy(null)
    }
  }

  // Exporters pull in the raster/PDF libraries, so load them on demand rather
  // than shipping them with the chant page.
  const exportCurrentPng = () =>
    runExport('png-page', async () => {
      const nodes = pageNodes()
      const node = nodes[safePage]
      if (!node) return
      const { exportPng } = await import('./exportDocument.ts')
      await exportPng([node], safePage + 1)
    })

  const exportAllPng = () =>
    runExport('png-all', async () => {
      const nodes = pageNodes()
      if (nodes.length === 0) return
      const { exportPng } = await import('./exportDocument.ts')
      await exportPng(nodes, 1)
    })

  const exportDocumentPdf = () =>
    runExport('pdf', async () => {
      const nodes = pageNodes()
      if (nodes.length === 0) return
      const { exportPdf } = await import('./exportDocument.ts')
      await exportPdf(nodes)
    })

  const subtitle =
    score.mode === null
      ? 'Not angka'
      : `Not angka · Mode ${formatMode(String(score.mode))}`
  const finalisLabel = `1 = ${score.finalis}${
    score.finalisSource === 'inferred' ? ' (inferred)' : ''
  }`
  const exportDisabled = busy !== null || pages.length === 0

  return (
    <div
      ref={rootRef}
      className={
        immersive
          ? 'fixed inset-0 z-50 flex flex-col bg-ivory'
          : 'flex flex-col border border-line bg-offwhite'
      }
    >
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2 border-b border-line bg-white px-2 py-2 sm:px-3">
        <span className="hidden min-w-0 max-w-[22ch] truncate font-serif text-sm text-charcoal sm:block">
          {title}
        </span>

        <div className="flex items-center gap-1">
          <ToolButton
            title="Previous page"
            onClick={() => scrollToPage(safePage - 1)}
            disabled={safePage <= 0}
          >
            <ChevronLeft size={16} />
          </ToolButton>
          <span className="min-w-14 text-center text-xs tabular-nums text-ink-secondary">
            {pages.length > 0 ? `${safePage + 1} / ${pages.length}` : '—'}
          </span>
          <ToolButton
            title="Next page"
            onClick={() => scrollToPage(safePage + 1)}
            disabled={pages.length === 0 || safePage >= pages.length - 1}
          >
            <ChevronRight size={16} />
          </ToolButton>
        </div>

        <div className="flex flex-wrap items-center gap-1">
          <ToolButton
            title="Zoom out"
            onClick={() => zoomTo(zoomRef.current / 1.15)}
            disabled={zoom <= MIN_ZOOM}
          >
            <ZoomOut size={16} />
          </ToolButton>
          <ToolButton
            title="Reset zoom to 100%"
            onClick={() => zoomTo(1)}
            label={`${Math.round(zoom * 100)}%`}
          />
          <ToolButton
            title="Zoom in"
            onClick={() => zoomTo(zoomRef.current * 1.15)}
            disabled={zoom >= MAX_ZOOM}
          >
            <ZoomIn size={16} />
          </ToolButton>
          <ToolButton
            title="Fit page to screen"
            onClick={() => setFit('page')}
            active={fit === 'page'}
            label="Fit"
          />
          <ToolButton
            title="Fit document width"
            onClick={() => setFit('width')}
            active={fit === 'width'}
            label="Width"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1">
          <ToolButton
            title="Export the current page as a 300 DPI PNG"
            onClick={exportCurrentPng}
            disabled={exportDisabled}
            label="PNG"
          />
          <ToolButton
            title="Export every page as separate 300 DPI PNG files"
            onClick={exportAllPng}
            disabled={exportDisabled}
            label="PNG all"
          />
          <ToolButton
            title="Export the whole document as a multi-page PDF"
            onClick={exportDocumentPdf}
            disabled={exportDisabled}
            label="PDF"
          />
        </div>

        {busy && (
          <span className="text-xs text-ink-muted">
            {busy === 'pdf' ? 'Building PDF…' : 'Rendering PNG…'}
          </span>
        )}

        <div className="ml-auto flex items-center gap-1">
          <ToolButton
            title={immersive ? 'Exit fullscreen' : 'Enter fullscreen'}
            onClick={toggleImmersive}
            active={immersive}
          >
            {immersive ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
          </ToolButton>
        </div>
      </div>

      {error && (
        <div className="border-b border-line bg-[#fbeaea] px-3 py-1.5 text-xs text-burgundy">
          {error}
        </div>
      )}

      <div
        ref={viewportRef}
        className={`relative touch-none overflow-auto bg-[#e6e5de] ${
          immersive ? 'min-h-0 flex-1' : 'h-[78vh] min-h-[480px]'
        }`}
        {...gestures}
      >
        <div className="min-h-full p-6">
          <div className="mx-auto w-fit" style={{ zoom }}>
            <div className="flex flex-col items-center gap-6">
              {pages.map((page) => (
                <div
                  key={page.index}
                  className="shrink-0 shadow-[0_12px_32px_rgba(17,24,39,0.16)] ring-1 ring-line/70"
                >
                  <A4Page
                    lines={page.lines}
                    pageNumber={page.index + 1}
                    pageCount={pages.length}
                    title={title}
                    subtitle={subtitle}
                    finalisLabel={finalisLabel}
                  />
                </div>
              ))}
              {pages.length === 0 && (
                <p className="py-24 text-sm italic text-ink-muted">
                  Preparing document…
                </p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Measurement and export live off-screen at natural A4 size. */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed left-[-100000px] top-0 opacity-0"
      >
        <div ref={measureRef} style={{ width: `${CONTENT_WIDTH_PX}px` }}>
          {score.lines.map((line, index) => (
            <div key={index} data-measure-line className="flow-root">
              <NumberedScoreLineView line={line} />
            </div>
          ))}
        </div>
      </div>

      <div
        ref={exportRef}
        aria-hidden="true"
        className="pointer-events-none fixed left-[-100000px] top-0"
      >
        {pages.map((page) => (
          <A4Page
            key={page.index}
            lines={page.lines}
            pageNumber={page.index + 1}
            pageCount={pages.length}
            title={title}
            subtitle={subtitle}
            finalisLabel={finalisLabel}
          />
        ))}
      </div>
    </div>
  )
}
