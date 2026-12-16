import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import { BELLMAN_PRESETS, bellmanFordSteps } from './bellmanFord.js'

describe('bellmanFordSteps', () => {
  it('computes multi-round shortest paths across negative-weight edges without cycles', () => {
    const { nodes, edges } = BELLMAN_PRESETS.negativeValid
    const steps = bellmanFordSteps(nodes, edges, 'A')
    const last = steps[steps.length - 1]

    assert.equal(last.done, true)
    assert.equal(last.negativeCycleDetected, false)
    assert.deepEqual(last.dist, { A: 0, B: 4, C: 1, D: 3, E: 6 })
  })

  it('detects reachable negative-weight cycles on round V', () => {
    const { nodes, edges } = BELLMAN_PRESETS.negativeCycle
    const last = bellmanFordSteps(nodes, edges, 'A').at(-1)

    assert.equal(last.done, true)
    assert.equal(last.negativeCycleDetected, true)
    assert.equal(last.highlightRole, 'error')
  })

  it('guards invalid start nodes cleanly', () => {
    const err = bellmanFordSteps(BELLMAN_PRESETS.negativeValid.nodes, [], 'Z')
    assert.equal(err[0].highlightRole, 'error')
  })
})
