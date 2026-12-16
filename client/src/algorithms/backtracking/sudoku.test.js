import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import {
  SUDOKU_PRESETS,
  sudokuSolverSteps,
  validateSudokuBoard,
} from './sudoku.js'

describe('sudokuSolverSteps', () => {
  it('solves 4x4 and 9x9 puzzles satisfying row, column, and sub-box constraints', () => {
    for (const preset of [SUDOKU_PRESETS.mini4, SUDOKU_PRESETS.classic9]) {
      const steps = sudokuSolverSteps(preset.board)
      const last = steps[steps.length - 1]
      assert.equal(last.solved, true)
      assert.equal(last.done, true)
      assert.equal(validateSudokuBoard(last.board), '')
      assert.equal(last.board.flat().includes(0), false)
    }
  })

  it('rejects initial constraint conflicts and reports unsolvable grids', () => {
    const conflict = [
      [1, 1, 0, 4],
      [0, 0, 0, 0],
      [0, 0, 0, 0],
      [0, 0, 0, 0],
    ]
    assert.equal(sudokuSolverSteps(conflict)[0].highlightRole, 'error')

    const unsolvable = [
      [1, 2, 3, 0],
      [0, 0, 0, 4],
      [0, 0, 0, 1],
      [0, 0, 0, 2],
    ]
    const last = sudokuSolverSteps(unsolvable).at(-1)
    assert.equal(last.solved, false)
  })
})
