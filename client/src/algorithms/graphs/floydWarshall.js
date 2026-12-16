export const FLOYD_PRESETS = {
  city4: {
    id: 'city4',
    label: '4-Vertex Weighted Graph',
    nodes: ['A', 'B', 'C', 'D'],
    edges: [
      ['A', 'B', 3],
      ['B', 'C', 2],
      ['C', 'D', 1],
      ['A', 'D', 10],
      ['D', 'B', 4],
      ['C', 'A', 5],
    ],
  },
  negEdge4: {
    id: 'negEdge4',
    label: 'Negative Edge (No Cycle)',
    nodes: ['A', 'B', 'C', 'D'],
    edges: [
      ['A', 'B', 4],
      ['A', 'C', 5],
      ['B', 'C', -3],
      ['C', 'D', 2],
      ['D', 'B', 6],
    ],
  },
}

const FW_LINES = {
  init: { cpp: 2, java: 2, python: 2 },
  kLoop: { cpp: 3, java: 3, python: 3 },
  relax: { cpp: 7, java: 7, python: 7 },
  done: { cpp: 12, java: 12, python: 8 },
}

function createFwStep({
  nodes = [],
  matrix = [],
  kIndex = null,
  activeCell = null,
  viaCells = null,
  negativeCycle = false,
  done = false,
  highlightRole = 'neutral',
  codeLine = null,
  description = '',
}) {
  return {
    nodes: [...nodes],
    matrix: matrix.map((row) => [...row]),
    kIndex,
    activeCell: activeCell ? [...activeCell] : null,
    viaCells: viaCells ? viaCells.map((c) => [...c]) : null,
    negativeCycle,
    done,
    highlightRole,
    codeLine,
    description,
  }
}

/**
 * Generates step-by-step snapshots for Floyd-Warshall all-pairs shortest paths.
 */
export function floydWarshallSteps(nodes = [], edges = []) {
  const n = nodes.length
  if (n === 0) {
    return [
      createFwStep({
        done: true,
        highlightRole: 'error',
        description: 'Graph must contain at least 1 vertex.',
      }),
    ]
  }

  const indexOf = new Map(nodes.map((id, idx) => [id, idx]))
  const dist = Array.from({ length: n }, (_, r) =>
    Array.from({ length: n }, (__, c) => (r === c ? 0 : Infinity))
  )

  for (const [u, v, rawW] of edges) {
    const w = Number(rawW)
    if (!Number.isFinite(w) || !indexOf.has(u) || !indexOf.has(v)) continue
    const r = indexOf.get(u)
    const c = indexOf.get(v)
    dist[r][c] = Math.min(dist[r][c], w)
  }

  const steps = [
    createFwStep({
      nodes,
      matrix: dist,
      codeLine: FW_LINES.init,
      description: `Initialized ${n}x${n} all-pairs distance matrix (0 on diagonal, direct edge weights, ∞ elsewhere).`,
    }),
  ]

  for (let k = 0; k < n; k += 1) {
    steps.push(
      createFwStep({
        nodes,
        matrix: dist,
        kIndex: k,
        highlightRole: 'peeking',
        codeLine: FW_LINES.kLoop,
        description: `Considering paths via intermediate vertex k = ${nodes[k]}.`,
      })
    )

    for (let i = 0; i < n; i += 1) {
      for (let j = 0; j < n; j += 1) {
        if (i === k || j === k) continue
        if (dist[i][k] === Infinity || dist[k][j] === Infinity) continue
        const candidate = dist[i][k] + dist[k][j]
        if (candidate < dist[i][j]) {
          const oldText = dist[i][j] === Infinity ? '∞' : dist[i][j]
          dist[i][j] = candidate
          steps.push(
            createFwStep({
              nodes,
              matrix: dist,
              kIndex: k,
              activeCell: [i, j],
              viaCells: [
                [i, k],
                [k, j],
              ],
              highlightRole: 'entering',
              codeLine: FW_LINES.relax,
              description: `Relaxed (${nodes[i]} -> ${nodes[j]}) via ${nodes[k]}: ${dist[i][k]} + ${dist[k][j]} = ${candidate} < ${oldText}.`,
            })
          )
        }
      }
    }
  }

  const negativeCycle = dist.some((row, i) => row[i] < 0)
  steps.push(
    createFwStep({
      nodes,
      matrix: dist,
      negativeCycle,
      done: true,
      highlightRole: negativeCycle ? 'error' : 'entering',
      codeLine: FW_LINES.done,
      description: negativeCycle
        ? 'Floyd-Warshall complete: negative-weight cycle detected (dist[i][i] < 0).'
        : `Floyd-Warshall complete! All-pairs shortest path matrix (${n}x${n}) finalized.`,
    })
  )

  return steps
}
