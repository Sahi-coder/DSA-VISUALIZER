import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import { doublyLinkedListOperationSteps } from './doublyLinkedList.js'

describe('doublyLinkedListOperationSteps', () => {
  it('inserts at head and tail in O(1) without mutating input array', () => {
    const initial = [10, 20]
    const headSteps = doublyLinkedListOperationSteps(initial, { type: 'insertHead', value: 5 })
    assert.deepEqual(
      headSteps.at(-1).nodes.map((n) => n.value),
      [5, 10, 20]
    )
    assert.deepEqual(initial, [10, 20])

    const tailSteps = doublyLinkedListOperationSteps(headSteps.at(-1).nodes, {
      type: 'insertTail',
      value: 30,
    })
    assert.equal(tailSteps.length, 2)
    assert.deepEqual(
      tailSteps.at(-1).nodes.map((n) => n.value),
      [5, 10, 20, 30]
    )
  })

  it('traverses reverse via prev pointers and deletes middle/tail nodes cleanly', () => {
    const rev = doublyLinkedListOperationSteps([10, 20, 30], { type: 'traverseReverse' })
    assert.equal(rev.at(-1).output, '30, 20, 10')

    const delMid = doublyLinkedListOperationSteps([10, 20, 30], { type: 'deleteValue', value: 20 })
    assert.deepEqual(
      delMid.at(-1).nodes.map((n) => n.value),
      [10, 30]
    )

    const missing = doublyLinkedListOperationSteps([10, 30], { type: 'deleteValue', value: 99 })
    assert.equal(missing.at(-1).highlightRole, 'error')
  })
})
