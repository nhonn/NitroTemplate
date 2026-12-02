import type { Animator, ViewSpec } from 'nitro-ui-renderer'
import { motion } from './tokens'

export type DurationToken = keyof typeof motion.duration
export type CurveToken = keyof typeof motion.curve
export type SpringToken = keyof typeof motion.spring

/** Runs a tokenized timing animation on a native view and starts it. */
export function animate(
  view: ViewSpec,
  changes: () => void,
  duration: DurationToken = 'normal',
  curve: CurveToken = 'standard',
): Animator {
  const animator = view.animate(motion.duration[duration], motion.curve[curve], changes)
  animator.startAnimation()
  return animator
}

/** Runs a tokenized spring animation on a native view and starts it. */
export function spring(view: ViewSpec, changes: () => void, preset: SpringToken = 'snappy'): Animator {
  const { duration, dampingRatio } = motion.spring[preset]
  const animator = view.animateSpring(duration, dampingRatio, changes)
  animator.startAnimation()
  return animator
}
