export const BELLMAN_PRESETS = {
  negativeValid: {
    id: 'negativeValid',
    label: 'Negative Edges (Valid 5-Node)',
    nodes: [
      { id: 'A', x: 90, y: 145 },
      { id: 'B', x: 230, y: 65 },
      { id: 'C', x: 230, y: 225 },
      { id: 'D', x: 400, y: 145 },
      { id: 'E', x: 550, y: 145 },
    ],
    edges: [
      ['A', 'C', 2],
      ['C', 'D', 2],
      ['D', 'E', 3],
      ['A', 'B', 4],
      ['B', 'C', -3],
    ],
  },
  negativeCycle: {
    id: 'negativeCycle',
    label: 'Negative Cycle Demo (4-Node)',
    nodes: [
      { id: 'A', x: 100, y: 145 },
      { id: 'B', x: 260, y: 70 },
      { id: 'C', x: 440, y: 145 },
      { id: 'D', x: 260, y: 220 },
    ],
    edges: [
      ['A', 'B', 2],
      ['B', 'C', -4],
      ['C', 'D', 1],
      ['D', 'B', 1],
    ],
  },
}

const BF_LINES = {
  init: { cpp: 3, java: 3, python: 3 },
  round: { cpp: 4, java: 4, python: 4 },
  relax: { cpp: 6, java: 7, python: [6, 7] },
  negCycle: { cpp: 10, java: 11, python: 10 },
  done: { cpp: 12, java: 13, python: 11 },
}

function createBfStep({
  round = 0,
  activeEdge = null,
  dist = {},
  prev = {},
  negativeCycleDetected = false,
  done = false,
  highlightRole = 'neutral',
  codeLine = null,
  description = '',
}) {
  return {
    round,
    activeEdge: activeEdge ? [...activeEdge] : null,
    dist: { ...dist },
    prev: { ...prev },
    negativeCycleDetected,
    done,
    highlightRole,
    codeLine,
    description,
  }
}

/**
 * Generates step-by-step snapshots for Bellman-Ford directed shortest paths + negative-cycle detection.
 */
export function bellmanFordSteps(nodes = [], edges = [], startNode = 'A') {
  const ids = nodes.map((n) => n.id)
  if (!ids.includes(startNode)) {
    return [
      createBfStep({
        done: true,
        highlightRole: 'error',
        description: `Start node "${startNode}" does not exist in graph.`,
      }),
    ]
  }

  const dist = {}
  const prev = {}
  for (const id of ids) {
    dist[id] = Infinity
    prev[id] = null
  }
  dist[startNode] = 0

  const steps = [
    createBfStep({
      round: 0,
      dist,
      prev,
      codeLine: BF_LINES.init,
      description: `Initialized dist[${startNode}] = 0 and all other vertices to ∞.`,
    }),
  ]

  const vCount = ids.length
  for (let round = 1; round <= vCount - 1; round += 1) {
    let relaxed = false
    steps.push(
      createBfStep({
        round,
        dist,
        prev,
        highlightRole: 'peeking',
        codeLine: BF_LINES.round,
        description: `Starting edge-relaxation round ${round} of ${vCount - 1}.`,
      })
    )

    for (const [u, v, rawW] of edges) {
      const w = Number(rawW)
      if (!Number.isFinite(w) || !(u in dist) || !(v in dist)) continue
      if (dist[u] !== Infinity && dist[u] + w < dist[v]) {
        const oldVal = dist[v] === Infinity ? '∞' : dist[v]
        dist[v] = dist[u] + w
        prev[v] = u
        relaxed = true
        steps.push(
          createBfStep({
            round,
            activeEdge: [u, v, w],
            dist,
            prev,
            highlightRole: 'entering',
            codeLine: BF_LINES.relax,
            description: `Round ${round}: relaxed ${u} -> ${v} (w=${w}), updating dist[${v}] from ${oldVal} to ${dist[v]}.`,
          })
        )
      }
    }

    if (!relaxed) {
      steps.push(
        createBfStep({
          round,
          dist,
          prev,
          highlightRole: 'neutral',
          codeLine: BF_LINES.round,
          description: `No edges relaxed in round ${round} — distances converged early.`,
        })
      )
      break
    }
  }

  for (const [u, v, rawW] of edges) {
    const w = Number(rawW)
    if (!Number.isFinite(w) || !(u in dist) || !(v in dist)) continue
    if (dist[u] !== Infinity && dist[u] + w < dist[v]) {
      steps.push(
        createBfStep({
          round: vCount,
          activeEdge: [u, v, w],
          dist,
          prev,
          negativeCycleDetected: true,
          done: true,
          highlightRole: 'error',
          codeLine: BF_LINES.negCycle,
          description: `Negative-weight cycle detected! Edge ${u} -> ${v} (w=${w}) can still relax dist[${v}] in round ${vCount}.`,
        })
      )
      return steps
    }
  }

  steps.push(
    createBfStep({
      round: vCount,
      dist,
      prev,
      negativeCycleDetected: false,
      done: true,
      highlightRole: 'entering',
      codeLine: BF_LINES.done,
      description: `Bellman-Ford complete! No negative cycle reachable from ${startNode}.`,
    })
  )
  return steps
}
