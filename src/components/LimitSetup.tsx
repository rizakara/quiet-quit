import { useState } from 'react'

type Props = {
  initialLimit?: number
  title?: string
  subtitle?: string
  confirmLabel?: string
  onConfirm: (limit: number) => void
  onCancel?: () => void
}

export function LimitSetup({
  initialLimit = 10,
  title = 'Günlük hak',
  subtitle = 'Bugün kendine kaç sigara hakkı bırakıyorsun?',
  confirmLabel = 'Başla',
  onConfirm,
  onCancel,
}: Props) {
  const [limit, setLimit] = useState(initialLimit)

  return (
    <section className="setup">
      <h1 className="brand setup-brand">Quiet Quit</h1>
      <h2 className="setup-title">{title}</h2>
      <p className="setup-sub">{subtitle}</p>

      <div className="stepper" role="group" aria-label="Günlük hak">
        <button
          type="button"
          className="stepper-btn"
          aria-label="Azalt"
          onClick={() => setLimit((n) => Math.max(1, n - 1))}
        >
          −
        </button>
        <div className="stepper-value" aria-live="polite">
          <span className="stepper-num">{limit}</span>
          <span className="stepper-unit">sigara</span>
        </div>
        <button
          type="button"
          className="stepper-btn"
          aria-label="Artır"
          onClick={() => setLimit((n) => Math.min(20, n + 1))}
        >
          +
        </button>
      </div>

      <div className="setup-actions">
        <button
          type="button"
          className="btn-primary"
          onClick={() => onConfirm(limit)}
        >
          {confirmLabel}
        </button>
        {onCancel ? (
          <button type="button" className="btn-ghost" onClick={onCancel}>
            Vazgeç
          </button>
        ) : null}
      </div>
    </section>
  )
}
