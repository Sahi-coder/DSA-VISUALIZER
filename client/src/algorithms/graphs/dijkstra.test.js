import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import {
  dijkstraSteps,
  reconstructPath,
  WEIGHTED_GRAPH_PRESETS,
} from './dijkstra.js'

describe('dijkstraSteps', () => {
  it('relaxes multi-hop shorter paths and reconstructs shortest path A -> F cleanly', () => {
    const { nodes, edges } = WEIGHTED_GRAPH_PRESETS.city
    const steps = dijkstraSteps(nodes, edges, 'A', 'F')
    const last = steps.at(-1)

    assert.equal(last.done, true)
    assert.equal(last.dist.A, 0)
    assert.equal(last.dist.C, 2)
    assert.equal(last.dist.B, 3) // A->C(2)->B(1) = 3 < A->B(4)
    assert.equal(last.dist.D, 8)
    assert.equal(last.dist.E, 10)
    assert.equal(last.dist.F, 13)
    assert.deepEqual(last.path, ['A', 'C', 'B', 'D', 'E', 'F'])
  })

  it('handles unreachable target vertices without crashing', () => {
    const nodes = [
      { id: 'A', x: 100, y: 100 },
      { id: 'B', x: 200, y: 100 },
      { id: 'Z', x: 300, y: 100 },
    ]
    const edges = [['A', 'B', 5]]
    const steps = dijkstraSteps(nodes, edges, 'A', 'Z')
    const last = steps.at(-1)

    assert.equal(last.dist.B, 5)
    assert.equal(last.dist.Z, Infinity)
    assert.deepEqual(last.path, [])
    assert.match(last.description, /unreachable/i)
  })

  it('guards against negative edge weights and missing start nodes', () => {
    const { nodes } = WEIGHTED_GRAPH_PRESETS.city
    const negSteps = dijkstraSteps(nodes, [['A', 'B', -2]], 'A', 'B')
    assert.equal(negSteps[0].highlightRole, 'error')
    assert.match(negSteps[0].description, /non-negative/i)

    const missingStart = dijkstraSteps(nodes, [], 'Q', 'A')
    assert.equal(missingStart[0].highlightRole, 'error')
    assert.deepEqual(reconstructPath({ A: null }, 'A', 'Z'), [])
  })
})
