import { useMemo } from 'react'
import { Application, View, type StyleProps, type ViewProps } from 'nitro-ui-renderer'
import { compose, type Layout } from '../compose'
import { useTheme } from '../ThemeProvider'
import { space, type SpaceToken } from '../tokens'

export type CardProps = Omit<ViewProps, 'layout' | 'style'> & {
  padding?: SpaceToken
  /** Casts the theme shadow; ignored where shadows are unsupported (Android < 12). */
  elevated?: boolean
  layout?: Layout
  style?: StyleProps
}

export function Card({ padding, elevated = false, layout, style, children, ...rest }: CardProps) {
  const { theme } = useTheme()
  const card = theme.components.card
  const baseLayout = useMemo<Layout>(
    () => ({ padding: padding === undefined ? card.padding : space[padding] }),
    [padding, card.padding],
  )
  const baseStyle = useMemo<StyleProps>(
    () => ({
      background: card.background,
      cornerRadius: card.radius,
      cornerCurve: 'continuous',
      boxShadow: elevated && Application.supportsShadows ? card.shadow : undefined,
    }),
    [card, elevated],
  )
  return (
    <View {...rest} layout={compose(baseLayout, layout)} style={compose(baseStyle, style)}>
      {children}
    </View>
  )
}
