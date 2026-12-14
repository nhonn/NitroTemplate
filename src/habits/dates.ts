/** A local calendar day as `YYYY-MM-DD`. Habits reset at local midnight. */
export type DayKey = string

const pad = (value: number) => String(value).padStart(2, '0')

export function dayKey(date: Date = new Date()): DayKey {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

/** Noon avoids daylight-saving shifts moving the date when adding days. */
export function parseDay(key: DayKey): Date {
  const [year, month, day] = key.split('-').map(Number)
  return new Date(year!, month! - 1, day!, 12)
}

export function addDays(key: DayKey, days: number): DayKey {
  const date = parseDay(key)
  date.setDate(date.getDate() + days)
  return dayKey(date)
}

/** Whole days from `from` to `to`; negative when `to` is earlier. */
export function daysBetween(from: DayKey, to: DayKey): number {
  return Math.round((parseDay(to).getTime() - parseDay(from).getTime()) / 86_400_000)
}

const weekdayLetters = ['S', 'M', 'T', 'W', 'T', 'F', 'S']
const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

export function weekdayLetter(key: DayKey): string {
  return weekdayLetters[parseDay(key).getDay()]!
}

export function shortDate(key: DayKey): string {
  const date = parseDay(key)
  return `${monthNames[date.getMonth()]} ${date.getDate()}`
}

/** `7:00 am` for minutes after midnight. */
export function formatTime(minutes: number): string {
  const hours = Math.floor(minutes / 60) % 24
  const suffix = hours < 12 ? 'am' : 'pm'
  return `${hours % 12 === 0 ? 12 : hours % 12}:${pad(minutes % 60)} ${suffix}`
}
