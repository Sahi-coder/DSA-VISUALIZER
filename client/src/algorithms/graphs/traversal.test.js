import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import {
  addUndirectedEdge,
  buildAdjacencyList,
  GRAPH_PRESETS,
  removeUndirectedEdge,
} from './graphData.js'
import { bfsSteps, dfsSteps } from './traversal.js'

describe('Graph adjacency, BFS, and DFS', () => {
  it('builds a sorted undirected adjacency list and edits edges purely', () => {
    const { nodes, edges } = GRAPH_PRESETS.network
    const adj = buildAdjacencyList(nodes, edges)

    assert.deepEqual(adj.A, ['B', 'C'])
    assert.deepEqual(adj.F, ['D', 'E'])

    const added = addUndirectedEdge(edges, 'A', 'F')
    assert.equal(added.length, edges.length + 1)
    assert.equal(edges.length, 7)

    const removed = removeUndirectedEdge(added, 'A', 'F')
    assert.equal(removed.length, edges.length)
  })

  it('runs BFS level-by-level on the connected network', () => {
    const { nodes, edges } = GRAPH_PRESETS.network
    const adj = buildAdjacencyList(nodes, edges)
    const steps = bfsSteps(adj, 'A')
    const last = steps.at(-1)

    assert.equal(last.done, true)
    assert.deepEqual(last.order, ['A', 'B', 'C', 'D', 'E', 'F'])
  })

  it('runs DFS deeply before backtracking', () => {
    const { nodes, edges } = GRAPH_PRESETS.network
    const adj = buildAdjacencyList(nodes, edges)
    const steps = dfsSteps(adj, 'A')
    const last = steps.at(-1)

    assert.equal(last.done, true)
    assert.deepEqual(last.order, ['A', 'B', 'D', 'F', 'E', 'C'])
  })

  it('handles disconnected nodes and invalid start nodes safely', () => {
    const adj = { A: ['B'], B: ['A'], Z: [] }
    const bfs = bfsSteps(adj, 'A').at(-1)
    assert.deepEqual(bfs.order, ['A', 'B'])

    const badStart = dfsSteps(adj, 'MISSING')
    assert.equal(badStart.length, 1)
    assert.equal(badStart[0].done, true)
  })
})
