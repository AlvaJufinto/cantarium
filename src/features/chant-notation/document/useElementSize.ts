import { useLayoutEffect, useRef, useState } from 'react'

/** Track an element's inner size, so fit-to-page stays correct on rotation. */
export function useElementSize<T extends HTMLElement>() {
  const ref = useRef<T>(null)
  const [size, setSize] = useState({ width: 0, height: 0 })

  useLayoutEffect(() => {
    const element = ref.current
    if (!element) return

    const update = () => {
      const width = element.clientWidth
      const height = element.clientHeight
      setSize((previous) =>
        previous.width === width && previous.height === height
          ? previous
          : { width, height },
      )
    }

    update()
    const observer = new ResizeObserver(update)
    observer.observe(element)
    // ResizeObserver covers ordinary reflows; window resize/orientation are the
    // explicit hooks for device rotation.
    window.addEventListener('resize', update)
    window.addEventListener('orientationchange', update)
    return () => {
      observer.disconnect()
      window.removeEventListener('resize', update)
      window.removeEventListener('orientationchange', update)
    }
  }, [])

  return { ref, size }
}
