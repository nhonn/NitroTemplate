import { useMemo } from 'react'
import { View } from 'nitro-ui-renderer'
import { Glyph } from '../components/Glyph'
import { Tappable } from '../components/Tappable'
import { icons } from '../habits/icons'
import type { Entry, Habit } from '../habits/model'
import { palette, type Layout } from '../ui'
import { Block } from './Block'
import { boardSize, cellOrigin, shapeOf, type Metrics } from './geometry'
import { plusCell, type Assignment, type Board } from './pack'

export type BlockGridProps = {
  board: Board
  metrics: Metrics
  assignment: Assignment
  habits: Map<string, Habit>
  entries: Record<string, Entry> | undefined
  streaks: Map<string, number>
  celebrating: ReadonlySet<string>
  boardColor: number
  onTap: (habit: Habit) => void
  onLongPress: (habit: Habit) => void
  onAdd: () => void
}

export function BlockGrid({
  board,
  metrics,
  assignment,
  habits,
  entries,
  streaks,
  celebrating,
  boardColor,
  onTap,
  onLongPress,
  onAdd,
}: BlockGridProps) {
  const size = boardSize(board, metrics)
  const owned = useMemo(() => new Set([...assignment.values()].flat()), [assignment])
  const shapes = useMemo(
    () =>
      [...assignment]
        .filter(([, cells]) => cells.length > 0)
        .map(([id, cells]) => ({ id, shape: shapeOf(board, metrics, cells) })),
    [assignment, board, metrics],
  )
  const plus = plusCell(board)
  const slot = (cell: number): Layout => {
    const origin = cellOrigin(board, metrics, cell)
    return { position: 'absolute', left: origin.x, top: origin.y, width: metrics.cell, height: metrics.cell }
  }
  const emptyCells: number[] = []
  for (let cell = 0; cell < board.cols * board.rows; cell++)
    if (cell !== plus && !owned.has(cell)) emptyCells.push(cell)

  return (
    <View layout={{ width: size.width, height: size.height, alignSelf: 'center' }}>
      {emptyCells.map((cell) => (
        <View
          key={`e${cell}`}
          layout={slot(cell)}
          style={{ background: palette.ink900, cornerRadius: metrics.radius, cornerCurve: 'continuous' }}
        />
      ))}
      <Tappable
        onPress={onAdd}
        layout={{ ...slot(plus), alignItems: 'center', justifyContent: 'center' }}
        style={{ background: palette.ink850, cornerRadius: metrics.radius, cornerCurve: 'continuous' }}
      >
        <Glyph image={icons.add} size={Math.round(metrics.cell * 0.32)} color={palette.ink400} />
      </Tappable>
      {shapes.map(({ id, shape }) => {
        const habit = habits.get(id)
        if (habit === undefined) return null
        return (
          <Block
            key={id}
            habit={habit}
            shape={shape}
            entry={entries?.[id]}
            streak={streaks.get(id) ?? 0}
            metrics={metrics}
            boardColor={boardColor}
            celebrating={celebrating.has(id)}
            onTap={onTap}
            onLongPress={onLongPress}
          />
        )
      })}
    </View>
  )
}
