import type { ReactNode } from 'react'
import { Text as NativeText, type ImageProps } from 'nitro-ui-renderer'
import { fonts, palette } from '../ui'
import { Glyph } from './Glyph'
import { Tappable } from './Tappable'

export type ChipProps = {
  icon: NonNullable<ImageProps['image']>
  label: string
  /** Smaller, dimmer text after the label, such as today's points. */
  extra?: string
  tone?: 'plain' | 'accent'
  onPress?: () => void
  children?: ReactNode
}

const tones = {
  plain: { background: palette.ink850, icon: palette.ink300, label: palette.ink100, extra: palette.ink400 },
  accent: { background: 0x3b2a10ff, icon: palette.orange400, label: palette.orange400, extra: palette.orange400 },
}

export function Chip({ icon, label, extra, tone = 'plain', onPress }: ChipProps) {
  const colors = tones[tone]
  return (
    <Tappable
      onPress={onPress}
      layout={{ flexDirection: 'row', alignItems: 'center', gap: 5, height: 30, paddingHorizontal: 10 }}
      style={{ background: colors.background, cornerRadius: 10, cornerCurve: 'continuous' }}
    >
      <Glyph image={icon} size={15} color={colors.icon} />
      <NativeText font={fonts.semibold} fontSize={15} color={colors.label} numberOfLines={1}>
        {label}
      </NativeText>
      {extra === undefined ? null : (
        <NativeText font={fonts.medium} fontSize={13} color={colors.extra} numberOfLines={1}>
          {extra}
        </NativeText>
      )}
    </Tappable>
  )
}
