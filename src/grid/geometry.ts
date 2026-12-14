// Turns a block's cells into absolutely positioned rectangles: one per cell, bridges across the gaps between
// cells of the same block, and fill for the gap crossings. Outer corners are rounded; inner corners get a small
// board-colored circle that carves a concave curve into the crossing.
import type { Board, Cell } from './pack'

export type Metrics = { cell: number; gap: number; radius: number }
export type Corner = 'topLeft' | 'topRight' | 'bottomLeft' | 'bottomRight'

export type Piece = {
  key: string
  x: number
  y: number
  width: number
  height: number
  /** Rounded outer corners; empty for square pieces. */
  corners: Corner[]
  /** A board-colored circle that cuts an inner corner. Drawn above the block's other pieces. */
  carve?: boolean
}

export type Shape = {
  pieces: Piece[]
  /** Bounding box in board coordinates; pieces are relative to it. */
  x: number
  y: number
  width: number
  height: number
  /** Where the title and the icon go, relative to the bounding box. */
  label: { x: number; y: number; width: number }
  icon: { x: number; y: number; size: number }
  cellCount: number
}

export function boardSize(board: Board, metrics: Metrics) {
  const step = metrics.cell + metrics.gap
  return { width: board.cols * step - metrics.gap, height: board.rows * step - metrics.gap }
}

export function cellOrigin(board: Board, metrics: Metrics, cell: Cell) {
  const step = metrics.cell + metrics.gap
  return { x: (cell % board.cols) * step, y: Math.floor(cell / board.cols) * step }
}

export function shapeOf(board: Board, metrics: Metrics, cells: Cell[]): Shape {
  const { cell: size, gap } = metrics
  const step = size + gap
  const inBlock = new Set(cells)
  const has = (row: number, col: number) =>
    row >= 0 && col >= 0 && row < board.rows && col < board.cols && inBlock.has(row * board.cols + col)

  const pieces: Piece[] = []
  for (const cell of cells) {
    const row = Math.floor(cell / board.cols)
    const col = cell % board.cols
    const x = col * step
    const y = row * step
    const up = has(row - 1, col)
    const down = has(row + 1, col)
    const left = has(row, col - 1)
    const right = has(row, col + 1)
    const corners: Corner[] = []
    if (!up && !left) corners.push('topLeft')
    if (!up && !right) corners.push('topRight')
    if (!down && !left) corners.push('bottomLeft')
    if (!down && !right) corners.push('bottomRight')
    pieces.push({ key: `c${cell}`, x, y, width: size, height: size, corners })
    if (right) pieces.push({ key: `h${cell}`, x: x + size, y, width: gap, height: size, corners: [] })
    if (down) pieces.push({ key: `v${cell}`, x, y: y + size, width: size, height: gap, corners: [] })

    // The gap crossing to the bottom right of this cell.
    const quad = [true, right, down, has(row + 1, col + 1)]
    const count = quad.filter(Boolean).length
    if (count < 3 || (!right && !down)) continue
    const crossX = x + size
    const crossY = y + size
    pieces.push({ key: `j${cell}`, x: crossX, y: crossY, width: gap, height: gap, corners: [] })
    if (count === 3) {
      // The missing quadrant's corner touching the crossing is where the inner corner is.
      const missing = quad.indexOf(false)
      const cornerX = missing === 1 || missing === 3 ? crossX + gap : crossX
      const cornerY = missing === 2 || missing === 3 ? crossY + gap : crossY
      pieces.push({
        key: `k${cell}`,
        x: cornerX - gap,
        y: cornerY - gap,
        width: gap * 2,
        height: gap * 2,
        corners: [],
        carve: true,
      })
    }
  }
  // Three cells around a crossing whose top-left cell is missing are never visited above; handle them here.
  for (let row = 0; row < board.rows - 1; row++) {
    for (let col = 0; col < board.cols - 1; col++) {
      if (has(row, col) || !has(row, col + 1) || !has(row + 1, col) || !has(row + 1, col + 1)) continue
      const crossX = col * step + size
      const crossY = row * step + size
      const key = row * board.cols + col
      pieces.push({ key: `j${key}`, x: crossX, y: crossY, width: gap, height: gap, corners: [] })
      pieces.push({
        key: `k${key}`,
        x: crossX - gap,
        y: crossY - gap,
        width: gap * 2,
        height: gap * 2,
        corners: [],
        carve: true,
      })
    }
  }

  const minX = Math.min(...cells.map((cell) => (cell % board.cols) * step))
  const minY = Math.min(...cells.map((cell) => Math.floor(cell / board.cols) * step))
  const maxX = Math.max(...cells.map((cell) => (cell % board.cols) * step + size))
  const maxY = Math.max(...cells.map((cell) => Math.floor(cell / board.cols) * step + size))
  for (const piece of pieces) {
    piece.x -= minX
    piece.y -= minY
  }

  // The title starts in the top-left cell and runs across the cells beside it in that row.
  const first = Math.min(...cells)
  const firstRow = Math.floor(first / board.cols)
  let span = 1
  while (has(firstRow, (first % board.cols) + span)) span++
  const padding = Math.round(size * 0.12)
  const label = {
    x: (first % board.cols) * step - minX + padding,
    y: firstRow * step - minY + padding,
    width: span * step - gap - padding * 2,
  }
  // The icon sits in the bottom-right corner of the last cell.
  const last = Math.max(...cells)
  const iconSize = Math.round(size * 0.3)
  const icon = {
    x: (last % board.cols) * step - minX + size - padding - iconSize,
    y: Math.floor(last / board.cols) * step - minY + size - padding - iconSize,
    size: iconSize,
  }
  return { pieces, x: minX, y: minY, width: maxX - minX, height: maxY - minY, label, icon, cellCount: cells.length }
}
