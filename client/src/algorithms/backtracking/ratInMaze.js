export const MAZE_PRESETS = {
  classic4: {
    id: 'classic4',
    label: '4x4 Backtrack Maze',
    grid: [
      [1, 1, 0, 0],
      [0, 1, 1, 1],
      [0, 1, 0, 1],
      [1, 1, 0, 1],
    ],
  },
  detour5: {
    id: 'detour5',
    label: '5x5 Winding Maze',
    grid: [
      [1, 0, 1, 1, 1],
      [1, 1, 1, 0, 1],
      [0, 0, 1, 0, 1],
      [1, 1, 1, 1, 1],
      [1, 0, 1, 0, 1],
    ],
  },
  blocked4: {
    id: 'blocked4',
    label: '4x4 Blocked (No Path)',
    grid: [
      [1, 1, 0, 0],
      [0, 1, 0, 1],
      [0, 1, 0, 1],
      [1, 0, 0, 1],
    ],
  },
}

const MAZE_LINES = {
  blocked: { cpp: 4, java: 3, python: 3 },
  visit: { cpp: 5, java: 4, python: 5 },
  goal: { cpp: 6, java: 5, python: 6 },
  backtrack: { cpp: 10, java: 9, python: 9 },
  noPath: { cpp: 11, java: 10, python: 10 },
}

const DIRS = [
  { dr: 1, dc: 0, label: 'Down' },
  { dr: 0, dc: 1, label: 'Right' },
  { dr: -1, dc: 0, label: 'Up' },
  { dr: 0, dc: -1, label: 'Left' },
]

function createMazeStep({
  n,
  grid,
  path = [],
  deadEnds = [],
  activeCell = null,
  backtracks = 0,
  solved = false,
  done = false,
  highlightRole = 'neutral',
  codeLine = null,
  description = '',
}) {
  return {
    n,
    grid: grid.map((row) => [...row]),
    path: path.map((cell) => [...cell]),
    deadEnds: deadEnds.map((cell) => [...cell]),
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
 * Generates backtracking step snapshots for Rat in a Maze from (0,0) to (n-1,n-1).
 */
export function ratInMazeSteps(rawGrid = MAZE_PRESETS.classic4.grid) {
  if (!Array.isArray(rawGrid) || rawGrid.length < 2 || rawGrid.length > 6) {
    return [
      createMazeStep({
        n: 0,
        grid: [],
        done: true,
        highlightRole: 'error',
        description: 'Maze grid must be square with size between 2x2 and 6x6.',
      }),
    ]
  }

  const n = rawGrid.length
  const grid = rawGrid.map((r) => r.map((v) => (Number(v) === 1 ? 1 : 0)))
  if (grid[0][0] === 0 || grid[n - 1][n - 1] === 0) {
    return [
      createMazeStep({
        n,
        grid,
        done: true,
        highlightRole: 'error',
        codeLine: MAZE_LINES.blocked,
        description: 'Start (0,0) and Goal (n-1,n-1) must both be open (1).',
      }),
    ]
  }

  const visited = Array.from({ length: n }, () => new Array(n).fill(false))
  const path = []
  const deadEnds = []
  let backtracks = 0

  const steps = [
    createMazeStep({
      n,
      grid,
      description: `Starting Rat in a Maze (${n}x${n}) from (0, 0) to (${n - 1}, ${n - 1}).`,
    }),
  ]

  function dfs(r, c, moveName) {
    if (r < 0 || c < 0 || r >= n || c >= n || grid[r][c] === 0 || visited[r][c]) {
      return false
    }

    visited[r][c] = true
    path.push([r, c])
    steps.push(
      createMazeStep({
        n,
        grid,
        path,
        deadEnds,
        activeCell: [r, c],
        backtracks,
        highlightRole: 'entering',
        codeLine: MAZE_LINES.visit,
        description: moveName
          ? `Moved ${moveName} to (${r}, ${c}).`
          : `Entered start cell (0, 0).`,
      })
    )

    if (r === n - 1 && c === n - 1) {
      steps.push(
        createMazeStep({
          n,
          grid,
          path,
          deadEnds,
          activeCell: [r, c],
          backtracks,
          solved: true,
          done: true,
          highlightRole: 'entering',
          codeLine: MAZE_LINES.goal,
          description: `Reached goal (${n - 1}, ${n - 1})! Path length = ${path.length} (${backtracks} backtrack${
            backtracks === 1 ? '' : 's'
          }).`,
        })
      )
      return true
    }

    for (const dir of DIRS) {
      if (dfs(r + dir.dr, c + dir.dc, dir.label)) {
        return true
      }
    }

    path.pop()
    deadEnds.push([r, c])
    backtracks += 1
    steps.push(
      createMazeStep({
        n,
        grid,
        path,
        deadEnds,
        activeCell: [r, c],
        backtracks,
        highlightRole: 'leaving',
        codeLine: MAZE_LINES.backtrack,
        description: `Dead end at (${r}, ${c}) — backtracking.`,
      })
    )
    return false
  }

  const ok = dfs(0, 0, null)
  if (!ok) {
    steps.push(
      createMazeStep({
        n,
        grid,
        deadEnds,
        backtracks,
        solved: false,
        done: true,
        highlightRole: 'error',
        codeLine: MAZE_LINES.noPath,
        description: `No path exists from (0, 0) to (${n - 1}, ${n - 1}) after exploring ${backtracks} dead ends.`,
      })
    )
  }

  return steps
}
