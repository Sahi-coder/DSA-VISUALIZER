import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import { DAG_PRESETS, topologicalSortSteps } from './topologicalSort.js'

describe('topologicalSortSteps', () => {
  it('produces a valid linear ordering where every edge u->v satisfies pos[u] < pos[v]', () => {
    const { nodes, edges } = DAG_PRESETS.buildPipeline
    const last = topologicalSortSteps(nodes, edges).at(-1)

    assert.equal(last.done, true)
    assert.equal(last.hasCycle, false)
    assert.equal(last.order.length, nodes.length)

    const pos = new Map(last.order.map((id, idx) => [id, idx]))
    for (const [u, v] of edges) {
      assert.ok(pos.get(u) < pos.get(v), `Edge ${u}->${v} violated topological order`)
    }
  })

  it('detects cycles when graph is not a DAG', () => {
    const { nodes, edges } = DAG_PRESETS.cyclicGraph
    const last = topologicalSortSteps(nodes, edges).at(-1)

    assert.equal(last.hasCycle, true)
    assert.equal(last.highlightRole, 'error')
  })
})
