import { useMemo } from 'react'
import { View, type StyleProps, type ViewProps } from 'nitro-ui-renderer'
import { compose, type Layout } from '../compose'
import { resolve, type Responsive } from '../responsive'
import type { ColorRole } from '../theme'
import { useBreakpoint, useTheme } from '../ThemeProvider'
import { radius as radii, space, type RadiusToken, type SpaceToken } from '../tokens'

type Direction = NonNullable<Layout['flexDirection']>
type Align = NonNullable<Layout['alignItems']>
type Justify = NonNullable<Layout['justifyContent']>

export type BoxProps = Omit<ViewProps, 'layout' | 'style'> & {
  padding?: Responsive<SpaceToken>
  paddingX?: Responsive<SpaceToken>
  paddingY?: Responsive<SpaceToken>
  margin?: Responsive<SpaceToken>
  gap?: Responsive<SpaceToken>
  direction?: Responsive<Direction>
  align?: Responsive<Align>
  justify?: Responsive<Justify>
  wrap?: boolean
  flex?: number
  background?: ColorRole
  radius?: RadiusToken
  borderColor?: ColorRole
  borderWidth?: number
  /** Raw layout merged last, for values the tokens do not cover. */
  layout?: Layout
  /** Raw style merged last, for values the tokens do not cover. */
  style?: StyleProps
}

const px = (token: SpaceToken | undefined) => (token === undefined ? undefined : space[token])

export function Box({
  padding,
  paddingX,
  paddingY,
  margin,
  gap,
  direction,
  align,
  justify,
  wrap,
  flex,
  background,
  radius,
  borderColor,
  borderWidth,
  layout,
  style,
  children,
  ...rest
}: BoxProps) {
  const { theme } = useTheme()
  const bp = useBreakpoint()
  const p = resolve(padding, bp)
  const pX = resolve(paddingX, bp)
  const pY = resolve(paddingY, bp)
  const m = resolve(margin, bp)
  const g = resolve(gap, bp)
  const dir = resolve(direction, bp)
  const al = resolve(align, bp)
  const ju = resolve(justify, bp)

  const tokenLayout = useMemo<Layout | undefined>(() => {
    if (
      p === undefined &&
      pX === undefined &&
      pY === undefined &&
      m === undefined &&
      g === undefined &&
      dir === undefined &&
      al === undefined &&
      ju === undefined &&
      wrap === undefined &&
      flex === undefined &&
      borderWidth === undefined
    ) {
      return undefined
    }
    return {
      padding: px(p),
      paddingHorizontal: px(pX),
      paddingVertical: px(pY),
      margin: px(m),
      gap: px(g),
      flexDirection: dir,
      alignItems: al,
      justifyContent: ju,
      flexWrap: wrap === undefined ? undefined : wrap ? 'wrap' : 'nowrap',
      flex,
      borderWidth,
    }
  }, [p, pX, pY, m, g, dir, al, ju, wrap, flex, borderWidth])

  const tokenStyle = useMemo<StyleProps | undefined>(() => {
    if (background === undefined && radius === undefined && borderColor === undefined) return undefined
    return {
      background: background === undefined ? undefined : theme.colors[background],
      cornerRadius: radius === undefined ? undefined : radii[radius],
      borderColor: borderColor === undefined ? undefined : theme.colors[borderColor],
    }
  }, [theme, background, radius, borderColor])

  return (
    <View {...rest} layout={compose(tokenLayout, layout)} style={compose(tokenStyle, style)}>
      {children}
    </View>
  )
}
