import { useCallback, useRef, useState, type MouseEvent, type PointerEvent } from 'react'

type Options = {
  ms?: number
  onStart?: () => void
  onCancel?: () => void
  onComplete: () => void
  onProgress?: (progress: number) => void
  disabled?: boolean
}

export function useLongPress({
  ms = 1100,
  onStart,
  onCancel,
  onComplete,
  onProgress,
  disabled = false,
}: Options) {
  const [holding, setHolding] = useState(false)
  const timerRef = useRef<number | null>(null)
  const rafRef = useRef<number | null>(null)
  const startRef = useRef(0)
  const activeRef = useRef(false)

  const clear = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current)
      timerRef.current = null
    }
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current)
      rafRef.current = null
    }
  }, [])

  const cancel = useCallback(() => {
    if (!activeRef.current) return
    activeRef.current = false
    setHolding(false)
    clear()
    onProgress?.(0)
    onCancel?.()
  }, [clear, onCancel, onProgress])

  const tick = useCallback(() => {
    const elapsed = performance.now() - startRef.current
    const progress = Math.min(1, elapsed / ms)
    onProgress?.(progress)
    if (progress < 1 && activeRef.current) {
      rafRef.current = window.requestAnimationFrame(tick)
    }
  }, [ms, onProgress])

  const start = useCallback(
    (event: PointerEvent) => {
      if (disabled) return
      if (event.button !== 0) return
      event.preventDefault()
      ;(event.currentTarget as HTMLElement).setPointerCapture?.(event.pointerId)
      activeRef.current = true
      setHolding(true)
      startRef.current = performance.now()
      onStart?.()
      onProgress?.(0)
      rafRef.current = window.requestAnimationFrame(tick)
      timerRef.current = window.setTimeout(() => {
        activeRef.current = false
        setHolding(false)
        clear()
        onProgress?.(1)
        onComplete()
      }, ms)
    },
    [clear, disabled, ms, onComplete, onProgress, onStart, tick],
  )

  return {
    holding,
    handlers: {
      onPointerDown: start,
      onPointerUp: cancel,
      onPointerLeave: cancel,
      onPointerCancel: cancel,
      onContextMenu: (e: MouseEvent) => e.preventDefault(),
    },
  }
}
