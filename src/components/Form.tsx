import type { ReactNode } from 'react'
import { Text as NativeText, View } from 'nitro-ui-renderer'
import { icons } from '../habits/icons'
import { fonts, palette } from '../ui'
import { Glyph } from './Glyph'
import { Tappable } from './Tappable'

export function SectionLabel({ children }: { children: string }) {
  return (
    <NativeText font={fonts.semibold} fontSize={13} color={palette.ink400} layout={{ marginTop: 22, marginBottom: 8 }}>
      {children.toUpperCase()}
    </NativeText>
  )
}

export function Card({ children, gap = 0 }: { children: ReactNode; gap?: number }) {
  return (
    <View
      layout={{ padding: 4, gap }}
      style={{ background: palette.ink850, cornerRadius: 18, cornerCurve: 'continuous' }}
    >
      {children}
    </View>
  )
}

/** A label with a value and −/+ buttons. */
export function Stepper({
  label,
  value,
  onDecrease,
  onIncrease,
}: {
  label: string
  value: string
  onDecrease: () => void
  onIncrease: () => void
}) {
  const button = (text: string, onPress: () => void) => (
    <Tappable
      onPress={onPress}
      layout={{ width: 40, height: 40, alignItems: 'center', justifyContent: 'center' }}
      style={{ background: palette.ink800, cornerRadius: 12, cornerCurve: 'continuous' }}
    >
      <NativeText font={fonts.semibold} fontSize={20} color={palette.ink100}>
        {text}
      </NativeText>
    </Tappable>
  )
  return (
    <View layout={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, paddingVertical: 8, gap: 10 }}>
      <NativeText font={fonts.medium} fontSize={16} color={palette.ink100} layout={{ flex: 1 }}>
        {label}
      </NativeText>
      {button('−', onDecrease)}
      <NativeText
        font={fonts.semibold}
        fontSize={16}
        color={palette.ink100}
        textAlign="center"
        layout={{ minWidth: 72 }}
      >
        {value}
      </NativeText>
      {button('+', onIncrease)}
    </View>
  )
}

/** Equal-width options; the selected one is filled. */
export function Segmented<Value extends string>({
  options,
  value,
  onChange,
}: {
  options: { value: Value; label: string }[]
  value: Value
  onChange: (value: Value) => void
}) {
  return (
    <View layout={{ flexDirection: 'row', gap: 4 }}>
      {options.map((option) => {
        const selected = option.value === value
        return (
          <Tappable
            key={option.value}
            onPress={() => onChange(option.value)}
            layout={{ flex: 1, height: 40, alignItems: 'center', justifyContent: 'center' }}
            style={{ background: selected ? palette.ink700 : undefined, cornerRadius: 14, cornerCurve: 'continuous' }}
          >
            <NativeText font={fonts.semibold} fontSize={15} color={selected ? palette.ink100 : palette.ink400}>
              {option.label}
            </NativeText>
          </Tappable>
        )
      })}
    </View>
  )
}

/** A full-width row action, such as "Mark done today". */
export function RowButton({
  label,
  detail,
  onPress,
  tone = 'plain',
}: {
  label: string
  detail?: string
  onPress: () => void
  tone?: 'plain' | 'danger' | 'accent'
}) {
  const color = tone === 'danger' ? palette.red300 : tone === 'accent' ? palette.orange400 : palette.ink100
  return (
    <Tappable
      onPress={onPress}
      layout={{ flexDirection: 'row', alignItems: 'center', minHeight: 48, paddingHorizontal: 12, gap: 8 }}
    >
      <NativeText font={fonts.medium} fontSize={16} color={color} layout={{ flex: 1 }}>
        {label}
      </NativeText>
      {detail === undefined ? null : (
        <NativeText font={fonts.regular} fontSize={15} color={palette.ink400}>
          {detail}
        </NativeText>
      )}
      <Glyph image={icons.chevronRight} size={20} color={palette.ink400} />
    </Tappable>
  )
}

export function Separator() {
  return <View layout={{ height: 1, marginHorizontal: 12 }} style={{ background: palette.ink800 }} />
}
