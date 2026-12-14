import { addDays, daysBetween, type DayKey } from './dates'
import { isDone, pointsFor, type Habit, type State } from './model'

/** Habits that existed on a day. */
export function habitsOn(state: State, day: DayKey): Habit[] {
  return state.habits.filter((habit) => habit.createdOn <= day)
}

export function doneOn(state: State, habit: Habit, day: DayKey): boolean {
  return isDone(habit, state.days[day]?.[habit.id])
}

export type DaySummary = { day: DayKey; done: number; total: number }

export function summarize(state: State, day: DayKey): DaySummary {
  const habits = habitsOn(state, day)
  return { day, done: habits.filter((habit) => doneOn(state, habit, day)).length, total: habits.length }
}

const isPerfect = (summary: DaySummary) => summary.total > 0 && summary.done === summary.total

/**
 * Consecutive days back from today that pass `kept`. Today counts once it passes, and an unfinished today
 * does not break the streak yet. Frozen days count as kept.
 */
function streakBack(state: State, today: DayKey, earliest: DayKey, kept: (day: DayKey) => boolean): number {
  let count = 0
  let day = kept(today) ? today : addDays(today, -1)
  while (day >= earliest && (kept(day) || state.frozenDays.includes(day))) {
    count++
    day = addDays(day, -1)
  }
  return count
}

export function habitStreak(state: State, habit: Habit, today: DayKey): number {
  return streakBack(state, today, habit.createdOn, (day) => doneOn(state, habit, day))
}

/** Longest run of consecutive kept days for one habit. */
export function bestHabitStreak(state: State, habit: Habit, today: DayKey): number {
  let best = 0
  let run = 0
  for (let day = habit.createdOn; day <= today; day = addDays(day, 1)) {
    if (doneOn(state, habit, day) || state.frozenDays.includes(day)) best = Math.max(best, ++run)
    else run = 0
  }
  return best
}

function firstDay(state: State): DayKey {
  const days = [state.challenge.startedOn, ...state.habits.map((habit) => habit.createdOn), ...Object.keys(state.days)]
  return days.reduce((a, b) => (a < b ? a : b))
}

/** Days in a row with at least one habit done: the flame in the header. */
export function activityStreak(state: State, today: DayKey): number {
  return streakBack(state, today, firstDay(state), (day) => summarize(state, day).done > 0)
}

export function perfectStreak(state: State, today: DayKey): number {
  return streakBack(state, today, firstDay(state), (day) => isPerfect(summarize(state, day)))
}

export function pointsOn(state: State, day: DayKey): number {
  let points = 0
  for (const habit of state.habits) if (doneOn(state, habit, day)) points += pointsFor[habit.difficulty]
  return points
}

export type Totals = { points: number; completions: number; perfectDays: number; activeDays: number }

export function totals(state: State): Totals {
  const result: Totals = { points: 0, completions: 0, perfectDays: 0, activeDays: 0 }
  for (const day of Object.keys(state.days)) {
    const summary = summarize(state, day)
    result.points += pointsOn(state, day)
    result.completions += summary.done
    if (summary.done > 0) result.activeDays++
    if (isPerfect(summary)) result.perfectDays++
  }
  return result
}

/** Every 5 perfect days earns a gem. A gem keeps a missed day in every streak. */
export const perfectDaysPerGem = 5

export function gems(state: State): number {
  return Math.floor(totals(state).perfectDays / perfectDaysPerGem) - state.frozenDays.length
}

/** A gem can save yesterday when it had habits, nothing was done, and it isn't saved yet. */
export function canFreezeYesterday(state: State, today: DayKey): boolean {
  const yesterday = addDays(today, -1)
  const summary = summarize(state, yesterday)
  return (
    gems(state) > 0 &&
    summary.total > 0 &&
    summary.done === 0 &&
    !state.frozenDays.includes(yesterday) &&
    yesterday >= firstDay(state)
  )
}

export type ChallengeProgress = { day: number; length: number; daysLeft: number; finished: boolean }

export function challengeProgress(state: State, today: DayKey): ChallengeProgress {
  const { startedOn, length } = state.challenge
  const day = Math.max(1, daysBetween(startedOn, today) + 1)
  return { day: Math.min(day, length), length, daysLeft: Math.max(0, length - day), finished: day > length }
}

/** Share of possible completions done for one habit since it was created, from 0 to 1. */
export function habitRate(state: State, habit: Habit, today: DayKey): number {
  const days = daysBetween(habit.createdOn, today) + 1
  let done = 0
  for (let day = habit.createdOn; day <= today; day = addDays(day, 1)) if (doneOn(state, habit, day)) done++
  return days <= 0 ? 0 : done / days
}

export type Trophy = {
  id: string
  title: string
  detail: string
  /** Progress toward the goal, from 0 to 1. */
  progress: number
}

export function trophies(state: State, today: DayKey): Trophy[] {
  const total = totals(state)
  const longestHabit = Math.max(0, ...state.habits.map((habit) => bestHabitStreak(state, habit, today)))
  const perfect = perfectStreak(state, today)
  const ratio = (value: number, goal: number) => Math.min(1, value / goal)
  return [
    { id: 'first', title: 'First block', detail: 'Finish any habit', progress: ratio(total.completions, 1) },
    {
      id: 'perfect',
      title: 'Clean board',
      detail: 'Finish every habit in a day',
      progress: ratio(total.perfectDays, 1),
    },
    { id: 'streak3', title: 'Warming up', detail: 'Keep a habit 3 days in a row', progress: ratio(longestHabit, 3) },
    {
      id: 'streak7',
      title: 'One week strong',
      detail: 'Keep a habit 7 days in a row',
      progress: ratio(longestHabit, 7),
    },
    { id: 'perfect7', title: 'Perfect week', detail: '7 clean boards in a row', progress: ratio(perfect, 7) },
    {
      id: 'streak21',
      title: 'Taking root',
      detail: 'Keep a habit 21 days in a row',
      progress: ratio(longestHabit, 21),
    },
    {
      id: 'streak66',
      title: 'Second nature',
      detail: 'Keep a habit 66 days in a row',
      progress: ratio(longestHabit, 66),
    },
    { id: 'done100', title: 'Century', detail: 'Finish 100 habits', progress: ratio(total.completions, 100) },
    { id: 'points1000', title: 'Four digits', detail: 'Earn 1,000 points', progress: ratio(total.points, 1000) },
    { id: 'points5000', title: 'High score', detail: 'Earn 5,000 points', progress: ratio(total.points, 5000) },
  ]
}
