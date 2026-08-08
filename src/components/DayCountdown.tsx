import { useEffect, useRef, useState } from 'react'
import { formatCountdown, msUntilTomorrow, todayKey } from '../lib/date'

type Props = {
  visible: boolean
  onNewDay?: () => void
}

export function DayCountdown({ visible, onNewDay }: Props) {
  const [label, setLabel] = useState(() => formatCountdown(msUntilTomorrow()))
  const dayRef = useRef(todayKey())

  useEffect(() => {
    const tick = () => {
      const key = todayKey()
      if (key !== dayRef.current) {
        dayRef.current = key
        onNewDay?.()
      }
      setLabel(formatCountdown(msUntilTomorrow()))
    }
    tick()
    const id = window.setInterval(tick, 1000)
    return () => window.clearInterval(id)
  }, [onNewDay])

  if (!visible) return null

  return (
    <div className="day-countdown" aria-live="polite">
      <span className="day-countdown-label">Hakkının yenilenmesine</span>
      <span className="day-countdown-time">{label}</span>
    </div>
  )
}
