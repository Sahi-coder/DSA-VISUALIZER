import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import {
  circularQueueOperationSteps,
  circularQueueSequenceSteps,
  createCircularQueueState,
} from './circularQueue.js'

describe('circularQueueOperationSteps', () => {
  it('enqueues and wraps rear pointer modulo capacity in O(1)', () => {
    const start = createCircularQueueState(4, [10, 20, 30, 40])
    assert.equal(start.count, 4)

    // Overflow guard when full
    const overflow = circularQueueOperationSteps(start, { type: 'enqueue', value: 50 })
    assert.equal(overflow[0].highlightRole, 'error')

    // Dequeue two -> slots 0 and 1 freed, front moves to 2
    const seq = circularQueueSequenceSteps(start, [
      { type: 'dequeue' },
      { type: 'dequeue' },
      { type: 'enqueue', value: 50 },
      { type: 'enqueue', value: 60 },
    ])

    const finalState = seq.at(-1).state
    assert.deepEqual(finalState.slots, [50, 60, 30, 40])
    assert.equal(finalState.front, 2)
    assert.equal(finalState.rear, 1)
    assert.equal(finalState.count, 4)
  })

  it('dequeues FIFO cleanly across wrap-around boundary and guards underflow', () => {
    const empty = createCircularQueueState(4)
    assert.equal(circularQueueOperationSteps(empty, { type: 'dequeue' })[0].highlightRole, 'error')
    assert.equal(circularQueueOperationSteps(empty, { type: 'front' })[0].highlightRole, 'error')

    const wrappedState = {
      slots: [50, null, null, 40],
      front: 3,
      rear: 0,
      count: 2,
      capacity: 4,
    }
    const deq1 = circularQueueOperationSteps(wrappedState, { type: 'dequeue' })
    assert.equal(deq1.at(-1).output, 40)
    assert.equal(deq1.at(-1).state.front, 0)
    assert.equal(deq1.at(-1).state.count, 1)

    const deq2 = circularQueueOperationSteps(deq1.at(-1).state, { type: 'dequeue' })
    assert.equal(deq2.at(-1).output, 50)
    assert.equal(deq2.at(-1).state.count, 0)
    assert.equal(deq2.at(-1).state.rear, -1)
  })

  it('does not mutate initial state or slots array', () => {
    const start = createCircularQueueState(4, [1, 2])
    const steps = circularQueueOperationSteps(start, { type: 'enqueue', value: 3 })
    assert.deepEqual(start.slots, [1, 2, null, null])
    assert.equal(start.count, 2)
    assert.deepEqual(steps.at(-1).state.slots, [1, 2, 3, null])
  })
})
