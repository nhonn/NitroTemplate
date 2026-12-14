import { useMemo, useState } from 'react'
import {
  ScrollView,
  ScrollViewContent,
  Text as NativeText,
  TextInput,
  View,
  useSafeAreaInsets,
} from 'nitro-ui-renderer'
import { Card, RowButton, SectionLabel, Segmented, Separator, Stepper } from '../components/Form'
import { Glyph } from '../components/Glyph'
import { HeaderAction, ScreenHeader } from '../components/ScreenHeader'
import { Tappable } from '../components/Tappable'
import { formatTime } from '../habits/dates'
import { habitIconNames, habitIcons, type IconName } from '../habits/icons'
import { formatAmount, isDone, type Difficulty, type Habit } from '../habits/model'
import { completeHabit, deleteHabit, resetHabit, saveHabit, useAppState, useToday } from '../habits/store'
import { useRootNavigation } from '../navigation'
import { blockSwatches, fonts, palette, type BlockColor } from '../ui'

const colorNames = Object.keys(blockSwatches) as BlockColor[]

/** Coarser steps for bigger numbers; halves below 5 so 2 L of water can go up by 0.5. */
function nudge(value: number, direction: 1 | -1, minimum: number): number {
  const delta = value < 5 ? 0.5 : value < 20 ? 1 : value < 100 ? 5 : 10
  const next = Math.round((value + direction * delta) * 2) / 2
  return Math.max(minimum, next)
}

type Draft = Omit<Habit, 'id' | 'createdOn'>

const blank: Draft = {
  title: '',
  icon: 'directions_run',
  color: 'blue',
  target: 1,
  unit: '',
  step: 1,
  difficulty: 'medium',
}

