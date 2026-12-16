import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import { MST_PRESETS, kruskalMstSteps, primMstSteps } from './primKruskalMst.js'

describe('Prim and Kruskal MST algorithms', () => {
  it('both compute the same optimal total MST weight on connected weighted presets', () => {
    for (const preset of [MST_PRESETS.network, MST_PRESETS.diamond]) {
      const primLast = primMstSteps(preset.nodes, preset.edges, 'A').at(-1)
      const kruskalLast = kruskalMstSteps(preset.nodes, preset.edges).at(-1)

      assert.equal(primLast.done, true)
      assert.equal(kruskalLast.done, true)
      assert.equal(primLast.mstEdges.length, preset.nodes.length - 1)
      assert.equal(kruskalLast.mstEdges.length, preset.nodes.length - 1)
      assert.equal(primLast.totalWeight, kruskalLast.totalWeight)
    }
    // Network optimal MST: B-C(1) + A-C(2) + D-E(2) + E-F(3) + B-D(5) = 13
    assert.equal(primMstSteps(MST_PRESETS.network.nodes, MST_PRESETS.network.edges, 'A').at(-1).totalWeight, 13)
  })

  it('handles disconnected graphs cleanly without infinite loops', () => {
    const nodes = [{ id: 'A' }, { id: 'B' }, { id: 'C' }]
    const edges = [['A', 'B', 4]]
    const primLast = primMstSteps(nodes, edges, 'A').at(-1)
    const kruskalLast = kruskalMstSteps(nodes, edges).at(-1)

    assert.equal(primLast.highlightRole, 'error')
    assert.equal(kruskalLast.highlightRole, 'error')
    assert.equal(kruskalLast.mstEdges.length, 1)
  })
})
