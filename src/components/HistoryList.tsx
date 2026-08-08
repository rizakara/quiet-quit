import { useMemo, useState } from 'react'
import {
  dateKeyFromParts,
  formatMonthLabel,
  monthCells,
  todayKey,
} from '../lib/date'
import { dayStatus, type DayLog } from '../lib/storage'

type Props = {
  logs: Map<string, DayLog>
  onBack: () => void
}

const WEEKDAYS = ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz']

export function HistoryList({ logs, onBack }: Props) {
  const now = new Date()
  const [cursor, setCursor] = useState({
    year: now.getFullYear(),
    month: now.getMonth(),
  })
  const [selectedKey, setSelectedKey] = useState<string | null>(todayKey())

  const cells = useMemo(
    () => monthCells(cursor.year, cursor.month),
    [cursor.year, cursor.month],
  )

  const today = todayKey()
  const selected = selectedKey ? logs.get(selectedKey) : undefined
  const selectedStatus = dayStatus(selected)

  const canGoNext =
    cursor.year < now.getFullYear() ||
    (cursor.year === now.getFullYear() && cursor.month < now.getMonth())

  const shiftMonth = (delta: number) => {
    setCursor((c) => {
      const date = new Date(c.year, c.month + delta, 1)
      return { year: date.getFullYear(), month: date.getMonth() }
    })
    setSelectedKey(null)
  }

  return (
    <section className="history">
      <header className="history-header">
        <button type="button" className="btn-ghost" onClick={onBack}>
          Geri
        </button>
        <h1 className="history-title">Takvim</h1>
      </header>

      <div className="cal-nav">
        <button
          type="button"
          className="btn-ghost cal-nav-btn"
          aria-label="Önceki ay"
          onClick={() => shiftMonth(-1)}
        >
          ‹
        </button>
        <p className="cal-month">{formatMonthLabel(cursor.year, cursor.month)}</p>
        <button
          type="button"
          className="btn-ghost cal-nav-btn"
          aria-label="Sonraki ay"
          disabled={!canGoNext}
          onClick={() => shiftMonth(1)}
        >
          ›
        </button>
      </div>

      <div className="cal-grid" role="grid" aria-label="Aylık takvim">
        {WEEKDAYS.map((day) => (
          <span key={day} className="cal-weekday">
            {day}
          </span>
        ))}

        {cells.map((day, index) => {
          if (day === null) {
            return <span key={`pad-${index}`} className="cal-cell is-pad" />
          }

          const key = dateKeyFromParts(cursor.year, cursor.month, day)
          const log = logs.get(key)
          const status = dayStatus(log)
          const isFuture = key > today
          const isToday = key === today

          return (
            <button
              key={key}
              type="button"
              className={[
                'cal-cell',
                `is-${status}`,
                isToday ? 'is-today' : '',
                isFuture ? 'is-future' : '',
                selectedKey === key ? 'is-selected' : '',
              ]
                .filter(Boolean)
                .join(' ')}
              disabled={isFuture || status === 'empty'}
              onClick={() => setSelectedKey(key)}
              aria-label={`${day} ${formatMonthLabel(cursor.year, cursor.month)}`}
            >
              {day}
            </button>
          )
        })}
      </div>

      <div className="cal-legend">
        <span className="cal-legend-item is-under">Hak içinde</span>
        <span className="cal-legend-item is-met">Tam hak</span>
        <span className="cal-legend-item is-over">Fazla</span>
      </div>

      <p className="cal-detail" aria-live="polite">
        {selected ? (
          <>
            <strong>
              {selected.smoked}/{selected.limit}
            </strong>
            <span>
              {selectedStatus === 'over'
                ? ` · +${selected.smoked - selected.limit} fazla`
                : selectedStatus === 'under'
                  ? ` · ${selected.limit - selected.smoked} kaldı`
                  : ' · tam hak'}
            </span>
          </>
        ) : (
          <span className="cal-detail-empty">Bir gün seç</span>
        )}
      </p>
    </section>
  )
}
