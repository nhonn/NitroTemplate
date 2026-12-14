import type { BlockColor } from '../ui'
import type { DayKey } from './dates'
import type { IconName } from './icons'

export type Difficulty = 'easy' | 'medium' | 'hard'

export type Habit = {
  id: string
  title: string
  icon: IconName
  color: BlockColor
  /** Amount that completes the habit for the day, in `unit`. 1 with an empty unit is a simple check-off. */
  target: number
  unit: string
  /** Amount one tap on the block adds. */
  step: number
  difficulty: Difficulty
  /** Optional "by" time, in minutes after midnight. */
  dueBy?: number
  createdOn: DayKey
}

/** Today's progress on one habit. `doneAt` orders completions, which replays the board's shape. */
export type Entry = { progress: number; doneAt?: number }

export type Challenge = { startedOn: DayKey; length: number }

export type State = {
  version: 1
  challenge: Challenge
  habits: Habit[]
  days: Record<DayKey, Record<string, Entry>>
  /** Days kept in streaks by spending a gem. */
  frozenDays: DayKey[]
}

export const challengeLengths = [21, 30, 66, 100] as const

export const pointsFor: Record<Difficulty, number> = { easy: 8, medium: 12, hard: 20 }

/** Board weight: harder habits get bigger blocks. */
export const weightFor: Record<Difficulty, number> = { easy: 1, medium: 1.6, hard: 2.4 }

export function isDone(habit: Habit, entry: Entry | undefined): boolean {
  return entry !== undefined && entry.progress >= habit.target
}

export function formatAmount(value: number): string {
  return Number.isInteger(value) ? String(value) : value.toFixed(1)
}

/** `0 / 5 km`, or `By 7:00 am` style text for check-off habits. */
export function progressLabel(habit: Habit, entry: Entry | undefined): string {
  const progress = Math.min(entry?.progress ?? 0, habit.target)
  const unit = habit.unit === '' ? '' : ` ${habit.unit}`
  return `${formatAmount(progress)} / ${formatAmount(habit.target)}${unit}`
}

/** `2,592`. Hermes builds may lack Intl, so group digits by hand. */
export function formatCount(value: number): string {
  return String(Math.round(value)).replace(/\B(?=(\d{3})+(?!\d))/g, ',')
}
