import type { ReactNode } from 'react'
import { Text as NativeText, View, useSafeAreaInsets } from 'nitro-ui-renderer'
import { icons } from '../habits/icons'
import { fonts, palette } from '../ui'
import { Glyph } from './Glyph'
import { Tappable } from './Tappable'

/** A pushed screen's top bar: back, a title, and an optional action on the right. */
export function ScreenHeader({ title, onBack, right }: { title: string; onBack?: () => void; right?: ReactNode }) {
  const insets = useSafeAreaInsets()
  return (
    <View
      layout={{
        paddingTop: insets.top + 6,
        paddingHorizontal: 12,
        paddingBottom: 8,
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
      }}
    >
      {onBack === undefined ? null : (
        <Tappable onPress={onBack} layout={{ width: 44, height: 44, alignItems: 'center', justifyContent: 'center' }}>
          <Glyph image={icons.arrowBack} size={24} color={palette.ink100} />
        </Tappable>
      )}
      <NativeText
        font={fonts.semibold}
        fontSize={20}
        color={palette.ink100}
        numberOfLines={1}
        layout={{ flex: 1, marginLeft: onBack === undefined ? 4 : 0 }}
      >
        {title}
      </NativeText>
      {right}
    </View>
  )
}

/** A text action for the header's right side. */
export function HeaderAction({ label, onPress, disabled }: { label: string; onPress: () => void; disabled?: boolean }) {
  return (
    <Tappable
      onPress={disabled ? undefined : onPress}
      layout={{ height: 36, paddingHorizontal: 14, justifyContent: 'center' }}
      style={{ background: disabled ? palette.ink800 : palette.orange400, cornerRadius: 12, cornerCurve: 'continuous' }}
    >
      <NativeText font={fonts.semibold} fontSize={15} color={disabled ? palette.ink400 : palette.ink950}>
        {label}
      </NativeText>
    </Tappable>
  )
}
