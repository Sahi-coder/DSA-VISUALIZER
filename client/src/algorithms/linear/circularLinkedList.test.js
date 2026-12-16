import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import { circularLinkedListOperationSteps } from './circularLinkedList.js'

describe('circularLinkedListOperationSteps', () => {
  it('supports empty self-loop insertHead and tail-wrapping insertTail without mutating input', () => {
    const s1 = circularLinkedListOperationSteps([], { type: 'insertHead', value: 10 })
    assert.equal(s1.at(-1).wrappedToHead, true)
    assert.deepEqual(
      s1.at(-1).nodes.map((n) => n.value),
      [10]
    )

    const initial = [10, 20]
    const s2 = circularLinkedListOperationSteps(initial, { type: 'insertTail', value: 30 })
    assert.deepEqual(
      s2.at(-1).nodes.map((n) => n.value),
      [10, 20, 30]
    )
    assert.deepEqual(initial, [10, 20])
  })

  it('walks 1 cycle stopping cleanly and deletes head/tail preserving ring', () => {
    const cycle = circularLinkedListOperationSteps([10, 20, 30], { type: 'traverseCycle' })
    assert.equal(cycle.at(-1).wrappedToHead, true)
    assert.equal(cycle.at(-1).currentIndex, 0)

    const delTail = circularLinkedListOperationSteps([10, 20, 30], {
      type: 'deleteValue',
      value: 30,
    })
    assert.deepEqual(
      delTail.at(-1).nodes.map((n) => n.value),
      [10, 20]
    )

    const notFound = circularLinkedListOperationSteps([10, 20], { type: 'search', value: 77 })
    assert.equal(notFound.at(-1).output, -1)
    assert.equal(notFound.at(-1).wrappedToHead, true)
  })
})
