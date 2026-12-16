import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import { FLOYD_PRESETS, floydWarshallSteps } from './floydWarshall.js'

describe('floydWarshallSteps', () => {
  it('computes all-pairs shortest distances via multi-hop relaxation', () => {
    const { nodes, edges } = FLOYD_PRESETS.city4
    const steps = floydWarshallSteps(nodes, edges)
    const last = steps[steps.length - 1]

    assert.equal(last.done, true)
    assert.equal(last.negativeCycle, false)
    // A->B=3, A->C=5, A->D=6 (via A->B->C->D = 3+2+1 < 10!)
    assert.deepEqual(last.matrix[0], [0, 3, 5, 6])
    // D->A = D->B(4) + B->C(2) + C->A(5) = 11
    assert.equal(last.matrix[3][0], 11)
  })

  it('handles negative edges cleanly and detects negative cycles on diagonal', () => {
    const negValid = floydWarshallSteps(
      FLOYD_PRESETS.negEdge4.nodes,
      FLOYD_PRESETS.negEdge4.edges
    ).at(-1)
    assert.equal(negValid.negativeCycle, false)
    // A->C via B: 4 + (-3) = 1 < 5
    assert.equal(negValid.matrix[0][2], 1)

    const negCycle = floydWarshallSteps(
      ['A', 'B'],
      [
        ['A', 'B', 1],
        ['B', 'A', -3],
      ]
    ).at(-1)
    assert.equal(negCycle.negativeCycle, true)
    assert.equal(negCycle.highlightRole, 'error')
  })
})
