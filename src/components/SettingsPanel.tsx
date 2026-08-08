import { useState } from 'react'
import { useLongPress } from '../lib/useLongPress'
import type { Theme } from '../lib/theme'

type Props = {
  initialLimit: number
  theme: Theme
  onThemeChange: (theme: Theme) => void
  onSaveLimit: (limit: number) => void
  onResetToday: () => void
  onBack: () => void
}

export function SettingsPanel({
  initialLimit,
  theme,
  onThemeChange,
  onSaveLimit,
  onResetToday,
  onBack,
}: Props) {
  const [limit, setLimit] = useState(initialLimit)
  const [confirmReset, setConfirmReset] = useState(false)
  const [resetProgress, setResetProgress] = useState(0)
  const dark = theme === 'dark'

  const { holding, handlers } = useLongPress({
    ms: 1600,
    disabled: !confirmReset,
    onProgress: setResetProgress,
    onCancel: () => setResetProgress(0),
    onComplete: () => {
      setResetProgress(0)
      setConfirmReset(false)
      if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
        navigator.vibrate(12)
      }
      onResetToday()
    },
  })

  return (
    <section className="settings">
      <header className="history-header">
        <button type="button" className="btn-ghost" onClick={onBack}>
          Geri
        </button>
        <h1 className="history-title">Ayarlar</h1>
      </header>

      <div className="settings-block">
        <div className="settings-row">
          <div className="settings-copy">
            <p className="settings-label">Görünüm</p>
            <p className="settings-hint">{dark ? 'Koyu mod' : 'Açık mod'}</p>
          </div>
          <button
            type="button"
            className={`theme-switch${dark ? ' is-on' : ''}`}
            role="switch"
            aria-checked={dark}
            aria-label="Koyu mod"
            onClick={() => onThemeChange(dark ? 'light' : 'dark')}
          >
            <span className="theme-switch-knob" />
          </button>
        </div>
      </div>

      <div className="settings-block">
        <p className="settings-label">Günlük hak</p>
        <p className="settings-hint">
          Çember yeni hakka göre yenilenir. Bugün içilenler aynı kalır.
        </p>

        <div className="stepper settings-stepper" role="group" aria-label="Günlük hak">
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

        <button
          type="button"
          className="btn-primary settings-save"
          onClick={() => onSaveLimit(limit)}
        >
          Kaydet
        </button>
      </div>

      <div className="settings-block">
        <p className="settings-label">Bugünü sıfırla</p>
        <p className="settings-hint">
          {confirmReset
            ? 'Emin misin? Onaylamak için basılı tut.'
            : 'Bugün içilenleri siler; haklar yeniden dolar.'}
        </p>

        {!confirmReset ? (
          <button
            type="button"
            className="btn-danger settings-reset"
            onClick={() => setConfirmReset(true)}
          >
            Sıfırla
          </button>
        ) : (
          <div className="reset-confirm">
            <button
              type="button"
              className={`btn-danger settings-reset reset-hold${holding ? ' is-holding' : ''}`}
              aria-label="Sıfırlamak için basılı tut"
              {...handlers}
            >
              <span
                className="reset-hold-fill"
                style={{ transform: `scaleX(${resetProgress})` }}
              />
              <span className="reset-hold-label">
                {holding ? 'Basılı tut…' : 'Emin misin? Basılı tut'}
              </span>
            </button>
            <button
              type="button"
              className="btn-ghost"
              onClick={() => {
                setConfirmReset(false)
                setResetProgress(0)
              }}
            >
              Vazgeç
            </button>
          </div>
        )}
      </div>
    </section>
  )
}
