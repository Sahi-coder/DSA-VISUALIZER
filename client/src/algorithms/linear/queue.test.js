import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { queueOperationSteps, queueSequenceSteps } from './queue.js'

describe('queueOperationSteps', () => {
  it('enqueues at the rear without mutating input', () => {
    const initial = [10, 20]
    const steps = queueOperationSteps(initial, { type: 'enqueue', value: 30 })

    assert.deepEqual(initial, [10, 20])
    assert.equal(steps.length, 2)
    assert.deepEqual(steps.at(-1).items, [10, 20, 30])
    assert.equal(steps.at(-1).activeIndex, 2)
    assert.equal(steps.at(-1).highlightRole, 'entering')
  })

  it('dequeues from the front (FIFO) and returns its value', () => {
    const steps = queueOperationSteps([10, 20, 30], { type: 'dequeue' })

    assert.equal(steps.length, 2)
    assert.equal(steps[0].highlightRole, 'leaving')
    assert.equal(steps[0].activeIndex, 0)
    assert.deepEqual(steps[1].items, [20, 30])
    assert.equal(steps[1].output, 10)
  })

  it('guards against queue underflow on empty queue', () => {
    const dequeueEmpty = queueOperationSteps([], { type: 'dequeue' })
    assert.equal(dequeueEmpty[0].highlightRole, 'error')
    assert.deepEqual(dequeueEmpty[0].items, [])

    const frontEmpty = queueOperationSteps([], { type: 'front' })
    assert.equal(frontEmpty[0].highlightRole, 'error')
  })

  it('chains operations in queueSequenceSteps', () => {
    const steps = queueSequenceSteps([1, 2], [
      { type: 'enqueue', value: 3 },
      { type: 'front' },
      { type: 'dequeue' },
    ])

    const last = steps.at(-1)
    assert.deepEqual(last.items, [2, 3])
  })
})
