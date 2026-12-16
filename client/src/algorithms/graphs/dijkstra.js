export const WEIGHTED_GRAPH_PRESETS = {
  city: {
    id: 'city',
    label: 'Relaxation Demo (6 Nodes)',
    nodes: [
      { id: 'A', x: 100, y: 150 },
      { id: 'B', x: 250, y: 65 },
      { id: 'C', x: 250, y: 235 },
      { id: 'D', x: 410, y: 65 },
      { id: 'E', x: 410, y: 235 },
      { id: 'F', x: 550, y: 150 },
    ],
    edges: [
      ['A', 'B', 4],
      ['A', 'C', 2],
      ['B', 'C', 1],
      ['B', 'D', 5],
      ['C', 'E', 10],
      ['D', 'E', 2],
      ['D', 'F', 6],
      ['E', 'F', 3],
    ],
  },
  campus: {
    id: 'campus',
    label: 'Alternative Detour (6 Nodes)',
    nodes: [
      { id: 'A', x: 100, y: 150 },
      { id: 'B', x: 250, y: 65 },
      { id: 'C', x: 250, y: 235 },
      { id: 'D', x: 410, y: 65 },
      { id: 'E', x: 410, y: 235 },
      { id: 'F', x: 550, y: 150 },
    ],
    edges: [
      ['A', 'B', 7],
      ['A', 'C', 3],
      ['B', 'D', 2],
      ['C', 'D', 4],
      ['C', 'E', 6],
      ['D', 'F', 8],
      ['E', 'F', 1],
    ],
  },
}

const DIJKSTRA_LINES = {
  init: { cpp: 5, java: 5, python: 6 },
  pop: { cpp: 7, java: 7, python: 8 },
  skipStale: { cpp: 8, java: 8, python: 9 },
  checkEdge: { cpp: 10, java: 11, python: 11 },
  relax: { cpp: [10, 11], java: [11, 12], python: [11, 12] },
  done: { cpp: 17, java: 17, python: 14 },
}

export function buildWeightedAdjacency(nodes = [], edges = []) {
  const adjacency = {}
  for (const node of nodes) {
    adjacency[node.id] = []
  }

  for (const [u, v, rawW] of edges) {
    const w = Number(rawW)
    if (!(u in adjacency) || !(v in adjacency) || u === v || !Number.isFinite(w)) continue
    if (!adjacency[u].some(([n]) => n === v)) adjacency[u].push([v, w])
    if (!adjacency[v].some(([n]) => n === u)) adjacency[v].push([u, w])
  }

  for (const key of Object.keys(adjacency)) {
    adjacency[key].sort((a, b) => a[0].localeCompare(b[0]))
  }
  return adjacency
}

export function reconstructPath(prev, startNode, targetNode) {
  if (!targetNode || !(targetNode in prev)) return []
  const path = []
  let curr = targetNode
  const guard = new Set()

  while (curr !== null && curr !== undefined && !guard.has(curr)) {
    guard.add(curr)
    path.unshift(curr)
    if (curr === startNode) {
      return path
    }
    curr = prev[curr]
  }
  return []
}

function createDijkstraStep({
  currentNode = null,
  activeEdge = null,
  frontier = [],
  settled = [],
  dist = {},
  prev = {},
  path = [],
  highlightRole = 'neutral',
  done = false,
  codeLine = null,
  description = '',
}) {
  return {
    currentNode,
    activeEdge: activeEdge ? [...activeEdge] : null,
    frontier: frontier.map((item) => ({ ...item })),
    settled: [...settled],
    dist: { ...dist },
    prev: { ...prev },
    path: [...path],
    highlightRole,
    done,
    codeLine,
    description,
  }
}

/**
 * Generates step-by-step snapshots for Dijkstra's Shortest Path algorithm.
 */
