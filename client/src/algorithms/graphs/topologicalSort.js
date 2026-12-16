export const DAG_PRESETS = {
  buildPipeline: {
    id: 'buildPipeline',
    label: 'Course / Build DAG (6 Nodes)',
    nodes: [
      { id: 'A', x: 95, y: 75 },
      { id: 'B', x: 95, y: 215 },
      { id: 'C', x: 265, y: 75 },
      { id: 'D', x: 265, y: 215 },
      { id: 'E', x: 435, y: 145 },
      { id: 'F', x: 560, y: 145 },
    ],
    edges: [
      ['A', 'C'],
      ['B', 'C'],
      ['B', 'D'],
      ['C', 'E'],
      ['D', 'E'],
      ['E', 'F'],
    ],
  },
  cyclicGraph: {
    id: 'cyclicGraph',
    label: 'Directed Cycle (Not a DAG)',
    nodes: [
      { id: 'A', x: 110, y: 145 },
      { id: 'B', x: 280, y: 65 },
      { id: 'C', x: 450, y: 145 },
      { id: 'D', x: 280, y: 225 },
    ],
    edges: [
      ['A', 'B'],
      ['B', 'C'],
      ['C', 'D'],
      ['D', 'B'],
    ],
  },
}

const TOPO_LINES = {
  indeg: { cpp: 3, java: 3, python: [5, 6] },
  seed: { cpp: 4, java: 4, python: 7 },
  pop: { cpp: 6, java: 6, python: 9 },
  relax: { cpp: 7, java: 7, python: [11, 12] },
  done: { cpp: 9, java: 9, python: 13 },
}

function createTopoStep({
  inDegree = {},
  queue = [],
  order = [],
  activeNode = null,
  hasCycle = false,
  done = false,
  highlightRole = 'neutral',
  codeLine = null,
  description = '',
}) {
  return {
    inDegree: { ...inDegree },
    queue: [...queue],
    order: [...order],
    activeNode,
    hasCycle,
    done,
    highlightRole,
    codeLine,
    description,
  }
}

/**
 * Generates Kahn's BFS topological sort step snapshots and detects cycles (non-DAG).
 */
export function topologicalSortSteps(nodes = [], edges = []) {
  const ids = nodes.map((n) => n.id)
  if (ids.length === 0) {
    return [createTopoStep({ done: true, highlightRole: 'error', description: 'Graph is empty.' })]
  }

  const adj = {}
  const inDegree = {}
  for (const id of ids) {
    adj[id] = []
    inDegree[id] = 0
  }

  for (const [u, v] of edges) {
    if (!(u in adj) || !(v in adj) || u === v) continue
    if (!adj[u].includes(v)) {
      adj[u].push(v)
      inDegree[v] += 1
    }
  }
  for (const id of ids) adj[id].sort()

  const steps = [
    createTopoStep({
      inDegree,
      codeLine: TOPO_LINES.indeg,
      description: 'Computed initial in-degree counts for every vertex.',
    }),
  ]

  const queue = ids.filter((id) => inDegree[id] === 0).sort()
  const order = []

  steps.push(
    createTopoStep({
      inDegree,
      queue,
      order,
      highlightRole: 'peeking',
      codeLine: TOPO_LINES.seed,
      description:
        queue.length > 0
          ? `Seeded queue with zero in-degree vertices: [${queue.join(', ')}].`
          : 'No zero in-degree vertices found — graph immediately has a cycle.',
    })
  )

  while (queue.length > 0) {
    const u = queue.shift()
    order.push(u)
    steps.push(
      createTopoStep({
        inDegree,
        queue,
        order,
        activeNode: u,
        highlightRole: 'entering',
        codeLine: TOPO_LINES.pop,
        description: `Popped ${u} (in-degree 0) and appended to topological order.`,
      })
    )

    for (const v of adj[u]) {
      inDegree[v] -= 1
      if (inDegree[v] === 0) queue.push(v)
      steps.push(
        createTopoStep({
          inDegree,
          queue,
          order,
          activeNode: v,
          highlightRole: inDegree[v] === 0 ? 'peeking' : 'neutral',
          codeLine: TOPO_LINES.relax,
          description: `Decremented inDegree[${v}] to ${inDegree[v]}${
            inDegree[v] === 0 ? ' and enqueued it' : ''
          }.`,
        })
      )
    }
  }

  const hasCycle = order.length !== ids.length
  steps.push(
    createTopoStep({
      inDegree,
      queue,
      order,
      hasCycle,
      done: true,
      highlightRole: hasCycle ? 'error' : 'entering',
      codeLine: TOPO_LINES.done,
      description: hasCycle
        ? `Cycle detected! Only ${order.length}/${ids.length} vertices resolved — topological sort impossible.`
        : `Topological Sort complete! Valid DAG order: ${order.join(' -> ')}.`,
    })
  )
  return steps
}
