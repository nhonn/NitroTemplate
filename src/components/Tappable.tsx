import { useLayoutEffect, useMemo, useRef } from 'react'
import { AnimationCurve, TapGestureRecognizer, View, type ViewProps, type ViewSpec } from 'nitro-ui-renderer'
import { opacity } from '../ui'

/** A quick dim-and-restore so a tap is visible even though it fires on release. */
export function flash(view: ViewSpec) {
  const dim = view.animate(0.06, AnimationCurve.EaseOut, () => {
    view.opacity = opacity.pressed
  })
  dim.startAnimation()
  const restore = view.animate(0.18, AnimationCurve.EaseIn, () => {
    view.opacity = 1
  })
  restore.startAnimation(0.06)
}

/**
 * Calls `onPress` on tap. A tap recognizer, unlike a zero-delay long press, lets a drag that starts on the view
 * scroll its ScrollView.
 */
export function useTap(onPress: (() => void) | undefined, feedback = true) {
  const onPressRef = useRef(onPress)
  useLayoutEffect(() => {
    onPressRef.current = onPress
  }, [onPress])
  return useMemo(() => {
    const recognizer = new TapGestureRecognizer()
    recognizer.onTap = (_, view) => {
      if (onPressRef.current === undefined) return
      if (feedback) flash(view)
      onPressRef.current()
    }
    return [recognizer]
  }, [feedback])
}

export type TappableProps = Omit<ViewProps, 'gestureRecognizers'> & { onPress?: () => void; feedback?: boolean }

export function Tappable({ onPress, feedback = true, ...rest }: TappableProps) {
  const gestures = useTap(onPress, feedback)
  return <View {...rest} gestureRecognizers={onPress === undefined ? undefined : gestures} />
}
