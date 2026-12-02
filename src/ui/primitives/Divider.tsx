import { useMemo } from 'react'
import { View } from 'nitro-ui-renderer'
import { useTheme } from '../ThemeProvider'
import { space, type SpaceToken } from '../tokens'

export type DividerProps = { vertical?: boolean; inset?: SpaceToken }

export function Divider({ vertical = false, inset }: DividerProps) {
  const { theme } = useTheme()
  const { color, thickness } = theme.components.divider
  const margin = inset === undefined ? undefined : space[inset]
  const layout = useMemo(
    () =>
      vertical
        ? { width: thickness, alignSelf: 'stretch' as const, marginVertical: margin }
        : { height: thickness, alignSelf: 'stretch' as const, marginHorizontal: margin },
    [vertical, thickness, margin],
  )
  const style = useMemo(() => ({ background: color }), [color])
  return <View layout={layout} style={style} />
}
