import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { ScrollView, ScrollViewContent, Text as NativeText, View, useSafeAreaInsets } from 'nitro-ui-renderer'
import { Chip } from '../components/Chip'
import { ProgressBar } from '../components/ProgressBar'
import { tabBarHeight } from '../components/TabBar'
import { Tappable } from '../components/Tappable'
import { BlockGrid } from '../grid/BlockGrid'
import type { Metrics } from '../grid/geometry'
import { layoutForDay, rowsFor, type Board } from '../grid/pack'
import { icons } from '../habits/icons'
import { formatCount, isDone, weightFor, type Habit } from '../habits/model'
import {
  activityStreak,
  canFreezeYesterday,
  challengeProgress,
  gems,
  habitStreak,
  pointsOn,
  totals,
} from '../habits/stats'
import { freezeYesterday, tapHabit, useAppState, useToday } from '../habits/store'
import { useRootNavigation } from '../navigation'
import { fonts, palette, useWindowSize } from '../ui'

const cols = 4
const gap = 6
const sidePadding = 16
/** Chips, the day title, the bar and the counts above the board. */
const headerHeight = 170
/** How long a finished block stays orange before the board reflows, in milliseconds. */
const celebrateFor = 880

function useMetrics(habitCount: number): { board: Board; metrics: Metrics } {
  const window = useWindowSize()
  const insets = useSafeAreaInsets()
  const width = Math.min(window.width - sidePadding * 2, 520)
  const widthCell = (width - gap * (cols - 1)) / cols
  const available = window.height - insets.top - headerHeight - (tabBarHeight + Math.max(insets.bottom, 12) + 20)
  // As many rows as fit at roughly square cells, then shrink the cells a little so they fill the height.
  const fitRows = Math.max(4, Math.min(8, Math.round((available + gap) / (widthCell * 0.92 + gap))))
  const rows = rowsFor(cols, habitCount, fitRows)
  const cell = Math.floor(rows > fitRows ? widthCell : Math.min(widthCell, (available - gap * (fitRows - 1)) / fitRows))
  return useMemo(
    () => ({ board: { cols, rows }, metrics: { cell, gap, radius: Math.round(cell * 0.22) } }),
    [rows, cell],
  )
}