export function dijkstraSteps(nodes = [], edges = [], startNode = 'A', targetNode = 'F') {
  const nodeIds = nodes.map((n) => n.id)
  if (!nodeIds.includes(startNode)) {
    return [
      createDijkstraStep({
        highlightRole: 'error',
        done: true,
        description: `Start node "${startNode}" does not exist in graph.`,
      }),
    ]
  }

  if (edges.some(([, , w]) => !Number.isFinite(Number(w)) || Number(w) < 0)) {
    return [
      createDijkstraStep({
        highlightRole: 'error',
        done: true,
        description: 'Dijkstra requires non-negative edge weights (>= 0).',
      }),
    ]
  }

  const adj = buildWeightedAdjacency(nodes, edges)
  const dist = {}
  const prev = {}
  for (const id of nodeIds) {
    dist[id] = Infinity
    prev[id] = null
  }
  dist[startNode] = 0

  const pq = [{ node: startNode, dist: 0 }]
  const settled = []
  const steps = [
    createDijkstraStep({
      frontier: pq,
      settled,
      dist,
      prev,
      codeLine: DIJKSTRA_LINES.init,
      description: `Initialized dist[${startNode}] = 0 and all others to ∞; pushed (${startNode}: 0) to priority queue.`,
    }),
  ]

  while (pq.length > 0) {
    pq.sort((a, b) => a.dist - b.dist || a.node.localeCompare(b.node))
    const { node: u, dist: poppedDist } = pq.shift()

    if (settled.includes(u) || poppedDist > dist[u]) {
      steps.push(
        createDijkstraStep({
          currentNode: u,
          frontier: pq,
          settled,
          dist,
          prev,
          codeLine: DIJKSTRA_LINES.skipStale,
          description: `Popped stale (${u}: ${poppedDist}) — better distance ${dist[u]} already finalized; skipping.`,
        })
      )
      continue
    }

    settled.push(u)
    steps.push(
      createDijkstraStep({
        currentNode: u,
        frontier: pq,
        settled,
        dist,
        prev,
        highlightRole: 'peeking',
        codeLine: DIJKSTRA_LINES.pop,
        description: `Popped min-distance node ${u} (dist = ${dist[u]}) and settled it.`,
      })
    )

    for (const [v, w] of adj[u] ?? []) {
      const candidate = dist[u] + w
      if (candidate < dist[v]) {
        const oldText = dist[v] === Infinity ? '∞' : dist[v]
        dist[v] = candidate
        prev[v] = u
        pq.push({ node: v, dist: candidate })
        steps.push(
          createDijkstraStep({
            currentNode: u,
            activeEdge: [u, v],
            frontier: pq,
            settled,
            dist,
            prev,
            highlightRole: 'entering',
            codeLine: DIJKSTRA_LINES.relax,
            description: `Relaxed edge ${u}-${v} (weight ${w}): improved dist[${v}] from ${oldText} to ${candidate}.`,
          })
        )
      } else {
        steps.push(
          createDijkstraStep({
            currentNode: u,
            activeEdge: [u, v],
            frontier: pq,
            settled,
            dist,
            prev,
            highlightRole: 'neutral',
            codeLine: DIJKSTRA_LINES.checkEdge,
            description: `Checked edge ${u}-${v} (${dist[u]} + ${w} = ${candidate} >= ${dist[v]}): no update.`,
          })
        )
      }
    }
  }

  const finalPath = reconstructPath(prev, startNode, targetNode)
  const targetCost = targetNode && targetNode in dist ? dist[targetNode] : Infinity

  steps.push(
    createDijkstraStep({
      settled,
      dist,
      prev,
      path: finalPath,
      highlightRole: finalPath.length > 0 ? 'entering' : 'neutral',
      done: true,
      codeLine: DIJKSTRA_LINES.done,
      description:
        finalPath.length > 0
          ? `Dijkstra complete! Shortest path ${startNode} -> ${targetNode} (cost ${targetCost}): ${finalPath.join(' -> ')}.`
          : `Dijkstra complete! Target ${targetNode} is unreachable from ${startNode}.`,
    })
  )

  return steps
}
