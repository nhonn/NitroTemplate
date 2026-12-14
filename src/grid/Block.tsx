import { memo, useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import {
  AnimationCurve,
  GestureRecognizerState,
  LongPressGestureRecognizer,
  TapGestureRecognizer,
  Text as NativeText,
  View,
  type ViewRef,
  type ViewSpec,
} from 'nitro-ui-renderer'
import { Glyph } from '../components/Glyph'
import { formatTime } from '../habits/dates'
import { habitIcons, icons } from '../habits/icons'
import { progressLabel, type Entry, type Habit } from '../habits/model'
import { blockSwatches, doneSwatch, fonts, type Layout } from '../ui'
import type { Metrics, Piece, Shape } from './geometry'

/** New pieces grow in from slightly smaller, so a neighbor visibly expands into freed space. */
const PieceView = memo(function PieceView({ piece, color, radius }: { piece: Piece; color: number; radius: number }) {
  const ref = useRef<ViewRef>(null)
  useLayoutEffect(() => {
    const view = ref.current
    if (view === null || piece.carve) return
    view.opacity = 0
    view.setScale(0.82, 0.82, 1)
    view
      .animateSpring(0.42, 0.72, () => {
        view.opacity = 1
        view.setScale(1, 1, 1)
      })
      .startAnimation()
    // Only on mount: later prop changes move or recolor the piece without replaying the entrance.
  }, [])
  const layout = useMemo<Layout>(
    () => ({ position: 'absolute', left: piece.x, top: piece.y, width: piece.width, height: piece.height }),
    [piece.x, piece.y, piece.width, piece.height],
  )
  const style = useMemo(
    () => ({
      background: color,
      cornerRadius: piece.carve ? piece.width / 2 : piece.corners.length > 0 ? radius : 0,
      maskedCorners: piece.carve ? undefined : piece.corners,
      cornerCurve: piece.carve ? ('circular' as const) : ('continuous' as const),
    }),
    [color, piece.carve, piece.width, piece.corners, radius],
  )
  return <View ref={ref} layout={layout} style={style} isUserInteractionEnabled={false} />
})

function pop(view: ViewSpec) {
  view.animate(0.07, AnimationCurve.EaseOut, () => view.setScale(0.95, 0.95, 1)).startAnimation()
  view.animateSpring(0.4, 0.45, () => view.setScale(1, 1, 1)).startAnimation(0.07)
}

export type BlockProps = {
  habit: Habit
  shape: Shape
  entry: Entry | undefined
  streak: number
  metrics: Metrics
  boardColor: number
  /** Finished a moment ago: shown orange with a check, then faded out before the board reflows. */
  celebrating: boolean
  onTap: (habit: Habit) => void
  onLongPress: (habit: Habit) => void
}

export const Block = memo(function Block({
  habit,
  shape,
  entry,
  streak,
  metrics,
  boardColor,
  celebrating,
  onTap,
  onLongPress,
}: BlockProps) {
  const ref = useRef<ViewRef>(null)
  const swatch = celebrating ? doneSwatch : blockSwatches[habit.color]
  const handlers = useRef({ onTap, onLongPress, habit, celebrating })
  useLayoutEffect(() => {
    handlers.current = { onTap, onLongPress, habit, celebrating }
  })

  const gestures = useMemo(() => {
    // A held press opens the editor; UIKit may still end the tap afterwards, so ignore taps right after it.
    let longPressedAt = 0
    const tap = new TapGestureRecognizer()
    tap.onTap = (_, view) => {
      const current = handlers.current
      if (current.celebrating || Date.now() - longPressedAt < 800) return
      pop(view)
      current.onTap(current.habit)
    }
    const hold = new LongPressGestureRecognizer()
    hold.minimumPressDuration = 0.45
    hold.onLongPress = (recognizer) => {
      if (recognizer.state !== GestureRecognizerState.Began || handlers.current.celebrating) return
      longPressedAt = Date.now()
      handlers.current.onLongPress(handlers.current.habit)
    }
    return [tap, hold]
  }, [])

  useEffect(() => {
    const view = ref.current
    if (view === null) return
    if (!celebrating) {
      view.opacity = 1
      view.setScale(1, 1, 1)
      return
    }
    view.animateSpring(0.4, 0.5, () => view.setScale(1.04, 1.04, 1)).startAnimation()
    const fade = setTimeout(() => {
      view
        .animate(0.22, AnimationCurve.EaseIn, () => {
          view.opacity = 0
          view.setScale(0.86, 0.86, 1)
        })
        .startAnimation()
    }, 600)
    return () => clearTimeout(fade)
  }, [celebrating])

  // Titles size to the room they have: a one-column block gets small text so two lines fit its width.
  const narrow = shape.label.width < metrics.cell
  const big = !narrow && shape.cellCount >= 7
  const titleSize = big ? 24 : narrow ? 14 : 17
  const single = shape.cellCount === 1
  const meta = [
    habit.dueBy === undefined || habit.target > 1 ? progressLabel(habit, entry) : `By ${formatTime(habit.dueBy)}`,
    single || habit.difficulty !== 'hard' ? '' : 'Hard',
  ].filter((part) => part !== '')

  const blockLayout = useMemo<Layout>(
    () => ({ position: 'absolute', left: shape.x, top: shape.y, width: shape.width, height: shape.height }),
    [shape.x, shape.y, shape.width, shape.height],
  )
  const pieces = useMemo(
    () => [...shape.pieces.filter((piece) => !piece.carve), ...shape.pieces.filter((piece) => piece.carve)],
    [shape.pieces],
  )

  return (
    <View ref={ref} layout={blockLayout} gestureRecognizers={gestures}>
      {pieces.map((piece) => (
        <PieceView
          key={piece.key}
          piece={piece}
          color={piece.carve ? boardColor : swatch.fill}
          radius={metrics.radius}
        />
      ))}
      <View
        isUserInteractionEnabled={false}
        layout={{ position: 'absolute', left: shape.label.x, top: shape.label.y, width: shape.label.width, gap: 3 }}
      >
        <View layout={{ alignSelf: 'flex-start', maxWidth: '100%' }}>
          <NativeText
            font={fonts.semibold}
            fontSize={titleSize}
            lineHeight={Math.round(titleSize * 1.15)}
            color={swatch.ink}
            numberOfLines={2}
          >
            {habit.title}
          </NativeText>
          <View layout={{ height: big ? 2 : 1.5, marginTop: 1 }} style={{ background: swatch.ink }} />
        </View>
        <View layout={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
          <Glyph image={icons.localFireDepartment} size={11} color={swatch.inkMuted} />
          <NativeText
            font={fonts.medium}
            fontSize={11}
            color={swatch.inkMuted}
            numberOfLines={1}
            layout={{ flexShrink: 1 }}
          >
            {[`${streak}d`, ...meta].join('   ')}
          </NativeText>
        </View>
      </View>
      <Glyph
        image={celebrating ? icons.check : habitIcons[habit.icon]}
        size={celebrating ? Math.round(shape.icon.size * 1.2) : shape.icon.size}
        color={swatch.ink}
        layout={{ position: 'absolute', left: shape.icon.x, top: shape.icon.y }}
      />
    </View>
  )
})
