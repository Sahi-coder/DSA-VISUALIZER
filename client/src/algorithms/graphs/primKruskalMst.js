export const MST_PRESETS = {
  network: {
    id: 'network',
    label: 'Connected Network (6 Nodes)',
    nodes: [
      { id: 'A', x: 95, y: 145 },
      { id: 'B', x: 245, y: 65 },
      { id: 'C', x: 245, y: 225 },
      { id: 'D', x: 405, y: 65 },
      { id: 'E', x: 405, y: 225 },
      { id: 'F', x: 545, y: 145 },
    ],
    edges: [
      ['A', 'B', 4],
      ['A', 'C', 2],
      ['B', 'C', 1],
      ['B', 'D', 5],
      ['C', 'E', 8],
      ['D', 'E', 2],
      ['D', 'F', 6],
      ['E', 'F', 3],
    ],
  },
  diamond: {
    id: 'diamond',
    label: 'Pentagon Ring (5 Nodes)',
    nodes: [
      { id: 'A', x: 110, y: 145 },
      { id: 'B', x: 260, y: 60 },
      { id: 'C', x: 260, y: 230 },
      { id: 'D', x: 440, y: 60 },
      { id: 'E', x: 440, y: 230 },
    ],
    edges: [
      ['A', 'B', 3],
      ['A', 'C', 5],
      ['B', 'C', 1],
      ['B', 'D', 6],
      ['C', 'E', 2],
      ['D', 'E', 4],
      ['B', 'E', 7],
    ],
  },
}

const PRIM_LINES = {
  init: { cpp: 4, java: 4, python: 4 },
  pop: { cpp: 6, java: 6, python: 6 },
  skip: { cpp: 7, java: 7, python: 7 },
  accept: { cpp: 8, java: 8, python: 8 },
  push: { cpp: 10, java: 10, python: 10 },
  done: { cpp: 12, java: 12, python: 11 },
}

const KRUSKAL_LINES = {
  sort: { cpp: 2, java: 3, python: 2 },
  check: { cpp: 7, java: 7, python: 9 },
  accept: { cpp: 8, java: 8, python: 10 },
  done: { cpp: 10, java: 10, python: 11 },
}

function createMstStep({
  visited = [],
  mstEdges = [],
  candidateEdge = null,
  rejectedEdge = null,
  totalWeight = 0,
  sortedEdges = [],
  done = false,
  highlightRole = 'neutral',
  codeLine = null,
  description = '',
}) {
  return {
    visited: [...visited],
    mstEdges: mstEdges.map((e) => [...e]),
    candidateEdge: candidateEdge ? [...candidateEdge] : null,
    rejectedEdge: rejectedEdge ? [...rejectedEdge] : null,
    totalWeight,
    sortedEdges: sortedEdges.map((e) => [...e]),
    done,
    highlightRole,
    codeLine,
    description,
  }
}

/**
 * Generates step-by-step snapshots for Prim's Minimum Spanning Tree algorithm.
 */
export function primMstSteps(nodes = [], edges = [], startNode = 'A') {
  const ids = nodes.map((n) => n.id)
  if (!ids.includes(startNode)) {
    return [
      createMstStep({
        done: true,
        highlightRole: 'error',
        description: `Start node "${startNode}" does not exist.`,
      }),
    ]
  }

  const adj = {}
  for (const id of ids) adj[id] = []
  for (const [u, v, rawW] of edges) {
    const w = Number(rawW)
    if (!Number.isFinite(w) || !(u in adj) || !(v in adj) || u === v) continue
    adj[u].push([v, w])
    adj[v].push([u, w])
  }

  const visited = new Set()
  const mstEdges = []
  let totalWeight = 0
  const pq = [{ w: 0, u: startNode, parent: null }]

  const steps = [
    createMstStep({
      codeLine: PRIM_LINES.init,
      description: `Prim's MST initialized at root ${startNode}; pushing (cost 0, ${startNode}).`,
    }),
  ]

  while (pq.length > 0) {
    pq.sort((a, b) => a.w - b.w || a.u.localeCompare(b.u))
    const { w, u, parent } = pq.shift()

    if (visited.has(u)) {
      steps.push(
        createMstStep({
          visited: [...visited],
          mstEdges,
          rejectedEdge: parent ? [parent, u, w] : null,
          totalWeight,
          highlightRole: 'leaving',
          codeLine: PRIM_LINES.skip,
          description: `Skipped stale edge ${parent ?? ''}-${u} (w=${w}): ${u} is already in MST.`,
        })
      )
      continue
    }

    visited.add(u)
    if (parent !== null) {
      mstEdges.push([parent, u, w])
      totalWeight += w
    }

    steps.push(
      createMstStep({
        visited: [...visited],
        mstEdges,
        candidateEdge: parent ? [parent, u, w] : null,
        totalWeight,
        highlightRole: 'entering',
        codeLine: PRIM_LINES.accept,
        description:
          parent === null
            ? `Added start vertex ${u} to MST.`
            : `Accepted lightest frontier edge ${parent}-${u} (w=${w}); MST weight = ${totalWeight}.`,
      })
    )

    for (const [v, ew] of adj[u]) {
      if (!visited.has(v)) {
        pq.push({ w: ew, u: v, parent: u })
      }
    }
    if (adj[u].some(([v]) => !visited.has(v))) {
      steps.push(
        createMstStep({
          visited: [...visited],
          mstEdges,
          totalWeight,
          highlightRole: 'peeking',
          codeLine: PRIM_LINES.push,
          description: `Queued unvisited neighbor edges from ${u} into min-priority frontier.`,
        })
      )
    }
  }

  const connected = visited.size === ids.length
  steps.push(
    createMstStep({
      visited: [...visited],
      mstEdges,
      totalWeight,
      done: true,
      highlightRole: connected ? 'entering' : 'error',
      codeLine: PRIM_LINES.done,
      description: connected
        ? `Prim's MST complete! ${mstEdges.length} edges, total weight = ${totalWeight}.`
        : `Graph disconnected: spanning forest built across ${visited.size}/${ids.length} vertices (weight = ${totalWeight}).`,
    })
  )

  return steps
}

