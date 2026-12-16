export const MAX_SUDOKU_STEPS = 500

export const SUDOKU_PRESETS = {
  mini4: {
    id: 'mini4',
    label: '4x4 Mini Sudoku (Backtracking Demo)',
    size: 4,
    board: [
      [1, 0, 0, 4],
      [0, 0, 1, 0],
      [0, 1, 0, 0],
      [4, 0, 0, 1],
    ],
  },
  classic9: {
    id: 'classic9',
    label: '9x9 Classic Sudoku (Quick)',
    size: 9,
    board: [
      [5, 3, 4, 6, 7, 8, 9, 1, 0],
      [6, 7, 2, 1, 9, 5, 3, 4, 8],
      [1, 9, 8, 3, 4, 2, 5, 6, 7],
      [8, 5, 9, 7, 6, 1, 4, 2, 3],
      [4, 2, 6, 8, 0, 3, 7, 9, 1],
      [7, 1, 3, 9, 2, 4, 8, 5, 6],
      [9, 6, 1, 5, 3, 7, 2, 8, 4],
      [2, 8, 7, 4, 1, 9, 0, 3, 5],
      [3, 4, 5, 2, 8, 6, 1, 7, 0],
    ],
  },
}

const SUDOKU_LINES = {
  place: { cpp: 14, java: 14, python: 15 },
  backtrack: { cpp: 16, java: 16, python: 17 },
  solved: { cpp: 22, java: 22, python: 19 },
  noSolution: { cpp: 18, java: 18, python: 18 },
}

export function cloneGrid(board = []) {
  return board.map((row) => [...row])
}

export function isValidSudokuPlacement(board, row, col, digit) {
  const n = board.length
  const box = Math.round(Math.sqrt(n))
  const br = Math.floor(row / box) * box
  const bc = Math.floor(col / box) * box

  for (let i = 0; i < n; i += 1) {
    if (i !== col && board[row][i] === digit) return false
    if (i !== row && board[i][col] === digit) return false
    const rr = br + Math.floor(i / box)
    const cc = bc + (i % box)
    if ((rr !== row || cc !== col) && board[rr][cc] === digit) return false
  }
  return true
}

export function validateSudokuBoard(board) {
  if (!Array.isArray(board) || (board.length !== 4 && board.length !== 9)) {
    return 'Sudoku board must be 4x4 or 9x9.'
  }
  const n = board.length
  for (let r = 0; r < n; r += 1) {
    if (!Array.isArray(board[r]) || board[r].length !== n) {
      return `Row ${r + 1} must contain exactly ${n} numbers.`
    }
    for (let c = 0; c < n; c += 1) {
      const val = Number(board[r][c])
      if (!Number.isInteger(val) || val < 0 || val > n) {
        return `Cell (${r + 1}, ${c + 1}) must be an integer between 0 and ${n}.`
      }
      if (val !== 0 && !isValidSudokuPlacement(board, r, c, val)) {
        return `Initial conflict with digit ${val} at row ${r + 1}, column ${c + 1}.`
      }
    }
  }
  return ''
}

function createSudokuStep({
  size,
  board,
  fixedMask,
  activeCell = null,
  backtracks = 0,
  solved = false,
  done = false,
  highlightRole = 'neutral',
  codeLine = null,
  description = '',
}) {
  return {
    size,
    boxSize: Math.round(Math.sqrt(size)),
    board: cloneGrid(board),
    fixedMask: cloneGrid(fixedMask),
    activeCell: activeCell ? [...activeCell] : null,
    backtracks,
    solved,
    done,
    highlightRole,
    codeLine,
    description,
  }
}

/**
 * Generates step-by-step backtracking snapshots for a 4x4 or 9x9 Sudoku puzzle.
 */
export function sudokuSolverSteps(rawBoard = SUDOKU_PRESETS.mini4.board) {
  const err = validateSudokuBoard(rawBoard)
  if (err) {
    return [
      createSudokuStep({
        size: 4,
        board: SUDOKU_PRESETS.mini4.board,
        fixedMask: SUDOKU_PRESETS.mini4.board.map((r) => r.map((v) => v !== 0)),
        done: true,
        highlightRole: 'error',
        description: err,
      }),
    ]
  }

  const n = rawBoard.length
  const board = rawBoard.map((r) => r.map(Number))
  const fixedMask = board.map((r) => r.map((v) => v !== 0))
  let backtracks = 0
  let truncated = false

  const steps = [
    createSudokuStep({
      size: n,
      board,
      fixedMask,
      description: `Initialized ${n}x${n} Sudoku grid (${board.flat().filter((v) => v === 0).length} empty cells).`,
    }),
  ]

  function recordStep(payload) {
    if (steps.length < MAX_SUDOKU_STEPS) {
      steps.push(createSudokuStep(payload))
    } else {
      truncated = true
    }
  }

  function findNextEmpty() {
    for (let r = 0; r < n; r += 1) {
      for (let c = 0; c < n; c += 1) {
        if (board[r][c] === 0) return [r, c]
      }
    }
    return null
  }

  function solve() {
    const empty = findNextEmpty()
    if (!empty) return true
    const [r, c] = empty

    for (let d = 1; d <= n; d += 1) {
      if (isValidSudokuPlacement(board, r, c, d)) {
        board[r][c] = d
        recordStep({
          size: n,
          board,
          fixedMask,
          activeCell: [r, c],
          backtracks,
          highlightRole: 'entering',
          codeLine: SUDOKU_LINES.place,
          description: `Placed ${d} at (${r + 1}, ${c + 1}) respecting row, column, and sub-box.`,
        })

        if (solve()) return true

        board[r][c] = 0
        backtracks += 1
        recordStep({
          size: n,
          board,
          fixedMask,
          activeCell: [r, c],
          backtracks,
          highlightRole: 'leaving',
          codeLine: SUDOKU_LINES.backtrack,
          description: `Backtracked at (${r + 1}, ${c + 1}) after ${d} led to dead end.`,
        })
      }
    }
    return false
  }

  const solved = solve()
  steps.push(
    createSudokuStep({
      size: n,
      board,
      fixedMask,
      backtracks,
      solved,
      done: true,
      highlightRole: solved ? 'entering' : 'error',
      codeLine: solved ? SUDOKU_LINES.solved : SUDOKU_LINES.noSolution,
      description: solved
        ? `Sudoku solved! (${backtracks} backtrack${backtracks === 1 ? '' : 's'}${
            truncated ? ', intermediate steps capped' : ''
          }).`
        : 'Unsolvable Sudoku puzzle — no valid completion exists.',
    })
  )

  return steps
}
