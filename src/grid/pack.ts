// Splits a grid into one connected block per habit, like puzzle pieces.
// Pure and deterministic: the same habits, weights and seed always give the same board.

export type Board = { cols: number; rows: number }
/** A cell index: row * cols + col. */
export type Cell = number
export type Item = { id: string; weight: number }
/** Who holds a cell: an item id, null when free, undefined for the add button. */
type Owner = string | null | undefined
/** Cells of each block, keyed by item id, in ascending cell order. */
export type Assignment = Map<string, Cell[]>

/** The bottom-right cell holds the add button. */
export function plusCell(board: Board): Cell {
  return board.cols * board.rows - 1
}

/** Enough rows to fill `minRows`, and always one cell per item plus the add button. */
export function rowsFor(cols: number, itemCount: number, minRows: number): number {
  return Math.max(minRows, Math.ceil((itemCount + 1) / cols), 1)
}

function hash(text: string): number {
  let value = 2166136261
  for (let index = 0; index < text.length; index++) {
    value ^= text.charCodeAt(index)
    value = Math.imul(value, 16777619)
  }
  return value >>> 0
}

/** mulberry32: a small seeded generator, so layouts repeat across launches. */
export function random(seed: string): () => number {
  let value = hash(seed)
  return () => {
    value = (value + 0x6d2b79f5) | 0
    let t = Math.imul(value ^ (value >>> 15), 1 | value)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export function neighbors(board: Board, cell: Cell): Cell[] {
  const row = Math.floor(cell / board.cols)
  const col = cell % board.cols
  const result: Cell[] = []
  if (row > 0) result.push(cell - board.cols)
  if (row < board.rows - 1) result.push(cell + board.cols)
  if (col > 0) result.push(cell - 1)
  if (col < board.cols - 1) result.push(cell + 1)
  return result
}

/** Cells per item, proportional to weight by largest remainder, at least one each. */
export function quotas(items: Item[], cellCount: number): number[] {
  if (items.length === 0) return []
  const spare = cellCount - items.length
  const total = items.reduce((sum, item) => sum + item.weight, 0)
  const exact = items.map((item) => (spare * item.weight) / total)
  const result = exact.map((value) => 1 + Math.floor(value))
  let left = cellCount - result.reduce((sum, value) => sum + value, 0)
  const order = exact
    .map((value, index) => ({ index, rest: value - Math.floor(value) }))
    .sort((a, b) => b.rest - a.rest)
  for (let index = 0; left > 0; index = (index + 1) % order.length, left--) result[order[index]!.index]!++
  return result
}

function distance(board: Board, a: Cell, b: Cell): number {
  return (
    Math.abs(Math.floor(a / board.cols) - Math.floor(b / board.cols)) + Math.abs((a % board.cols) - (b % board.cols))
  )
}

function toAssignment(owner: Owner[], items: Item[]): Assignment {
  const assignment: Assignment = new Map(items.map((item) => [item.id, []]))
  owner.forEach((id, cell) => {
    if (typeof id === 'string') assignment.get(id)?.push(cell)
  })
  return assignment
}

/**
 * Hands free cells to bordering blocks until none can take more. Smaller blocks, relative to their weight,
 * pick first, and each block prefers cells that touch more of itself so shapes stay chunky.
 * `limit` caps each block's size; free cells left at the end stay empty.
 */
function grow(board: Board, owner: Owner[], items: Item[], next: () => number, limit?: Map<string, number>) {
  const sizes = new Map(items.map((item) => [item.id, 0]))
  for (const id of owner) if (typeof id === 'string' && sizes.has(id)) sizes.set(id, sizes.get(id)! + 1)
  const weights = new Map(items.map((item) => [item.id, item.weight]))
  while (true) {
    let best: { id: string; cell: Cell; score: number } | undefined
    for (const [cell, id] of owner.entries()) {
      if (typeof id !== 'string' || !sizes.has(id)) continue
      const size = sizes.get(id)!
      if (limit !== undefined && size >= limit.get(id)!) continue
      for (const candidate of neighbors(board, cell)) {
        if (owner[candidate] !== null) continue
        const touching = neighbors(board, candidate).filter((other) => owner[other] === id).length
        const score = -size / weights.get(id)! + touching * 0.35 + next() * 0.6
        if (best === undefined || score > best.score) best = { id, cell: candidate, score }
      }
    }
    if (best === undefined) return
    owner[best.cell] = best.id
    sizes.set(best.id, sizes.get(best.id)! + 1)
  }
}

/** A fresh board: seeds spread far apart, then each block grows to its share of the grid. */
export function pack(board: Board, items: Item[], seed: string): Assignment {
  const next = random(seed)
  const plus = plusCell(board)
  // null marks a free cell; undefined marks the add button.
  const owner: Owner[] = Array.from({ length: board.cols * board.rows }, (_, cell) =>
    cell === plus ? undefined : null,
  )
  const free = owner.length - 1
  const shares = quotas(items, free)
  const seeds: Cell[] = []
  for (const item of items) {
    let best: Cell | undefined
    let bestScore = -Infinity
    owner.forEach((id, cell) => {
      if (id !== null) return
      const spread = seeds.length === 0 ? 0 : Math.min(...seeds.map((seedCell) => distance(board, seedCell, cell)))
      const score = spread + next() * 0.9
      if (score > bestScore) {
        bestScore = score
        best = cell
      }
    })
    if (best === undefined) break
    owner[best] = item.id
    seeds.push(best)
  }
  const limit = new Map(items.map((item, index) => [item.id, shares[index]!]))
  grow(board, owner, items, next, limit)
  // Shares can strand a few cells behind full blocks; give those to whoever borders them.
  grow(board, owner, items, next)
  return toAssignment(owner, items)
}

/** Removes finished blocks and lets their neighbors grow into the space. Remaining blocks keep their cells. */
export function reflow(board: Board, previous: Assignment, items: Item[], seed: string): Assignment {
  const next = random(seed)
  const plus = plusCell(board)
  const owner: Owner[] = Array.from({ length: board.cols * board.rows }, (_, cell) =>
    cell === plus ? undefined : null,
  )
  for (const item of items) for (const cell of previous.get(item.id) ?? []) owner[cell] = item.id
  grow(board, owner, items, next)
  return toAssignment(owner, items)
}

/**
 * Today's board: every habit packed at the start of the day, then each finished habit removed in the order it
 * was finished. Replaying keeps the shape stable across launches without storing it.
 */
export function layoutForDay(board: Board, items: Item[], finishedInOrder: string[], seed: string): Assignment {
  let assignment = pack(board, items, seed)
  let remaining = items
  for (const [index, id] of finishedInOrder.entries()) {
    remaining = remaining.filter((item) => item.id !== id)
    assignment = reflow(board, assignment, remaining, `${seed}:${index}`)
  }
  return assignment
}
