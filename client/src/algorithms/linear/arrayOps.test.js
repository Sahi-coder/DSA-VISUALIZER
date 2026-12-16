import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { arrayOperationSteps, arraySequenceSteps } from './arrayOps.js'

describe('arrayOperationSteps', () => {
  it('inserts at arbitrary index by shifting elements right without mutating input', () => {
    const initial = [10, 20, 30]
    const steps = arrayOperationSteps(initial, { type: 'insert', index: 1, value: 99 })

    assert.deepEqual(initial, [10, 20, 30])
    assert.equal(steps.length, 4) // prepare + 2 shifts (30, 20) + insert
    assert.equal(steps[1].highlightRole, 'shifting')
    assert.deepEqual(steps.at(-1).items, [10, 99, 20, 30])
    assert.equal(steps.at(-1).activeIndex, 1)
    assert.equal(steps.at(-1).highlightRole, 'entering')
  })

  it('deletes at index by shifting remaining elements left and returns removed output', () => {
    const steps = arrayOperationSteps([10, 20, 30, 40], { type: 'delete', index: 1 })

    assert.equal(steps[0].highlightRole, 'leaving')
    assert.deepEqual(steps.at(-1).items, [10, 30, 40])
    assert.equal(steps.at(-1).output, 20)
  })

  it('updates directly at index in O(1) (2 steps regardless of array length)', () => {
    const small = arrayOperationSteps([5, 10], { type: 'update', index: 1, value: 42 })
    const large = arrayOperationSteps(
      Array.from({ length: 50 }, (_, i) => i),
      { type: 'update', index: 25, value: 999 }
    )

    assert.equal(small.length, 2)
    assert.equal(large.length, 2)
    assert.deepEqual(small.at(-1).items, [5, 42])
    assert.equal(large.at(-1).items[25], 999)
  })

  it('traverses all elements in order and tracks visited indices', () => {
    const steps = arrayOperationSteps([7, 14, 21], { type: 'traverse' })

    assert.equal(steps.length, 4)
    assert.deepEqual(steps[0].visitedIndices, [0])
    assert.deepEqual(steps[2].visitedIndices, [0, 1, 2])
    assert.equal(steps.at(-1).output, '7, 14, 21')
  })

  it('guards empty array and out-of-bounds indices cleanly', () => {
    assert.equal(arrayOperationSteps([], { type: 'delete', index: 0 })[0].highlightRole, 'error')
    assert.equal(arrayOperationSteps([], { type: 'update', index: 0, value: 1 })[0].highlightRole, 'error')
    assert.equal(arrayOperationSteps([], { type: 'traverse' })[0].highlightRole, 'error')
    assert.equal(
      arrayOperationSteps([1, 2], { type: 'insert', index: 5, value: 9 })[0].highlightRole,
      'error'
    )
    assert.equal(
      arrayOperationSteps([1, 2], { type: 'delete', index: -1 })[0].highlightRole,
      'error'
    )
  })

  it('chains operations in arraySequenceSteps', () => {
    const steps = arraySequenceSteps([10, 20, 30], [
      { type: 'insert', index: 1, value: 15 },
      { type: 'update', index: 2, value: 25 },
      { type: 'delete', index: 0 },
    ])

    assert.deepEqual(steps.at(-1).items, [15, 25, 30])
  })
})