/**
 * Generates step-by-step snapshots for Kruskal's Minimum Spanning Tree algorithm using DSU.
 */
export function kruskalMstSteps(nodes = [], edges = []) {
  const ids = nodes.map((n) => n.id)
  if (ids.length === 0) {
    return [createMstStep({ done: true, highlightRole: 'error', description: 'Graph is empty.' })]
  }

  const sorted = edges
    .map(([u, v, rawW]) => [u, v, Number(rawW)])
    .filter(([u, v, w]) => ids.includes(u) && ids.includes(v) && u !== v && Number.isFinite(w))
    .sort((a, b) => a[2] - b[2] || a[0].localeCompare(b[0]) || a[1].localeCompare(b[1]))

  const parent = {}
  for (const id of ids) parent[id] = id
  function find(x) {
    while (parent[x] !== x) {
      parent[x] = parent[parent[x]]
      x = parent[x]
    }
    return x
  }

  const mstEdges = []
  let totalWeight = 0
  const visitedSet = new Set()

  const steps = [
    createMstStep({
      sortedEdges: sorted,
      codeLine: KRUSKAL_LINES.sort,
      description: `Sorted ${sorted.length} edges by ascending weight; initialized ${ids.length} disjoint sets.`,
    }),
  ]

  for (const [u, v, w] of sorted) {
    const ru = find(u)
    const rv = find(v)
    if (ru !== rv) {
      parent[ru] = rv
      mstEdges.push([u, v, w])
      visitedSet.add(u)
      visitedSet.add(v)
      totalWeight += w
      steps.push(
        createMstStep({
          visited: [...visitedSet],
          mstEdges,
          candidateEdge: [u, v, w],
          totalWeight,
          sortedEdges: sorted,
          highlightRole: 'entering',
          codeLine: KRUSKAL_LINES.accept,
          description: `Accepted ${u}-${v} (w=${w}): joins separate components (${ru} & ${rv}); total = ${totalWeight}.`,
        })
      )
      if (mstEdges.length === ids.length - 1) break
    } else {
      steps.push(
        createMstStep({
          visited: [...visitedSet],
          mstEdges,
          rejectedEdge: [u, v, w],
          totalWeight,
          sortedEdges: sorted,
          highlightRole: 'leaving',
          codeLine: KRUSKAL_LINES.check,
          description: `Skipped ${u}-${v} (w=${w}): both endpoints already share root ${ru} (would form a cycle).`,
        })
      )
    }
  }

  const complete = mstEdges.length === ids.length - 1
  steps.push(
    createMstStep({
      visited: [...visitedSet],
      mstEdges,
      totalWeight,
      sortedEdges: sorted,
      done: true,
      highlightRole: complete ? 'entering' : 'error',
      codeLine: KRUSKAL_LINES.done,
      description: complete
        ? `Kruskal's MST complete! Selected ${mstEdges.length} edges, total weight = ${totalWeight}.`
        : `Graph disconnected: selected ${mstEdges.length} spanning forest edges (weight = ${totalWeight}).`,
    })
  )

  return steps
}
