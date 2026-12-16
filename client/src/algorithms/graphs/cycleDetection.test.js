import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import { CYCLE_PRESETS, cycleDetectionSteps } from './cycleDetection.js'

describe('cycleDetectionSteps', () => {
  it('detects back-edges in directed cyclic graphs and confirms DAGs acyclic', () => {
    const cyc = cycleDetectionSteps(
      CYCLE_PRESETS.directedCycle.nodes,
      CYCLE_PRESETS.directedCycle.edges,
      true
    ).at(-1)
    assert.equal(cyc.hasCycle, true)
    assert.equal(cyc.done, true)

    const dag = cycleDetectionSteps(
      CYCLE_PRESETS.directedAcyclic.nodes,
      CYCLE_PRESETS.directedAcyclic.edges,
      true
    ).at(-1)
    assert.equal(dag.hasCycle, false)
    assert.equal(dag.done, true)
  })

  it('ignores immediate parent edge in undirected trees while detecting cycles', () => {
    const tree = cycleDetectionSteps(
      CYCLE_PRESETS.undirectedTree.nodes,
      CYCLE_PRESETS.undirectedTree.edges,
      false
    ).at(-1)
    assert.equal(tree.hasCycle, false)

    const tri = cycleDetectionSteps(
      CYCLE_PRESETS.undirectedCycle.nodes,
      CYCLE_PRESETS.undirectedCycle.edges,
      false
    ).at(-1)
    assert.equal(tri.hasCycle, true)
  })
})
