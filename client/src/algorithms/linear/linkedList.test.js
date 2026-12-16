import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { linkedListOperationSteps, linkedListSequenceSteps } from './linkedList.js'

describe('linkedListOperationSteps', () => {
  it('inserts at head in O(1) without mutating input', () => {
    const initial = [20, 30]
    const steps = linkedListOperationSteps(initial, { type: 'insertHead', value: 10 })

    assert.deepEqual(initial, [20, 30])
    assert.equal(steps.length, 2)
    assert.deepEqual(
      steps.at(-1).nodes.map((node) => node.value),
      [10, 20, 30]
    )
    assert.equal(steps.at(-1).highlightRole, 'inserting')
  })

  it('traverses to tail before inserting at tail', () => {
    const steps = linkedListOperationSteps([10, 20], { type: 'insertTail', value: 30 })

    assert.equal(steps[0].highlightRole, 'traversing')
    assert.equal(steps[0].currentIndex, 0)
    assert.equal(steps[1].currentIndex, 1)
    assert.deepEqual(
      steps.at(-1).nodes.map((node) => node.value),
      [10, 20, 30]
    )
  })

  it('deletes head, middle, and handles missing values', () => {
    const delHead = linkedListOperationSteps([10, 20, 30], { type: 'deleteValue', value: 10 })
    assert.deepEqual(
      delHead.at(-1).nodes.map((node) => node.value),
      [20, 30]
    )

    const delMid = linkedListOperationSteps([10, 20, 30], { type: 'deleteValue', value: 20 })
    assert.deepEqual(
      delMid.at(-1).nodes.map((node) => node.value),
      [10, 30]
    )

    const missing = linkedListOperationSteps([10, 20], { type: 'deleteValue', value: 99 })
    assert.equal(missing.at(-1).highlightRole, 'error')
  })

  it('searches sequentially and reports found or not found', () => {
    const found = linkedListOperationSteps([5, 15, 25], { type: 'search', value: 15 })
    assert.equal(found.at(-1).highlightRole, 'found')
    assert.equal(found.at(-1).targetIndex, 1)

    const missing = linkedListOperationSteps([5, 15, 25], { type: 'search', value: 99 })
    assert.equal(missing.at(-1).highlightRole, 'error')
  })

  it('chains operations in linkedListSequenceSteps', () => {
    const steps = linkedListSequenceSteps([20], [
      { type: 'insertHead', value: 10 },
      { type: 'insertTail', value: 30 },
      { type: 'deleteValue', value: 20 },
    ])

    assert.deepEqual(
      steps.at(-1).nodes.map((node) => node.value),
      [10, 30]
    )
  })
})
