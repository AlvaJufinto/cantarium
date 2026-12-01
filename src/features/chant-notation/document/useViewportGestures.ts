import {
  useLayoutEffect,
  useRef,
  type PointerEvent as ReactPointerEvent,
  type RefObject,
} from 'react'
import { MAX_ZOOM, MIN_ZOOM } from './constants.ts'

const clampZoom = (zoom: number) =>
  Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, zoom))

interface Point {
  x: number
  y: number
}

interface PinchState {
  startDistance: number
  startZoom: number
  /** Page-space point under the two fingers when the pinch began. */
  contentX: number
  contentY: number
}

interface ScrollAnchor {
  contentX: number
  contentY: number
  /** Viewport-space point that should stay over the content point. */
  pointX: number
  pointY: number
}

const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y)

/**
 * Touch navigation for the page viewport: one finger pans, two fingers pinch to
 * zoom around their midpoint. Pointer capture keeps the gesture alive when a
 * finger leaves the viewport.
 *
 * Zoom is applied through `zoom` state; a layout effect re-anchors the scroll
 * position after the new scale is laid out, so pinching does not drag the page
 * sideways.
 */
export function useViewportGestures(
  viewportRef: RefObject<HTMLDivElement | null>,
  zoomRef: { current: number },
  zoom: number,
  onZoom: (zoom: number) => void,
  onManualZoomStart: () => void,
) {
  const pointers = useRef(new Map<number, Point>())
  const pinch = useRef<PinchState | null>(null)
  const anchor = useRef<ScrollAnchor | null>(null)

  const beginPinch = () => {
    const viewport = viewportRef.current
    if (!viewport) return
    const [a, b] = [...pointers.current.values()]
    if (!a || !b) return

    const rect = viewport.getBoundingClientRect()
    const centerX = (a.x + b.x) / 2
    const centerY = (a.y + b.y) / 2

    pinch.current = {
      startDistance: Math.max(1, distance(a, b)),
      startZoom: zoomRef.current,
      contentX: (viewport.scrollLeft + centerX - rect.left) / zoomRef.current,
      contentY: (viewport.scrollTop + centerY - rect.top) / zoomRef.current,
    }
    onManualZoomStart()
  }

  const onPointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    const viewport = viewportRef.current
    if (!viewport) return
    try {
      viewport.setPointerCapture(event.pointerId)
    } catch {
      // Pointer capture is an optimisation; the gesture still works without it.
    }
    pointers.current.set(event.pointerId, {
      x: event.clientX,
      y: event.clientY,
    })
    if (pointers.current.size === 2) beginPinch()
  }

  const onPointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    const viewport = viewportRef.current
    if (!viewport) return
    const previous = pointers.current.get(event.pointerId)
    if (!previous) return
    pointers.current.set(event.pointerId, {
      x: event.clientX,
      y: event.clientY,
    })

    if (pointers.current.size === 1 && !pinch.current) {
      viewport.scrollLeft -= event.clientX - previous.x
      viewport.scrollTop -= event.clientY - previous.y
      return
    }

    if (pinch.current && pointers.current.size === 2) {
      const [a, b] = [...pointers.current.values()]
      if (!a || !b) return

      const rect = viewport.getBoundingClientRect()
      const centerX = (a.x + b.x) / 2
      const centerY = (a.y + b.y) / 2
      const next = clampZoom(
        (pinch.current.startZoom * distance(a, b)) / pinch.current.startDistance,
      )
      const pointX = centerX - rect.left
      const pointY = centerY - rect.top

      if (Math.abs(next - zoomRef.current) < 0.002) {
        // Both fingers moved together: pan without changing scale.
        viewport.scrollLeft = pinch.current.contentX * zoomRef.current - pointX
        viewport.scrollTop = pinch.current.contentY * zoomRef.current - pointY
        return
      }

      zoomRef.current = next
      anchor.current = {
        contentX: pinch.current.contentX,
        contentY: pinch.current.contentY,
        pointX,
        pointY,
      }
      onZoom(next)
    }
  }

  const endPointer = (event: ReactPointerEvent<HTMLDivElement>) => {
    pointers.current.delete(event.pointerId)
    if (pointers.current.size < 2) pinch.current = null
  }

  useLayoutEffect(() => {
    const pending = anchor.current
    if (!pending) return
    anchor.current = null
    const viewport = viewportRef.current
    if (!viewport) return
    viewport.scrollLeft =
      pending.contentX * zoomRef.current - pending.pointX
    viewport.scrollTop = pending.contentY * zoomRef.current - pending.pointY
  }, [zoom, viewportRef, zoomRef])

  return {
    onPointerDown,
    onPointerMove,
    onPointerUp: endPointer,
    onPointerCancel: endPointer,
  }
}
