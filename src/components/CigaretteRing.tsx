import { useEffect, useRef, useState } from 'react'
import { useLongPress } from '../lib/useLongPress'

type Props = {
  limit: number
  smoked: number
  overLimit: boolean
  onBreak: () => void
}

type Seg = { start: number; end: number }

function polar(cx: number, cy: number, r: number, angleDeg: number) {
  const rad = ((angleDeg - 90) * Math.PI) / 180
  return {
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad),
  }
}

function segmentPath(
  cx: number,
  cy: number,
  innerR: number,
  outerR: number,
  startAngle: number,
  endAngle: number,
): string {
  const large = endAngle - startAngle > 180 ? 1 : 0
  const o1 = polar(cx, cy, outerR, startAngle)
  const o2 = polar(cx, cy, outerR, endAngle)
  const i2 = polar(cx, cy, innerR, endAngle)
  const i1 = polar(cx, cy, innerR, startAngle)

  return [
    `M ${o1.x} ${o1.y}`,
    `A ${outerR} ${outerR} 0 ${large} 1 ${o2.x} ${o2.y}`,
    `L ${i2.x} ${i2.y}`,
    `A ${innerR} ${innerR} 0 ${large} 0 ${i1.x} ${i1.y}`,
    'Z',
  ].join(' ')
}

function gapFor(count: number) {
  return count > 12 ? 1.2 : 2.2
}

function layout(count: number): Seg[] {
  if (count <= 0) return []
  const gap = gapFor(count)
  const slice = 360 / count
  const sweep = slice - gap
  return Array.from({ length: count }, (_, i) => {
    const start = i * slice + gap / 2
    return { start, end: start + sweep }
  })
}

function easeOutCubic(t: number) {
  return 1 - (1 - t) ** 3
}

const BREAK_MS = 320
const MERGE_MS = 520

export function CigaretteRing({ limit, smoked, overLimit, onBreak }: Props) {
  const [progress, setProgress] = useState(0)
  const [breakingIndex, setBreakingIndex] = useState<number | null>(null)
  const [renderSegs, setRenderSegs] = useState<Seg[] | null>(null)
  const [busy, setBusy] = useState(false)
  const breakTimer = useRef<number | null>(null)
  const rafRef = useRef<number | null>(null)

  const remaining = Math.max(0, limit - smoked)
  const segs = renderSegs ?? layout(remaining)

  useEffect(() => {
    return () => {
      if (breakTimer.current !== null) window.clearTimeout(breakTimer.current)
      if (rafRef.current !== null) window.cancelAnimationFrame(rafRef.current)
    }
  }, [])

  const runMerge = (fromCount: number) => {
    const toCount = fromCount - 1
    if (toCount <= 0) {
      onBreak()
      setRenderSegs(null)
      setBusy(false)
      return
    }

    const from = layout(fromCount).slice(0, toCount)
    const to = layout(toCount)
    onBreak()

    const started = performance.now()
    const tick = (now: number) => {
      const t = Math.min(1, (now - started) / MERGE_MS)
      const e = easeOutCubic(t)
      setRenderSegs(
        from.map((seg, i) => ({
          start: seg.start + (to[i].start - seg.start) * e,
          end: seg.end + (to[i].end - seg.end) * e,
        })),
      )
      if (t < 1) {
        rafRef.current = window.requestAnimationFrame(tick)
      } else {
        setRenderSegs(null)
        setBusy(false)
        rafRef.current = null
      }
    }
    rafRef.current = window.requestAnimationFrame(tick)
  }

  const { holding, handlers } = useLongPress({
    ms: 1100,
    disabled: busy,
    onProgress: setProgress,
    onCancel: () => setProgress(0),
    onComplete: () => {
      if (busy) return
      if (breakTimer.current !== null) {
        window.clearTimeout(breakTimer.current)
      }

      if (remaining > 0) {
        setBusy(true)
        setBreakingIndex(remaining - 1)
        setRenderSegs(layout(remaining))
        breakTimer.current = window.setTimeout(() => {
          setBreakingIndex(null)
          runMerge(remaining)
          breakTimer.current = null
        }, BREAK_MS)
      } else {
        onBreak()
      }

      if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
        navigator.vibrate(remaining <= 1 || overLimit ? [12, 40, 12] : 10)
      }
    },
  })

  const size = 320
  const cx = size / 2
  const cy = size / 2
  const outerR = 128
  const innerR = 72

  const displayRemaining =
    breakingIndex !== null ? Math.max(0, remaining - 1) : remaining

  const centerLabel =
    holding && progress > 0
      ? '…'
      : overLimit
        ? `+${smoked - limit}`
        : String(displayRemaining)

  return (
    <div
      className={`ring-wrap${overLimit ? ' is-over' : ''}${segs.length === 0 ? ' is-empty' : ''}`}
    >
      <svg
        className="ring-svg"
        viewBox={`0 0 ${size} ${size}`}
        role="img"
        aria-label={`${displayRemaining} sigara hakkı kaldı`}
      >
        {segs.length === 0 ? (
          <circle
            className="ring-empty"
            cx={cx}
            cy={cy}
            r={(outerR + innerR) / 2}
            fill="none"
            strokeWidth={outerR - innerR}
          />
        ) : (
          segs.map((seg, i) => {
            const isBreaking = breakingIndex === i
            return (
              <path
                key={`seg-${i}`}
                d={segmentPath(cx, cy, innerR, outerR, seg.start, seg.end)}
                className={[
                  'ring-segment',
                  'is-intact',
                  isBreaking ? 'is-breaking' : '',
                ]
                  .filter(Boolean)
                  .join(' ')}
              />
            )
          })
        )}

        <circle
          className="hold-progress-track"
          cx={cx}
          cy={cy}
          r={54}
          fill="none"
        />
        <circle
          className="hold-progress"
          cx={cx}
          cy={cy}
          r={54}
          fill="none"
          style={{
            strokeDasharray: `${2 * Math.PI * 54}`,
            strokeDashoffset: `${2 * Math.PI * 54 * (1 - progress)}`,
            opacity: holding || progress > 0 ? 1 : 0,
          }}
        />
      </svg>

      <button
        type="button"
        className={`hold-btn${holding ? ' is-holding' : ''}`}
        aria-label="Basılı tutarak bir dilimi kır"
        disabled={busy}
        {...handlers}
      >
        <span className="hold-count">{centerLabel}</span>
        <span className="hold-hint">
          {overLimit ? 'hak bitti' : 'basılı tut'}
        </span>
      </button>
    </div>
  )
}
