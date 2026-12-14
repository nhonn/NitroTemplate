import type { ReactNode } from 'react'
import { ScrollView, ScrollViewContent, Text as NativeText, useSafeAreaInsets } from 'nitro-ui-renderer'
import { fonts, palette } from '../ui'
import { tabBarHeight } from './TabBar'

/** A tab's scrolling page with a large title, padded clear of the floating tab bar. */
export function TabPage({ title, children }: { title: string; children: ReactNode }) {
  const insets = useSafeAreaInsets()
  return (
    <ScrollView layout={{ flex: 1 }} contentInsetAdjustmentBehavior="never" showsVerticalScrollIndicator={false}>
      <ScrollViewContent
        layout={{
          paddingTop: insets.top + 16,
          paddingHorizontal: 16,
          paddingBottom: tabBarHeight + Math.max(insets.bottom, 12) + 24,
        }}
      >
        <NativeText font={fonts.semibold} fontSize={34} lineHeight={40} color={palette.ink100}>
          {title}
        </NativeText>
        {children}
      </ScrollViewContent>
    </ScrollView>
  )
}
