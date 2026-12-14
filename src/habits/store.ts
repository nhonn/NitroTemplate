import { useSyncExternalStore } from 'react'
import { MMKV } from 'nitro-mmkv'
import { addDays, dayKey, type DayKey } from './dates'
import { isDone, type Challenge, type Entry, type Habit, type State } from './model'
import { sampleHabits } from './samples'

const storage = new MMKV({ id: 'dayblock' })
const stateKey = 'state'

function initialState(today: DayKey): State {
  return {
    version: 1,
    challenge: { startedOn: today, length: 66 },
    habits: sampleHabits(today),
    days: {},
    frozenDays: [],
  }
}

function load(): State {
  const saved = storage.getString(stateKey)
  if (saved !== undefined) {
    try {
      const parsed = JSON.parse(saved) as State
      if (parsed.version === 1) return parsed
    } catch (error) {
      console.warn('Discarding unreadable saved state', error)
    }
  }
  return initialState(dayKey())
}

let state = load()
const listeners = new Set<() => void>()

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

function commit(next: State) {
  state = next
  storage.set(stateKey, JSON.stringify(next))
  for (const listener of listeners) listener()
}

export function getState(): State {
  return state
}

export function useAppState(): State {
  return useSyncExternalStore(subscribe, getState)
}

// The current day, re-checked every half minute so the board resets at midnight while the app is open.
let today = dayKey()
const dayListeners = new Set<() => void>()
setInterval(() => {
  const next = dayKey()
  if (next === today) return
  today = next
  for (const listener of dayListeners) listener()
}, 30_000)

export function useToday(): DayKey {
  return useSyncExternalStore(
    (listener) => {
      dayListeners.add(listener)
      return () => dayListeners.delete(listener)
    },
    () => today,
  )
}

function setEntry(day: DayKey, habitId: string, entry: Entry | undefined) {
  const entries = { ...state.days[day] }
  if (entry === undefined) delete entries[habitId]
  else entries[habitId] = entry
  commit({ ...state, days: { ...state.days, [day]: entries } })
}

function newId() {
  return `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`
}

export type TapResult = 'progress' | 'completed' | 'already-done'

/** Adds one step of progress. Returns `completed` when this tap reaches the target. */
export function tapHabit(habit: Habit, day: DayKey): TapResult {
  const entry = state.days[day]?.[habit.id]
  if (isDone(habit, entry)) return 'already-done'
  const progress = Math.min(habit.target, (entry?.progress ?? 0) + habit.step)
  const done = progress >= habit.target
  setEntry(day, habit.id, done ? { progress, doneAt: Date.now() } : { progress })
  return done ? 'completed' : 'progress'
}

export function completeHabit(habit: Habit, day: DayKey) {
  if (isDone(habit, state.days[day]?.[habit.id])) return
  setEntry(day, habit.id, { progress: habit.target, doneAt: Date.now() })
}

export function resetHabit(habit: Habit, day: DayKey) {
  setEntry(day, habit.id, undefined)
}

export function saveHabit(draft: Omit<Habit, 'id' | 'createdOn'> & { id?: string }) {
  const existing = draft.id === undefined ? undefined : state.habits.find((habit) => habit.id === draft.id)
  if (existing === undefined) {
    const habit: Habit = { ...draft, id: newId(), createdOn: today }
    commit({ ...state, habits: [...state.habits, habit] })
  } else {
    const habit: Habit = { ...existing, ...draft, id: existing.id }
    commit({ ...state, habits: state.habits.map((item) => (item.id === habit.id ? habit : item)) })
  }
}

export function deleteHabit(id: string) {
  commit({ ...state, habits: state.habits.filter((habit) => habit.id !== id) })
}

export function setChallengeLength(length: number) {
  const challenge: Challenge = { ...state.challenge, length }
  commit({ ...state, challenge })
}

/** Starts the challenge over from today. Habits stay; history stays for stats. */
export function restartChallenge() {
  commit({ ...state, challenge: { ...state.challenge, startedOn: today } })
}

export function freezeYesterday() {
  const yesterday = addDays(today, -1)
  if (state.frozenDays.includes(yesterday)) return
  commit({ ...state, frozenDays: [...state.frozenDays, yesterday] })
}

export function eraseEverything() {
  commit(initialState(today))
}
