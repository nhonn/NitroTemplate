import { ScrollView, ScrollViewContent, Text as NativeText, View, useSafeAreaInsets } from 'nitro-ui-renderer'
import { Glyph } from '../components/Glyph'
import { ScreenHeader } from '../components/ScreenHeader'
import { Tappable } from '../components/Tappable'
import { formatTime } from '../habits/dates'
import { habitIcons, icons } from '../habits/icons'
import { isDone, pointsFor } from '../habits/model'
import { resetHabit, useAppState, useToday } from '../habits/store'
import { useRootNavigation } from '../navigation'
import { doneSwatch, fonts, palette } from '../ui'

/** Today's finished habits, which have left the board, with a way to put them back. */
export function DoneTodayScreen() {
  const navigation = useRootNavigation()
  const insets = useSafeAreaInsets()
  const state = useAppState()
  const today = useToday()
  const entries = state.days[today]
  const done = state.habits
    .filter((habit) => isDone(habit, entries?.[habit.id]))
    .sort((a, b) => (entries?.[a.id]?.doneAt ?? 0) - (entries?.[b.id]?.doneAt ?? 0))

  return (
    <View layout={{ flex: 1 }} style={{ background: palette.ink950 }}>
      <ScreenHeader title="Done today" onBack={() => navigation.goBack()} />
      <ScrollView layout={{ flex: 1 }} contentInsetAdjustmentBehavior="never">
        <ScrollViewContent layout={{ paddingHorizontal: 16, paddingBottom: insets.bottom + 24, gap: 8 }}>
          {done.length === 0 ? (
            <NativeText font={fonts.regular} fontSize={15} color={palette.ink400} layout={{ marginTop: 12 }}>
              Nothing finished yet today.
            </NativeText>
          ) : null}
          {done.map((habit) => {
            const doneAt = entries?.[habit.id]?.doneAt
            const finished = doneAt === undefined ? undefined : new Date(doneAt)
            const time = finished === undefined ? '' : formatTime(finished.getHours() * 60 + finished.getMinutes())
            return (
              <View
                key={habit.id}
                layout={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12 }}
                style={{ background: palette.ink850, cornerRadius: 18, cornerCurve: 'continuous' }}
              >
                <View
                  layout={{ width: 44, height: 44, alignItems: 'center', justifyContent: 'center' }}
                  style={{ background: doneSwatch.fill, cornerRadius: 12, cornerCurve: 'continuous' }}
                >
                  <Glyph image={habitIcons[habit.icon]} size={22} color={doneSwatch.ink} />
                </View>
                <View layout={{ flex: 1, gap: 2 }}>
                  <NativeText font={fonts.semibold} fontSize={16} color={palette.ink100} numberOfLines={1}>
                    {habit.title}
                  </NativeText>
                  <NativeText font={fonts.regular} fontSize={13} color={palette.ink400}>
                    {[time, `+${pointsFor[habit.difficulty]} points`].filter((part) => part !== '').join(' · ')}
                  </NativeText>
                </View>
                <Tappable
                  onPress={() => resetHabit(habit, today)}
                  layout={{ flexDirection: 'row', alignItems: 'center', gap: 4, height: 36, paddingHorizontal: 12 }}
                  style={{ background: palette.ink800, cornerRadius: 12, cornerCurve: 'continuous' }}
                >
                  <Glyph image={icons.undo} size={16} color={palette.ink100} />
                  <NativeText font={fonts.semibold} fontSize={14} color={palette.ink100}>
                    Undo
                  </NativeText>
                </Tappable>
              </View>
            )
          })}
        </ScrollViewContent>
      </ScrollView>
    </View>
  )
}
