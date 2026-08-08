import { useCallback, useEffect, useRef, useState } from 'react'
import { CalendarIcon } from './components/CalendarIcon'
import { CigaretteRing } from './components/CigaretteRing'
import { DayCountdown } from './components/DayCountdown'
import { HistoryList } from './components/HistoryList'
import { LimitSetup } from './components/LimitSetup'
import { OverLimitBanner } from './components/OverLimitBanner'
import { SettingsIcon } from './components/SettingsIcon'
import { SettingsPanel } from './components/SettingsPanel'
import {
  completeSetup,
  isOverLimit,
  loadState,
  logsByDate,
  remaining,
  resetToday,
  saveState,
  smokeOne,
  undoSmoke,
  updateDailyLimit,
  type AppState,
} from './lib/storage'
import { applyTheme, loadTheme, saveTheme, type Theme } from './lib/theme'
import './styles.css'

type View = 'main' | 'history' | 'settings'

const UNDO_MS = 6500

function persist(next: AppState) {
  saveState(next)
  return next
}

export default function App() {
  const [state, setState] = useState<AppState>(() => loadState())
  const [view, setView] = useState<View>('main')
  const [canUndo, setCanUndo] = useState(false)
  const undoTimer = useRef<number | null>(null)
  const [theme, setTheme] = useState<Theme>(() => {
    const initial = loadTheme()
    applyTheme(initial)
    return initial
  })

  const clearUndo = useCallback(() => {
    setCanUndo(false)
    if (undoTimer.current !== null) {
      window.clearTimeout(undoTimer.current)
      undoTimer.current = null
    }
  }, [])

  const armUndo = useCallback(() => {
    setCanUndo(true)
    if (undoTimer.current !== null) window.clearTimeout(undoTimer.current)
    undoTimer.current = window.setTimeout(() => {
      setCanUndo(false)
      undoTimer.current = null
    }, UNDO_MS)
  }, [])

  useEffect(() => {
    applyTheme(theme)
    saveTheme(theme)
  }, [theme])

  useEffect(() => {
    const syncDay = () => {
      clearUndo()
      setState(persist(loadState()))
    }
    const onVisibility = () => {
      if (document.visibilityState === 'visible') syncDay()
    }
    window.addEventListener('focus', syncDay)
    document.addEventListener('visibilitychange', onVisibility)
    return () => {
      window.removeEventListener('focus', syncDay)
      document.removeEventListener('visibilitychange', onVisibility)
    }
  }, [clearUndo])

  useEffect(() => {
    return () => {
      if (undoTimer.current !== null) window.clearTimeout(undoTimer.current)
    }
  }, [])

  const handleThemeChange = useCallback((next: Theme) => {
    setTheme(next)
  }, [])

  const handleSetup = useCallback((limit: number) => {
    setState((s) => persist(completeSetup(s, limit)))
  }, [])

  const handleBreak = useCallback(() => {
    setState((s) => persist(smokeOne(s)))
    armUndo()
  }, [armUndo])

  const handleUndo = useCallback(() => {
    setState((s) => persist(undoSmoke(s)))
    clearUndo()
  }, [clearUndo])

  const handleNewDay = useCallback(() => {
    clearUndo()
    setState(persist(loadState()))
  }, [clearUndo])

  const handleLimitChange = useCallback((limit: number) => {
    clearUndo()
    setState((s) => persist(updateDailyLimit(s, limit)))
    setView('main')
  }, [clearUndo])

  const handleResetToday = useCallback(() => {
    clearUndo()
    setState((s) => persist(resetToday(s)))
    setView('main')
  }, [clearUndo])

  if (!state.setupComplete) {
    return (
      <div className="app">
        <LimitSetup initialLimit={state.dailyLimit} onConfirm={handleSetup} />
      </div>
    )
  }

  if (view === 'settings') {
    return (
      <div className="app">
        <SettingsPanel
          initialLimit={state.dailyLimit}
          theme={theme}
          onThemeChange={handleThemeChange}
          onSaveLimit={handleLimitChange}
          onResetToday={handleResetToday}
          onBack={() => setView('main')}
        />
      </div>
    )
  }

  if (view === 'history') {
    return (
      <div className="app">
        <HistoryList
          logs={logsByDate(state)}
          onBack={() => setView('main')}
        />
      </div>
    )
  }

  const { today } = state
  const over = isOverLimit(today)
  const left = remaining(today)
  const showUndo = canUndo && today.smoked > 0

  return (
    <div className={`app${over ? ' app-over' : ''}`}>
      <header className="top">
        <p className="brand">Quiet Quit</p>
        <p className="tagline">
          <strong>Büyük değişimler;</strong>
          <br />
          <em>küçük adımlarla</em> başlar.
        </p>
      </header>

      <OverLimitBanner visible={over} />

      <main className="main">
        <CigaretteRing
          limit={today.limit}
          smoked={today.smoked}
          overLimit={over}
          onBreak={handleBreak}
        />

        <div className="summary-block">
          <p className="summary">
            <span>
              {today.smoked} içildi · {today.limit} hak
            </span>
            <span className="summary-remain">
              {over ? `${today.smoked - today.limit} fazla` : `${left} kaldı`}
            </span>
          </p>

          <DayCountdown visible={left === 0} onNewDay={handleNewDay} />

          <div className={`undo-slot${showUndo ? ' is-visible' : ''}`}>
            {showUndo ? (
              <button type="button" className="btn-ghost undo-btn" onClick={handleUndo}>
                Son içileni geri al
              </button>
            ) : null}
          </div>
        </div>
      </main>

      <nav className="nav">
        <button
          type="button"
          className="btn-ghost nav-icon-btn"
          onClick={() => setView('history')}
          aria-label="Takvim"
        >
          <CalendarIcon />
        </button>
        <button
          type="button"
          className="btn-ghost nav-icon-btn"
          onClick={() => setView('settings')}
          aria-label="Ayarlar"
        >
          <SettingsIcon />
        </button>
      </nav>
    </div>
  )
}
