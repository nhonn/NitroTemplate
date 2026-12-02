import { Image, type ImageProps } from 'nitro-ui-renderer'
import type { ColorRole } from '../theme'
import { useTheme } from '../ThemeProvider'
import { iconSize, type IconSize } from '../tokens'

export type IconProps = Omit<ImageProps, 'style'> & {
  size?: IconSize
  /** Tints a single-color icon. Uses tintColor, not a mask, so rows stay cheap to draw. */
  color?: ColorRole
}

const layouts = Object.fromEntries(
  Object.entries(iconSize).map(([key, value]) => [key, { width: value, height: value }]),
) as Record<IconSize, { width: number; height: number }>

const tints = new WeakMap<object, Partial<Record<ColorRole, { tintColor: number }>>>()

export function Icon({ size = 'md', color = 'textPrimary', layout, ...rest }: IconProps) {
  const { theme } = useTheme()
  let byRole = tints.get(theme)
  if (byRole === undefined) {
    byRole = {}
    tints.set(theme, byRole)
  }
  const style = (byRole[color] ??= { tintColor: theme.colors[color] })
  return <Image resizeMode="contain" {...rest} layout={layout ?? layouts[size]} style={style} />
}