export function TodayScreen() {
  const state = useAppState()
  const today = useToday()
  const insets = useSafeAreaInsets()
  const navigation = useRootNavigation()
  const [celebrating, setCelebrating] = useState<ReadonlySet<string>>(new Set())
  const timers = useRef(new Set<ReturnType<typeof setTimeout>>())
  useEffect(() => {
    const pending = timers.current
    return () => pending.forEach(clearTimeout)
  }, [])

  const habits = useMemo(() => state.habits.filter((habit) => habit.createdOn <= today), [state.habits, today])
  const entries = state.days[today]
  const byId = useMemo(() => new Map(habits.map((habit) => [habit.id, habit])), [habits])
  const { board, metrics } = useMetrics(habits.length)

  const doneHabits = habits.filter((habit) => isDone(habit, entries?.[habit.id]))
  const finishedOrder = useMemo(
    () =>
      doneHabits
        .filter((habit) => !celebrating.has(habit.id))
        .sort((a, b) => (entries?.[a.id]?.doneAt ?? 0) - (entries?.[b.id]?.doneAt ?? 0))
        .map((habit) => habit.id),
    [habits, entries, celebrating],
  )
  const assignment = useMemo(() => {
    const items = habits.map((habit) => ({ id: habit.id, weight: weightFor[habit.difficulty] }))
    return layoutForDay(board, items, finishedOrder, `${today}:${habits.map((habit) => habit.id).join(',')}`)
  }, [board, habits, finishedOrder, today])
  const streaks = useMemo(
    () => new Map(habits.map((habit) => [habit.id, habitStreak(state, habit, today)])),
    [habits, state, today],
  )

  const onTap = useCallback(
    (habit: Habit) => {
      if (tapHabit(habit, today) !== 'completed') return
      setCelebrating((current) => new Set(current).add(habit.id))
      const timer = setTimeout(() => {
        timers.current.delete(timer)
        setCelebrating((current) => {
          const next = new Set(current)
          next.delete(habit.id)
          return next
        })
      }, celebrateFor)
      timers.current.add(timer)
    },
    [today],
  )
  const onLongPress = useCallback((habit: Habit) => navigation.push('HabitForm', { id: habit.id }), [navigation])
  const onAdd = useCallback(() => navigation.push('HabitForm', {}), [navigation])

  const progress = challengeProgress(state, today)
  const open = habits.length - doneHabits.length
  const allTotals = totals(state)
  const todayPoints = pointsOn(state, today)
  const gemCount = gems(state)
  const canFreeze = canFreezeYesterday(state, today)

  return (
    <ScrollView layout={{ flex: 1 }} contentInsetAdjustmentBehavior="never" showsVerticalScrollIndicator={false}>
      <ScrollViewContent
        layout={{
          paddingTop: insets.top + 8,
          paddingHorizontal: sidePadding,
          paddingBottom: tabBarHeight + Math.max(insets.bottom, 12) + 24,
        }}
      >
        <View layout={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
          <Chip icon={icons.localFireDepartment} label={String(activityStreak(state, today))} tone="accent" />
          <View layout={{ flex: 1 }} />
          <Chip icon={icons.diamond} label={String(gemCount)} />
          <Chip
            icon={icons.star}
            label={formatCount(allTotals.points)}
            extra={todayPoints > 0 ? `+${todayPoints}` : undefined}
          />
        </View>

        <View layout={{ flexDirection: 'row', alignItems: 'baseline', gap: 4, marginTop: 18 }}>
          <NativeText font={fonts.semibold} fontSize={44} lineHeight={50} color={palette.ink100}>
            {`Day ${progress.day}`}
          </NativeText>
          <NativeText font={fonts.medium} fontSize={22} color={palette.ink400}>
            {`/${progress.length}`}
          </NativeText>
        </View>
        <View layout={{ marginTop: 10 }}>
          <ProgressBar value={progress.day / progress.length} />
        </View>
        <View layout={{ flexDirection: 'row', alignItems: 'center', marginTop: 8, marginBottom: 14, minHeight: 22 }}>
          <NativeText font={fonts.medium} fontSize={14} color={palette.ink300}>
            {habits.length === 0 ? 'No habits yet' : open === 0 ? 'All done' : `${open} to go`}
          </NativeText>
          {doneHabits.length > 0 ? (
            <Tappable
              onPress={() => navigation.push('DoneToday')}
              layout={{ paddingHorizontal: 8, paddingVertical: 4 }}
            >
              <NativeText font={fonts.medium} fontSize={14} color={palette.orange400}>
                {`${doneHabits.length} done ›`}
              </NativeText>
            </Tappable>
          ) : null}
          <View layout={{ flex: 1 }} />
          <NativeText font={fonts.medium} fontSize={14} color={palette.ink300}>
            {progress.finished ? 'Challenge complete' : `${progress.daysLeft} days left`}
          </NativeText>
        </View>

        {canFreeze ? (
          <Tappable
            onPress={freezeYesterday}
            layout={{ flexDirection: 'row', alignItems: 'center', gap: 10, padding: 12, marginBottom: 12 }}
            style={{ background: palette.ink850, cornerRadius: 16, cornerCurve: 'continuous' }}
          >
            <NativeText font={fonts.medium} fontSize={14} color={palette.ink100} layout={{ flex: 1 }}>
              Missed yesterday? Spend a gem to keep your streaks.
            </NativeText>
            <NativeText font={fonts.semibold} fontSize={14} color={palette.orange400}>
              Use gem
            </NativeText>
          </Tappable>
        ) : null}

        <View>
          <BlockGrid
            board={board}
            metrics={metrics}
            assignment={assignment}
            habits={byId}
            entries={entries}
            streaks={streaks}
            celebrating={celebrating}
            boardColor={palette.ink950}
            onTap={onTap}
            onLongPress={onLongPress}
            onAdd={onAdd}
          />
          {open === 0 && celebrating.size === 0 ? (
            <View
              isUserInteractionEnabled={false}
              layout={{
                position: 'absolute',
                left: 0,
                right: 0,
                top: 0,
                bottom: metrics.cell,
                alignItems: 'center',
                justifyContent: 'center',
                gap: 6,
              }}
            >
              <NativeText font={fonts.semibold} fontSize={26} color={palette.ink100}>
                {habits.length === 0 ? 'Build your board' : 'Board cleared'}
              </NativeText>
              <NativeText font={fonts.medium} fontSize={15} color={palette.ink300} textAlign="center">
                {habits.length === 0
                  ? 'Tap + to add your first habit.'
                  : `+${todayPoints} points today. See you tomorrow.`}
              </NativeText>
            </View>
          ) : null}
        </View>
        <NativeText
          font={fonts.regular}
          fontSize={12}
          color={palette.ink400}
          textAlign="center"
          layout={{ marginTop: 14 }}
        >
          Tap a block to log progress. Hold it to edit.
        </NativeText>
      </ScrollViewContent>
    </ScrollView>
  )
}
