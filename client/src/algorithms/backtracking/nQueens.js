export const MIN_QUEENS_N = 1
export const MAX_QUEENS_N = 6

const NQ_LINES = {
  init: { cpp: 8, java: 8, python: 8 },
  conflict: { cpp: 3, java: 3, python: [3, 4] },
  place: { cpp: 11, java: 11, python: 11 },
  backtrack: { cpp: 13, java: 13, python: 13 },
  solved: { cpp: 8, java: 8, python: 8 },
  noSolution: { cpp: 16, java: 16, python: 14 },
}

function buildBoard(queens, n) {
  return Array.from({ length: n }, (_, r) =>
    Array.from({ length: n }, (__, c) => (queens[r] === c ? 1 : 0))
  )
}

function createNQueensStep({
  n = 4,
  queens = [],
  activeRow = null,
  activeCol = null,
  conflictCell = null,
  backtracks = 0,
  solved = false,
  done = false,
  highlightRole = 'neutral',
  codeLine = null,
  description = '',
}) {
  return {
    n,
    board: buildBoard(queens, n),
    queens: [...queens],
    activeRow,
    activeCol,
    conflictCell: conflictCell ? [...conflictCell] : null,
    backtracks,
    solved,
    done,
    highlightRole,
    codeLine,
    description,
  }
}

/**
 * Generates row-by-row backtracking step snapshots for the N-Queens problem.
 */
export function nQueensSteps(rawN = 4) {
  const n = Number(rawN)
  if (!Number.isInteger(n) || n < MIN_QUEENS_N || n > MAX_QUEENS_N) {
    return [
      createNQueensStep({
        n: 0,
        queens: [],
        done: true,
        highlightRole: 'error',
        description: `Enter an integer board size N between ${MIN_QUEENS_N} and ${MAX_QUEENS_N}.`,
      }),
    ]
  }

  const queens = new Array(n).fill(-1)
  let backtracks = 0
  const steps = [
    createNQueensStep({
      n,
      queens,
      codeLine: NQ_LINES.init,
      description: `Starting ${n}-Queens backtracking from row 0.`,
    }),
  ]

  function findConflict(row, col) {
    for (let r = 0; r < row; r += 1) {
      if (queens[r] === col || Math.abs(queens[r] - col) === row - r) {
        return [r, queens[r]]
      }
    }
    return null
  }

  function solve(row) {
    if (row === n) {
      steps.push(
        createNQueensStep({
          n,
          queens,
          backtracks,
          solved: true,
          done: true,
          highlightRole: 'entering',
          codeLine: NQ_LINES.solved,
          description: `Solved ${n}-Queens! Placed ${n} non-attacking queens (${backtracks} backtrack${
            backtracks === 1 ? '' : 's'
          }).`,
        })
      )
      return true
    }

    for (let col = 0; col < n; col += 1) {
      const conflict = findConflict(row, col)
      if (conflict) {
        steps.push(
          createNQueensStep({
            n,
            queens,
            activeRow: row,
            activeCol: col,
            conflictCell: conflict,
            backtracks,
            highlightRole: 'leaving',
            codeLine: NQ_LINES.conflict,
            description: `Conflict at (${row}, ${col}) with queen at (${conflict[0]}, ${conflict[1]}).`,
          })
        )
        continue
      }

      queens[row] = col
      steps.push(
        createNQueensStep({
          n,
          queens,
          activeRow: row,
          activeCol: col,
          backtracks,
          highlightRole: 'entering',
          codeLine: NQ_LINES.place,
          description: `Placed queen at (${row}, ${col}); advancing to row ${row + 1}.`,
        })
      )

      if (solve(row + 1)) {
        return true
      }

      queens[row] = -1
      backtracks += 1
      steps.push(
        createNQueensStep({
          n,
          queens,
          activeRow: row,
          activeCol: col,
          backtracks,
          highlightRole: 'leaving',
          codeLine: NQ_LINES.backtrack,
          description: `Backtracking from row ${row + 1}: removed queen from (${row}, ${col}).`,
        })
      )
    }

    return false
  }

  const ok = solve(0)
  if (!ok) {
    steps.push(
      createNQueensStep({
        n,
        queens: new Array(n).fill(-1),
        backtracks,
        solved: false,
        done: true,
        highlightRole: 'error',
        codeLine: NQ_LINES.noSolution,
        description: `No solution exists for N = ${n} (exhausted all placements with ${backtracks} backtracks).`,
      })
    )
  }

  return steps
}
