export const GRAPH_PRESETS = {
  network: {
    id: 'network',
    label: 'Connected Network',
    nodes: [
      { id: 'A', x: 110, y: 150 },
      { id: 'B', x: 250, y: 70 },
      { id: 'C', x: 250, y: 230 },
      { id: 'D', x: 410, y: 70 },
      { id: 'E', x: 410, y: 230 },
      { id: 'F', x: 540, y: 150 },
    ],
    edges: [
      ['A', 'B'],
      ['A', 'C'],
      ['B', 'D'],
      ['B', 'E'],
      ['C', 'E'],
      ['D', 'F'],
      ['E', 'F'],
    ],
  },
  branching: {
    id: 'branching',
    label: 'Tree with Cross Edge',
    nodes: [
      { id: 'A', x: 320, y: 48 },
      { id: 'B', x: 185, y: 135 },
      { id: 'C', x: 455, y: 135 },
      { id: 'D', x: 105, y: 240 },
      { id: 'E', x: 255, y: 240 },
      { id: 'F', x: 385, y: 240 },
      { id: 'G', x: 535, y: 240 },
    ],
    edges: [
      ['A', 'B'],
      ['A', 'C'],
      ['B', 'D'],
      ['B', 'E'],
      ['C', 'F'],
      ['C', 'G'],
      ['E', 'F'],
    ],
  },
}

/**
 * Builds a deterministic sorted adjacency list from nodes and undirected edges.
 */
export function buildAdjacencyList(nodes = [], edges = []) {
  const adjacency = {}
  for (const node of nodes) {
    adjacency[node.id] = []
  }

  for (const [u, v] of edges) {
    if (!(u in adjacency) || !(v in adjacency) || u === v) continue
    if (!adjacency[u].includes(v)) adjacency[u].push(v)
    if (!adjacency[v].includes(u)) adjacency[v].push(u)
  }

  for (const key of Object.keys(adjacency)) {
    adjacency[key].sort()
  }
  return adjacency
}

export function hasUndirectedEdge(edges, a, b) {
  return edges.some(
    ([u, v]) => (u === a && v === b) || (u === b && v === a)
  )
}

export function addUndirectedEdge(edges, a, b) {
  if (a === b || hasUndirectedEdge(edges, a, b)) {
    return edges
  }
  return [...edges, [a, b]]
}

export function removeUndirectedEdge(edges, a, b) {
  return edges.filter(
    ([u, v]) => !((u === a && v === b) || (u === b && v === a))
  )
}
