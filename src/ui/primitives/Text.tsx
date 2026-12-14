import { Text as NativeText, type FontWeight, type TextProps as NativeTextProps } from 'nitro-ui-renderer'
import { fonts } from '../fonts'
import type { ColorRole } from '../theme'
import { useTheme } from '../ThemeProvider'
import type { TypeVariant } from '../tokens'

export type TextTone = 'primary' | 'secondary' | 'tertiary' | 'accent' | 'danger' | 'success' | 'onAccent'

const toneRole: Record<TextTone, ColorRole> = {
  primary: 'textPrimary',
  secondary: 'textSecondary',
  tertiary: 'textTertiary',
  accent: 'accent',
  danger: 'danger',
  success: 'success',
  onAccent: 'onAccent',
}

type DistributiveOmit<T, K extends PropertyKey> = T extends unknown ? Omit<T, K> : never

export type TextProps = DistributiveOmit<NativeTextProps, 'color' | 'fontSize' | 'fontWeight' | 'lineHeight'> & {
  variant?: TypeVariant
  tone?: TextTone
  weight?: FontWeight
  /** Raw color for a value outside the theme. */
  color?: NativeTextProps['color']
}

export function Text({ variant = 'body', tone = 'primary', weight, color, ...rest }: TextProps) {
  const { theme, typography } = useTheme()
  const type = typography[variant]
  return (
    <NativeText
      font={fonts[weight ?? type.fontWeight]}
      fontSize={type.fontSize}
      lineHeight={type.lineHeight}
      color={color ?? theme.colors[toneRole[tone]]}
      {...rest}
    />
  )
}