export function HabitFormScreen({ route }: { route: { params: { id?: string } } }) {
  const navigation = useRootNavigation()
  const insets = useSafeAreaInsets()
  const state = useAppState()
  const today = useToday()
  const existing = useMemo(
    () => state.habits.find((habit) => habit.id === route.params.id),
    [state.habits, route.params.id],
  )
  const [draft, setDraft] = useState<Draft>(
    () => existing ?? { ...blank, color: colorNames[state.habits.length % colorNames.length]! },
  )
  const [confirmDelete, setConfirmDelete] = useState(false)
  const update = (patch: Partial<Draft>) => setDraft((current) => ({ ...current, ...patch }))
  const title = draft.title.trim()
  const swatch = blockSwatches[draft.color]
  const entry = existing === undefined ? undefined : state.days[today]?.[existing.id]

  const save = () => {
    saveHabit({ ...draft, title, step: Math.min(draft.step, draft.target), id: existing?.id })
    navigation.goBack()
  }

  return (
    <View layout={{ flex: 1 }} style={{ background: palette.ink950 }}>
      <ScreenHeader
        title={existing === undefined ? 'New habit' : 'Edit habit'}
        onBack={() => navigation.goBack()}
        right={<HeaderAction label="Save" onPress={save} disabled={title === ''} />}
      />
      <ScrollView layout={{ flex: 1 }} contentInsetAdjustmentBehavior="never">
        <ScrollViewContent layout={{ paddingHorizontal: 16, paddingBottom: insets.bottom + 32 }}>
          {/* A live preview in the habit's own block colors. */}
          <View
            layout={{ height: 112, padding: 14, marginTop: 4, justifyContent: 'space-between' }}
            style={{ background: swatch.fill, cornerRadius: 22, cornerCurve: 'continuous' }}
          >
            <NativeText
              font={fonts.semibold}
              fontSize={22}
              color={title === '' ? swatch.inkMuted : swatch.ink}
              numberOfLines={1}
            >
              {title === '' ? 'Habit name' : title}
            </NativeText>
            <View layout={{ flexDirection: 'row', alignItems: 'flex-end' }}>
              <NativeText font={fonts.medium} fontSize={13} color={swatch.inkMuted} layout={{ flex: 1 }}>
                {[
                  `${formatAmount(draft.target)}${draft.unit === '' ? '' : ` ${draft.unit}`}`,
                  draft.dueBy === undefined ? '' : `By ${formatTime(draft.dueBy)}`,
                  draft.difficulty === 'hard' ? 'Hard' : '',
                ]
                  .filter((part) => part !== '')
                  .join('   ')}
              </NativeText>
              <Glyph image={habitIcons[draft.icon]} size={30} color={swatch.ink} />
            </View>
          </View>

          <SectionLabel>Name</SectionLabel>
          <TextInput
            defaultValue={draft.title}
            placeholder="Read 20 pages"
            onTextChanged={(change) => update({ title: change.text })}
            layout={{ height: 50, paddingHorizontal: 14 }}
            style={{ background: palette.ink850, cornerRadius: 14, cornerCurve: 'continuous' }}
          />

          <SectionLabel>Goal each day</SectionLabel>
          <Card>
            <Stepper
              label="Target"
              value={`${formatAmount(draft.target)}${draft.unit === '' ? '' : ` ${draft.unit}`}`}
              onDecrease={() => update({ target: nudge(draft.target, -1, 0.5) })}
              onIncrease={() => update({ target: nudge(draft.target, 1, 0.5) })}
            />
            <Separator />
            <Stepper
              label="Each tap adds"
              value={formatAmount(Math.min(draft.step, draft.target))}
              onDecrease={() => update({ step: nudge(Math.min(draft.step, draft.target), -1, 0.5) })}
              onIncrease={() => update({ step: Math.min(draft.target, nudge(draft.step, 1, 0.5)) })}
            />
            <Separator />
            <View
              layout={{ flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, minHeight: 52, gap: 10 }}
            >
              <NativeText font={fonts.medium} fontSize={16} color={palette.ink100}>
                Unit
              </NativeText>
              <TextInput
                defaultValue={draft.unit}
                placeholder="km, pages, min (optional)"
                onTextChanged={(change) => update({ unit: change.text.trim() })}
                layout={{ flex: 1, height: 44 }}
              />
            </View>
            <Separator />
            {draft.dueBy === undefined ? (
              <RowButton label="Finish by a time" detail="Off" onPress={() => update({ dueBy: 7 * 60 })} />
            ) : (
              <>
                <Stepper
                  label="Finish by"
                  value={formatTime(draft.dueBy)}
                  onDecrease={() => update({ dueBy: (draft.dueBy! + 24 * 60 - 30) % (24 * 60) })}
                  onIncrease={() => update({ dueBy: (draft.dueBy! + 30) % (24 * 60) })}
                />
                <RowButton label="No time" onPress={() => update({ dueBy: undefined })} />
              </>
            )}
          </Card>

          <SectionLabel>Difficulty</SectionLabel>
          <Card>
            <Segmented<Difficulty>
              options={[
                { value: 'easy', label: 'Easy' },
                { value: 'medium', label: 'Medium' },
                { value: 'hard', label: 'Hard' },
              ]}
              value={draft.difficulty}
              onChange={(difficulty) => update({ difficulty })}
            />
          </Card>
          <NativeText font={fonts.regular} fontSize={13} color={palette.ink400} layout={{ marginTop: 6 }}>
            Harder habits take more of the board and earn more points.
          </NativeText>

          <SectionLabel>Color</SectionLabel>
          <View layout={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
            {colorNames.map((color) => (
              <Tappable
                key={color}
                onPress={() => update({ color })}
                layout={{ width: 40, height: 40, alignItems: 'center', justifyContent: 'center' }}
                style={{ background: blockSwatches[color].fill, cornerRadius: 12, cornerCurve: 'continuous' }}
              >
                {draft.color === color ? (
                  <View
                    layout={{ width: 14, height: 14 }}
                    style={{ background: blockSwatches[color].ink, cornerRadius: 7 }}
                  />
                ) : null}
              </Tappable>
            ))}
          </View>

          <SectionLabel>Icon</SectionLabel>
          <View layout={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {habitIconNames.map((name: IconName) => {
              const selected = draft.icon === name
              return (
                <Tappable
                  key={name}
                  onPress={() => update({ icon: name })}
                  layout={{ width: 48, height: 48, alignItems: 'center', justifyContent: 'center' }}
                  style={{
                    background: selected ? swatch.fill : palette.ink850,
                    cornerRadius: 14,
                    cornerCurve: 'continuous',
                  }}
                >
                  <Glyph image={habitIcons[name]} size={24} color={selected ? swatch.ink : palette.ink300} />
                </Tappable>
              )
            })}
          </View>

          {existing === undefined ? null : (
            <>
              <SectionLabel>Today</SectionLabel>
              <Card>
                {isDone(existing, entry) ? (
                  <RowButton label="Undo today" onPress={() => resetHabit(existing, today)} />
                ) : (
                  <RowButton
                    label="Mark done today"
                    tone="accent"
                    onPress={() => {
                      completeHabit(existing, today)
                      navigation.goBack()
                    }}
                  />
                )}
                {entry !== undefined && !isDone(existing, entry) ? (
                  <>
                    <Separator />
                    <RowButton label="Reset today's progress" onPress={() => resetHabit(existing, today)} />
                  </>
                ) : null}
              </Card>
              <View layout={{ marginTop: 22 }}>
                <Card>
                  <RowButton
                    label={confirmDelete ? 'Tap again to delete' : 'Delete habit'}
                    tone="danger"
                    onPress={() => {
                      if (!confirmDelete) {
                        setConfirmDelete(true)
                        return
                      }
                      navigation.goBack()
                      deleteHabit(existing.id)
                    }}
                  />
                </Card>
              </View>
            </>
          )}
        </ScrollViewContent>
      </ScrollView>
    </View>
  )
}
