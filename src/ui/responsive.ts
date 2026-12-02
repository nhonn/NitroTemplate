import type { Breakpoint } from './tokens'

/** A value, or values per window size class; the largest class not above the current one wins. */
export type Responsive<T extends string | number> = T | Partial<Record<Breakpoint, T>>

const order: readonly Breakpoint[] = ['compact', 'medium', 'expanded']

export function resolve<T extends string | number>(
  value: Responsive<T> | undefined,
  breakpoint: Breakpoint,
): T | undefined {
  if (value === undefined || typeof value !== 'object') return value
  for (let i = order.indexOf(breakpoint); i >= 0; i--) {
    const candidate = value[order[i]!]
    if (candidate !== undefined) return candidate
  }
  return undefined
}
