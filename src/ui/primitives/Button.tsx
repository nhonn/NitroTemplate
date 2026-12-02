import { useLayoutEffect, useMemo, useRef } from 'react'
import {
  GestureRecognizerState,
  LongPressGestureRecognizer,
  Image,
  View,
  type ImageProps,
  type ViewSpec,
} from 'nitro-ui-renderer'
import { isLiquidGlassSupported, LiquidGlassView } from 'nitro-ui-glass'
import { compose, type Layout } from '../compose'
import { animate } from '../motion'
import type { ButtonSize, ButtonVariant } from '../theme'
import { useTheme } from '../ThemeProvider'
import { minTapTarget, opacity } from '../tokens'
import { Text } from './Text'

export type ButtonProps = {
  label: string
  onPress?: () => void
  variant?: ButtonVariant
  size?: ButtonSize
  disabled?: boolean
  icon?: ImageProps['image']
  /** Stretches to the parent's cross-axis width. */
  fullWidth?: boolean
  layout?: Layout
}

function pressIn(view: ViewSpec) {
  animate(
    view,
    () => {
      view.opacity = opacity.pressed
    },
    'fast',
    'enter',
  )
}

function pressOut(view: ViewSpec) {
  animate(
    view,
    () => {
      view.opacity = 1
    },
    'normal',
    'exit',
  )
}

/**
 * A long press with zero delay reports touch-down (Began) and touch-up (Ended),
 * so one recognizer drives both the pressed state and the action. Moving more than
 * `allowableMovement` points cancels the press. Pressed feedback animates the native
 * view directly, so pressing never re-renders React.
 */
function usePressGesture(onPress: (() => void) | undefined, disabled: boolean, nativeFeedback: boolean) {
  const onPressRef = useRef(onPress)
  useLayoutEffect(() => {
    onPressRef.current = onPress
  }, [onPress])

  const gesture = useMemo(() => {
    const recognizer = new LongPressGestureRecognizer()
    recognizer.minimumPressDuration = 0
    recognizer.onLongPress = (r, view) => {
      switch (r.state) {
        case GestureRecognizerState.Began:
          if (!nativeFeedback) pressIn(view)
          break
        case GestureRecognizerState.Ended:
          if (!nativeFeedback) pressOut(view)
          onPressRef.current?.()
          break
        case GestureRecognizerState.Cancelled:
        case GestureRecognizerState.Failed:
          if (!nativeFeedback) pressOut(view)
          break
      }
    }
    return [recognizer]
  }, [nativeFeedback])

  useLayoutEffect(() => {
    gesture[0]!.isEnabled = !disabled
  }, [gesture, disabled])

  return gesture
}

export function Button({
  label,
  onPress,
  variant = 'primary',
  size = 'md',
  disabled = false,
  icon,
  fullWidth = false,
  layout,
}: ButtonProps) {
  const { theme, typography } = useTheme()
  const tokens = theme.components.button
  const sizeTokens = tokens.sizes[size]
  const colors = tokens.variants[variant]
  const useGlass = variant === 'glass' && isLiquidGlassSupported
  const gestures = usePressGesture(onPress, disabled, useGlass)

  // Visual height follows the size token; the hit target never drops below minTapTarget.
  const padsHitTarget = sizeTokens.height < minTapTarget
  const visualLayout = useMemo<Layout>(
    () => ({
      height: sizeTokens.height,
      paddingHorizontal: sizeTokens.paddingX,
      gap: sizeTokens.gap,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      alignSelf: !padsHitTarget && fullWidth ? 'stretch' : undefined,
    }),
    [sizeTokens, padsHitTarget, fullWidth],
  )
  const hitLayout = useMemo<Layout>(
    () => ({
      minHeight: minTapTarget,
      minWidth: minTapTarget,
      justifyContent: 'center',
      alignSelf: fullWidth ? 'stretch' : undefined,
    }),
    [fullWidth],
  )
  // Order: base (size) → variant → state.
  const visualStyle = useMemo(
    () => ({
      cornerRadius: sizeTokens.radius,
      cornerCurve: 'continuous' as const,
      background: useGlass ? undefined : colors.background,
      opacity: disabled ? opacity.disabled : undefined,
    }),
    [sizeTokens.radius, useGlass, colors.background, disabled],
  )

  // Icons match the label's scaled font size.
  const iconSide = typography[sizeTokens.text].fontSize
  const iconLayout = useMemo(() => ({ width: iconSide, height: iconSide }), [iconSide])
  const iconStyle = useMemo(() => ({ tintColor: colors.label }), [colors.label])
  const content = (
    <>
      {icon === undefined ? null : <Image image={icon} resizeMode="contain" layout={iconLayout} style={iconStyle} />}
      <Text variant={sizeTokens.text} color={colors.label} numberOfLines={1}>
        {label}
      </Text>
    </>
  )

  const visualOuterLayout = compose(visualLayout, padsHitTarget ? undefined : layout)
  const visual = useGlass ? (
    <LiquidGlassView
      interactive={!disabled}
      layout={visualOuterLayout}
      style={visualStyle}
      gestureRecognizers={padsHitTarget ? undefined : gestures}
    >
      {content}
    </LiquidGlassView>
  ) : (
    <View layout={visualOuterLayout} style={visualStyle} gestureRecognizers={padsHitTarget ? undefined : gestures}>
      {content}
    </View>
  )

  if (!padsHitTarget) return visual
  return (
    <View layout={compose(hitLayout, layout)} gestureRecognizers={gestures}>
      {visual}
    </View>
  )
}
