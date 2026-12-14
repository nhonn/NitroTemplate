import { useMemo, useState } from 'react'
import { Text as NativeText, View } from 'nitro-ui-renderer'
import { SectionLabel } from '../components/Form'
import { Glyph } from '../components/Glyph'
import { TabPage } from '../components/Page'
import { ProgressBar } from '../components/ProgressBar'
import { Tappable } from '../components/Tappable'
import { addDays, parseDay, shortDate, type DayKey } from '../habits/dates'
import { habitIcons } from '../habits/icons'
import { formatCount } from '../habits/model'
import {
  activityStreak,
  bestHabitStreak,
  habitRate,
  habitStreak,
  perfectStreak,
  summarize,
  totals,
} from '../habits/stats'
import { useAppState, useToday } from '../habits/store'
import { blockSwatches, fonts, palette } from '../ui'

const weeks = 6
const weekdays = ['M', 'T', 'W', 'T', 'F', 'S', 'S']
/** One hue, dark to bright on the dark board: more done reads as brighter. Index 0 is "nothing done". */
const heat = [palette.ink850, 0x5a3a12ff, 0x8f5d17ff, 0xc47f1cff, palette.orange400]

function heatLevel(done: number, total: number): number {
  if (total === 0 || done === 0) return 0
  return Math.max(1, Math.ceil((done / total) * 4))
}

function StatTile({ label, value, detail }: { label: string; value: string; detail?: string }) {
  return (
    <View
      layout={{ flexGrow: 1, width: '40%', padding: 14, gap: 4 }}
      style={{ background: palette.ink850, cornerRadius: 18, cornerCurve: 'continuous' }}
    >
      <NativeText font={fonts.medium} fontSize={13} color={palette.ink300}>
        {label}
      </NativeText>
      <NativeText font={fonts.semibold} fontSize={30} lineHeight={34} color={palette.ink100}>
        {value}
      </NativeText>
      {detail === undefined ? null : (
        <NativeText font={fonts.regular} fontSize={12} color={palette.ink400}>
          {detail}
        </NativeText>
      )}
    </View>
  )
}

export function StatsScreen() {
  const state = useAppState()
  const today = useToday()
  const [selected, setSelected] = useState<DayKey>(today)
  const all = totals(state)

  // Weeks start on Monday; the grid ends with the current week.
  const gridDays = useMemo(() => {
    const mondayOffset = (parseDay(today).getDay() + 6) % 7
    const start = addDays(today, -mondayOffset - (weeks - 1) * 7)
    return Array.from({ length: weeks * 7 }, (_, index) => addDays(start, index))
  }, [today])
  const selectedSummary = summarize(state, selected)

  return (
    <TabPage title="Stats">
      <View layout={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 16 }}>
        <StatTile label="Points" value={formatCount(all.points)} />
        <StatTile label="Habits done" value={formatCount(all.completions)} />
        <StatTile
          label="Day streak"
          value={String(activityStreak(state, today))}
          detail="Days with at least one habit"
        />
        <StatTile
          label="Clean boards"
          value={String(all.perfectDays)}
          detail={`${perfectStreak(state, today)} in a row now`}
        />
      </View>

      <SectionLabel>Last 6 weeks</SectionLabel>
      <View
        layout={{ padding: 14, gap: 6 }}
        style={{ background: palette.ink850, cornerRadius: 18, cornerCurve: 'continuous' }}
      >
        <View layout={{ flexDirection: 'row', gap: 6 }}>
          {weekdays.map((letter, index) => (
            <NativeText
              key={index}
              font={fonts.medium}
              fontSize={11}
              color={palette.ink400}
              textAlign="center"
              layout={{ flex: 1 }}
            >
              {letter}
            </NativeText>
          ))}
        </View>
        {Array.from({ length: weeks }, (_, week) => (
          <View key={week} layout={{ flexDirection: 'row', gap: 6 }}>
            {gridDays.slice(week * 7, week * 7 + 7).map((day) => {
              const future = day > today
              const summary = summarize(state, day)
              const isSelected = day === selected
              return (
                <Tappable
                  key={day}
                  feedback={false}
                  onPress={future ? undefined : () => setSelected(day)}
                  layout={{ flex: 1, aspectRatio: 1, borderWidth: isSelected ? 2 : 0 }}
                  style={{
                    background: future ? palette.ink900 : heat[heatLevel(summary.done, summary.total)],
                    borderColor: palette.ink100,
                    cornerRadius: 6,
                  }}
                />
              )
            })}
          </View>
        ))}
        <View layout={{ flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 6 }}>
          <NativeText font={fonts.medium} fontSize={13} color={palette.ink100} layout={{ flex: 1 }}>
            {`${selected === today ? 'Today' : shortDate(selected)} · ${selectedSummary.done} of ${selectedSummary.total} done`}
          </NativeText>
          <NativeText font={fonts.regular} fontSize={11} color={palette.ink400}>
            Less
          </NativeText>
          {heat.map((color, index) => (
            <View key={index} layout={{ width: 10, height: 10 }} style={{ background: color, cornerRadius: 3 }} />
          ))}
          <NativeText font={fonts.regular} fontSize={11} color={palette.ink400}>
            More
          </NativeText>
        </View>
      </View>

      <SectionLabel>Habits</SectionLabel>
      <View layout={{ gap: 8 }}>
        {state.habits.length === 0 ? (
          <NativeText font={fonts.regular} fontSize={15} color={palette.ink400}>
            Add a habit on the Today tab to see its streaks here.
          </NativeText>
        ) : null}
        {state.habits.map((habit) => {
          const swatch = blockSwatches[habit.color]
          const rate = habitRate(state, habit, today)
          return (
            <View
              key={habit.id}
              layout={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12 }}
              style={{ background: palette.ink850, cornerRadius: 18, cornerCurve: 'continuous' }}
            >
              <View
                layout={{ width: 44, height: 44, alignItems: 'center', justifyContent: 'center' }}
                style={{ background: swatch.fill, cornerRadius: 12, cornerCurve: 'continuous' }}
              >
                <Glyph image={habitIcons[habit.icon]} size={22} color={swatch.ink} />
              </View>
              <View layout={{ flex: 1, gap: 6 }}>
                <View layout={{ flexDirection: 'row', alignItems: 'center' }}>
                  <NativeText
                    font={fonts.semibold}
                    fontSize={16}
                    color={palette.ink100}
                    numberOfLines={1}
                    layout={{ flex: 1 }}
                  >
                    {habit.title}
                  </NativeText>
                  <NativeText font={fonts.semibold} fontSize={15} color={palette.ink100}>
                    {`${Math.round(rate * 100)}%`}
                  </NativeText>
                </View>
                <ProgressBar value={rate} color={swatch.fill} />
                <NativeText font={fonts.regular} fontSize={12} color={palette.ink400}>
                  {`${habitStreak(state, habit, today)}d streak · best ${bestHabitStreak(state, habit, today)}d`}
                </NativeText>
              </View>
            </View>
          )
        })}
      </View>
    </TabPage>
  )
}
