import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import { createDsuState, disjointSetOperationSteps, dsuGroups } from './disjointSet.js'

describe('disjointSetOperationSteps', () => {
  it('merges components by rank and skips redundant unions without mutating initial state', () => {
    const initial = createDsuState(6)
    let state = disjointSetOperationSteps(initial, { type: 'union', a: 0, b: 1 }).at(-1).state
    state = disjointSetOperationSteps(state, { type: 'union', a: 2, b: 3 }).at(-1).state
    state = disjointSetOperationSteps(state, { type: 'union', a: 1, b: 3 }).at(-1).state

    assert.equal(initial.parent[1], 1)
    const conn = disjointSetOperationSteps(state, { type: 'connected', a: 0, b: 3 }).at(-1)
    assert.equal(conn.output, 'Yes')
    assert.equal(dsuGroups(state.parent).length, 3)

    const same = disjointSetOperationSteps(state, { type: 'union', a: 0, b: 2 }).at(-1)
    assert.equal(same.output, 'Already united')
  })

  it('compresses paths on find and guards invalid element indices', () => {
    const skewed = { n: 4, parent: [0, 0, 1, 2], rank: [2, 1, 0, 0] }
    const res = disjointSetOperationSteps(skewed, { type: 'find', a: 3 }).at(-1)
    assert.equal(res.output, 0)
    assert.deepEqual(res.state.parent, [0, 0, 0, 0])

    assert.equal(disjointSetOperationSteps(skewed, { type: 'find', a: 9 })[0].highlightRole, 'error')
  })
})
