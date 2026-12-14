import { describe, expect, test } from 'bun:test'
import {
  layoutForDay,
  neighbors,
  pack,
  plusCell,
  quotas,
  reflow,
  rowsFor,
  type Assignment,
  type Board,
  type Item,
} from '../src/grid/pack'

const items = (weights: number[]): Item[] => weights.map((weight, index) => ({ id: `h${index}`, weight }))

function isConnected(board: Board, cells: number[]): boolean {
  if (cells.length === 0) return false
  const inBlock = new Set(cells)
  const seen = new Set([cells[0]!])
  const queue = [cells[0]!]
  while (queue.length > 0) {
    for (const next of neighbors(board, queue.pop()!)) {
      if (inBlock.has(next) && !seen.has(next)) {
        seen.add(next)
        queue.push(next)
      }
    }
  }
  return seen.size === cells.length
}

function expectValid(board: Board, assignment: Assignment, expected: Item[], full: boolean) {
  const owned = new Map<number, string>()
  for (const item of expected) {
    const cells = assignment.get(item.id)!
    expect(cells.length).toBeGreaterThan(0)
    expect(isConnected(board, cells)).toBe(true)
    for (const cell of cells) {
      expect(owned.has(cell)).toBe(false)
      owned.set(cell, item.id)
    }
  }
  expect(owned.has(plusCell(board))).toBe(false)
  if (full) expect(owned.size).toBe(board.cols * board.rows - 1)
}

describe('quotas', () => {
  test('sum to the cell count and give everyone at least one', () => {
    const result = quotas(items([1, 2.4, 1.6, 1]), 23)
    expect(result.reduce((a, b) => a + b, 0)).toBe(23)
    expect(Math.min(...result)).toBeGreaterThanOrEqual(1)
    expect(result[1]).toBeGreaterThan(result[0]!)
  })
})

describe('pack', () => {
  const cases: [number, number[]][] = [
    [6, [2.4, 1, 1.6, 1.6, 1, 1, 1]],
    [6, [1]],
    [5, [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1]],
    [4, [2.4, 2.4, 2.4]],
  ]
  for (const [minRows, weights] of cases) {
    test(`${weights.length} habits fill a ${minRows}-row board with connected blocks`, () => {
      for (let seed = 0; seed < 40; seed++) {
        const list = items(weights)
        const board = { cols: 4, rows: rowsFor(4, list.length, minRows) }
        expectValid(board, pack(board, list, `seed${seed}`), list, true)
      }
    })
  }

  test('more habits than cells adds rows', () => {
    const list = items(Array.from({ length: 30 }, () => 1))
    const board = { cols: 4, rows: rowsFor(4, list.length, 6) }
    expect(board.rows).toBe(8)
    expectValid(board, pack(board, list, 'big'), list, true)
  })

  test('is deterministic for a seed', () => {
    const board = { cols: 4, rows: 6 }
    const list = items([2.4, 1, 1.6, 1])
    expect([...pack(board, list, 'a')]).toEqual([...pack(board, list, 'a')])
  })
})

describe('reflow', () => {
  test('remaining blocks keep their cells and absorb the finished ones', () => {
    for (let seed = 0; seed < 40; seed++) {
      const board = { cols: 4, rows: 6 }
      const list = items([2.4, 1, 1.6, 1.6, 1, 1, 1])
      const before = pack(board, list, `s${seed}`)
      const remaining = list.filter((item) => item.id !== 'h2' && item.id !== 'h5')
      const after = reflow(board, before, remaining, `r${seed}`)
      for (const item of remaining) {
        for (const cell of before.get(item.id)!) expect(after.get(item.id)).toContain(cell)
      }
      expectValid(board, after, remaining, true)
    }
  })

  test('replaying a day removes finished habits and keeps the board full', () => {
    const board = { cols: 4, rows: 6 }
    const list = items([2.4, 1, 1.6, 1.6, 1, 1, 1])
    const result = layoutForDay(board, list, ['h0', 'h3', 'h6'], 'day')
    expect([...result.keys()].sort()).toEqual(['h1', 'h2', 'h4', 'h5'])
    expectValid(
      board,
      result,
      list.filter((item) => !['h0', 'h3', 'h6'].includes(item.id)),
      true,
    )
  })

  test('the last habit finishing leaves an empty board', () => {
    const board = { cols: 4, rows: 6 }
    const result = layoutForDay(board, items([1]), ['h0'], 'day')
    expect(result.size).toBe(0)
  })
})
