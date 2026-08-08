import { todayKey } from './date'

export type DayLog = {
  date: string
  limit: number
  smoked: number
}

export type AppState = {
  dailyLimit: number
  today: DayLog
  history: DayLog[]
  setupComplete: boolean
}

const STORAGE_KEY = 'quiet-quit-state-v1'
const HISTORY_LIMIT = 366

function createFreshState(limit = 10): AppState {
  const date = todayKey()
  return {
    dailyLimit: limit,
    setupComplete: false,
    today: { date, limit, smoked: 0 },
    history: [],
  }
}

function clampLimit(n: number): number {
  return Math.min(20, Math.max(1, Math.round(n)))
}

/** Roll today into history if the calendar day changed. */
export function rollForward(state: AppState, now = new Date()): AppState {
  const today = todayKey(now)
  if (state.today.date === today) return state

  const previous = state.today
  const history = [previous, ...state.history.filter((d) => d.date !== previous.date)]
    .slice(0, HISTORY_LIMIT)

  return {
    ...state,
    history,
    today: {
      date: today,
      limit: state.dailyLimit,
      smoked: 0,
    },
  }
}

export function loadState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return createFreshState()
    const parsed = JSON.parse(raw) as AppState
    if (
      typeof parsed.dailyLimit !== 'number' ||
      !parsed.today ||
      !Array.isArray(parsed.history)
    ) {
      return createFreshState()
    }
    return rollForward({
      ...parsed,
      setupComplete: Boolean(parsed.setupComplete),
      dailyLimit: clampLimit(parsed.dailyLimit),
    })
  } catch {
    return createFreshState()
  }
}

export function saveState(state: AppState): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
}

export function completeSetup(state: AppState, limit: number): AppState {
  const dailyLimit = clampLimit(limit)
  return {
    ...state,
    setupComplete: true,
    dailyLimit,
    today: {
      ...state.today,
      limit: dailyLimit,
    },
  }
}

export function updateDailyLimit(state: AppState, limit: number): AppState {
  const dailyLimit = clampLimit(limit)
  return {
    ...state,
    dailyLimit,
    today: {
      ...state.today,
      limit: dailyLimit,
    },
  }
}

export function smokeOne(state: AppState): AppState {
  return {
    ...state,
    today: {
      ...state.today,
      smoked: state.today.smoked + 1,
    },
  }
}

export function undoSmoke(state: AppState): AppState {
  if (state.today.smoked <= 0) return state
  return {
    ...state,
    today: {
      ...state.today,
      smoked: state.today.smoked - 1,
    },
  }
}

/** Bugünkü içilen sayısını sıfırla */
export function resetToday(state: AppState): AppState {
  return {
    ...state,
    today: {
      ...state.today,
      smoked: 0,
    },
  }
}

export function remaining(day: DayLog): number {
  return Math.max(0, day.limit - day.smoked)
}

export function isOverLimit(day: DayLog): boolean {
  return day.smoked > day.limit
}

export function recentHistory(state: AppState, days = 7): DayLog[] {
  const rolled = rollForward(state)
  return [rolled.today, ...rolled.history].slice(0, days)
}

export function logsByDate(state: AppState): Map<string, DayLog> {
  const rolled = rollForward(state)
  const map = new Map<string, DayLog>()
  for (const day of rolled.history) {
    map.set(day.date, day)
  }
  map.set(rolled.today.date, rolled.today)
  return map
}

export type DayStatus = 'under' | 'met' | 'over' | 'empty'

export function dayStatus(day: DayLog | undefined): DayStatus {
  if (!day) return 'empty'
  if (day.smoked > day.limit) return 'over'
  if (day.smoked < day.limit) return 'under'
  return 'met'
}
