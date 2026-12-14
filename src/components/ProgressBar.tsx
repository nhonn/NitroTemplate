import { View } from 'nitro-ui-renderer'
import { palette } from '../ui'

export function ProgressBar({
  value,
  height = 4,
  color = palette.orange400,
}: {
  value: number
  height?: number
  color?: number
}) {
  const ratio = Math.max(0, Math.min(1, value))
  return (
    <View layout={{ height, flexDirection: 'row' }} style={{ background: palette.ink800, cornerRadius: height / 2 }}>
      <View
        layout={{ width: `${Math.round(ratio * 1000) / 10}%`, minWidth: ratio > 0 ? height * 2 : 0 }}
        style={{ background: color, cornerRadius: height / 2 }}
      />
    </View>
  )
}
