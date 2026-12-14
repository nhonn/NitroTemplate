import { Application, Text as NativeText, View, useSafeAreaInsets, type ImageProps } from 'nitro-ui-renderer'
import { fonts, palette } from '../ui'
import { Glyph } from './Glyph'
import { Tappable } from './Tappable'

export type TabItem<Name extends string> = { name: Name; label: string; icon: NonNullable<ImageProps['image']> }

export const tabBarHeight = 60

// Android before 12 cannot draw shadows and throws on a nonempty list.
const shadow = Application.supportsShadows ? [{ offsetX: 0, offsetY: 8, blurRadius: 24, color: 0x00000080 }] : []

/** Floating bar: the current tab is an orange pill with its label, the others are icons. */
export function TabBar<Name extends string>({
  tabs,
  current,
  onSelect,
}: {
  tabs: TabItem<Name>[]
  current: Name
  onSelect: (name: Name) => void
}) {
  const insets = useSafeAreaInsets()
  return (
    <View
      layout={{ position: 'absolute', left: 0, right: 0, bottom: Math.max(insets.bottom, 12), alignItems: 'center' }}
      isUserInteractionEnabled
    >
      <View
        layout={{ flexDirection: 'row', alignItems: 'center', height: tabBarHeight, paddingHorizontal: 8, gap: 4 }}
        style={{
          background: palette.ink850,
          cornerRadius: 22,
          cornerCurve: 'continuous',
          boxShadow: shadow,
        }}
      >
        {tabs.map((tab) => {
          const active = tab.name === current
          return (
            <Tappable
              key={tab.name}
              feedback={!active}
              onPress={() => onSelect(tab.name)}
              layout={{
                flexDirection: 'row',
                alignItems: 'center',
                gap: 8,
                height: 44,
                minWidth: 52,
                justifyContent: 'center',
                paddingHorizontal: active ? 16 : 12,
              }}
              style={{
                background: active ? palette.orange400 : undefined,
                cornerRadius: 15,
                cornerCurve: 'continuous',
              }}
            >
              <Glyph image={tab.icon} size={22} color={active ? palette.ink950 : palette.ink300} />
              {active ? (
                <NativeText font={fonts.semibold} fontSize={16} color={palette.ink950}>
                  {tab.label}
                </NativeText>
              ) : null}
            </Tappable>
          )
        })}
      </View>
    </View>
  )
}
