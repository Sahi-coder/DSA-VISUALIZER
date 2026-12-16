export const CYCLE_PRESETS = {
  directedCycle: {
    id: 'directedCycle',
    label: 'Directed Graph (Has Cycle)',
    directed: true,
    nodes: [
      { id: 'A', x: 100, y: 145 },
      { id: 'B', x: 250, y: 65 },
      { id: 'C', x: 420, y: 65 },
      { id: 'D', x: 420, y: 225 },
      { id: 'E', x: 250, y: 225 },
    ],
    edges: [
      ['A', 'B'],
      ['B', 'C'],
      ['C', 'D'],
      ['D', 'E'],
      ['E', 'B'],
    ],
  },
  directedAcyclic: {
    id: 'directedAcyclic',
    label: 'Directed Acyclic Graph (DAG)',
    directed: true,
    nodes: [
      { id: 'A', x: 100, y: 145 },
      { id: 'B', x: 260, y: 65 },
      { id: 'C', x: 260, y: 225 },
      { id: 'D', x: 440, y: 145 },
    ],
    edges: [
      ['A', 'B'],
      ['A', 'C'],
      ['B', 'D'],
      ['C', 'D'],
    ],
  },
  undirectedCycle: {
    id: 'undirectedCycle',
    label: 'Undirected Graph (Triangle Cycle)',
    directed: false,
    nodes: [
      { id: 'A', x: 110, y: 145 },
      { id: 'B', x: 280, y: 65 },
      { id: 'C', x: 280, y: 225 },
      { id: 'D', x: 460, y: 145 },
    ],
    edges: [
      ['A', 'B'],
      ['B', 'C'],
      ['A', 'C'],
      ['B', 'D'],
    ],
  },
  undirectedTree: {
    id: 'undirectedTree',
    label: 'Undirected Tree (Acyclic)',
    directed: false,
    nodes: [
      { id: 'A', x: 110, y: 145 },
      { id: 'B', x: 280, y: 65 },
      { id: 'C', x: 280, y: 225 },
      { id: 'D', x: 460, y: 65 },
    ],
    edges: [
      ['A', 'B'],
      ['A', 'C'],
      ['B', 'D'],
    ],
  },
}

const CYCLE_LINES = {
  markVisiting: { cpp: 2, java: 2, python: 2 },
  backEdge: { cpp: 4, java: 4, python: 4 },
  descend: { cpp: 5, java: 5, python: 5 },
  markDone: { cpp: 7, java: 7, python: 6 },
}

function createCycleStep({
  directed = true,
  colors = {}, // 0 unvisited, 1 visiting, 2 done
  activeNode = null,
  cycleEdge = null,
  hasCycle = false,
  done = false,
  highlightRole = 'neutral',
  codeLine = null,
  description = '',
}) {
  return {
    directed,
    colors: { ...colors },
    activeNode,
    cycleEdge: cycleEdge ? [...cycleEdge] : null,
    hasCycle,
    done,
    highlightRole,
    codeLine,
    description,
  }
}

/**
 * Generates 3-color DFS (directed) or parent-tracked DFS (undirected) Cycle Detection snapshots.
 */
export function cycleDetectionSteps(nodes = [], edges = [], directed = true) {
  const ids = nodes.map((n) => n.id)
  if (ids.length === 0) {
    return [createCycleStep({ directed, done: true, highlightRole: 'error', description: 'Graph is empty.' })]
  }

  const adj = {}
  const colors = {}
  for (const id of ids) {
    adj[id] = []
    colors[id] = 0
  }

  for (const [u, v] of edges) {
    if (!(u in adj) || !(v in adj) || u === v) continue
    if (!adj[u].includes(v)) adj[u].push(v)
    if (!directed && !adj[v].includes(u)) adj[v].push(u)
  }
  for (const id of ids) adj[id].sort()

  const steps = [
    createCycleStep({
      directed,
      colors,
      description: `Initialized ${directed ? 'Directed (3-Color DFS)' : 'Undirected (Parent-Aware DFS)'} cycle check.`,
    }),
  ]

  let foundCycle = false

  function dfsDirected(u) {
    colors[u] = 1
    steps.push(
      createCycleStep({
        directed,
        colors,
        activeNode: u,
        highlightRole: 'peeking',
        codeLine: CYCLE_LINES.markVisiting,
        description: `Entered ${u} -> marked Visiting (in active recursion stack).`,
      })
    )

    for (const v of adj[u]) {
      if (colors[v] === 1) {
        foundCycle = true
        steps.push(
          createCycleStep({
            directed,
            colors,
            activeNode: u,
            cycleEdge: [u, v],
            hasCycle: true,
            done: true,
            highlightRole: 'error',
            codeLine: CYCLE_LINES.backEdge,
            description: `Cycle detected! Back-edge ${u} -> ${v} hits a currently Visiting node.`,
          })
        )
        return true
      }
      if (colors[v] === 0) {
        steps.push(
          createCycleStep({
            directed,
            colors,
            activeNode: v,
            codeLine: CYCLE_LINES.descend,
            description: `Exploring edge ${u} -> ${v}.`,
          })
        )
        if (dfsDirected(v)) return true
      }
    }

    colors[u] = 2
    steps.push(
      createCycleStep({
        directed,
        colors,
        activeNode: u,
        highlightRole: 'entering',
        codeLine: CYCLE_LINES.markDone,
        description: `Finished ${u} -> marked Done (safe, exited recursion stack).`,
      })
    )
    return false
  }

  function dfsUndirected(u, parent) {
    colors[u] = 1
    steps.push(
      createCycleStep({
        directed,
        colors,
        activeNode: u,
        highlightRole: 'peeking',
        codeLine: CYCLE_LINES.markVisiting,
        description: `Visited ${u} (parent = ${parent ?? 'none'}).`,
      })
    )

    for (const v of adj[u]) {
      if (colors[v] === 0) {
        steps.push(
          createCycleStep({
            directed,
            colors,
            activeNode: v,
            codeLine: CYCLE_LINES.descend,
            description: `Exploring edge ${u} — ${v}.`,
          })
        )
        if (dfsUndirected(v, u)) return true
      } else if (v !== parent) {
        foundCycle = true
        steps.push(
          createCycleStep({
            directed,
            colors,
            activeNode: u,
            cycleEdge: [u, v],
            hasCycle: true,
            done: true,
            highlightRole: 'error',
            codeLine: CYCLE_LINES.backEdge,
            description: `Cycle detected! Edge ${u} — ${v} reaches already-visited non-parent ${v}.`,
          })
        )
        return true
      }
    }

    colors[u] = 2
    steps.push(
      createCycleStep({
        directed,
        colors,
        activeNode: u,
        highlightRole: 'entering',
        codeLine: CYCLE_LINES.markDone,
        description: `Finished ${u} subtree cleanly.`,
      })
    )
    return false
  }

  for (const id of ids) {
    if (colors[id] === 0) {
      const hit = directed ? dfsDirected(id) : dfsUndirected(id, null)
      if (hit) break
    }
  }

  if (!foundCycle) {
    steps.push(
      createCycleStep({
        directed,
        colors,
        hasCycle: false,
        done: true,
        highlightRole: 'entering',
        codeLine: CYCLE_LINES.markDone,
        description: `No cycles detected! Graph is acyclic.`,
      })
    )
  }

  return steps
}
