import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import {
  buildPriorityQueue,
  priorityQueueOperationSteps,
} from './priorityQueue.js'

describe('priorityQueueOperationSteps', () => {
  it('orders items by numeric priority and dequeues lowest priority first in Min mode', () => {
    const sample = [
      { label: 'Logs', priority: 4 },
      { label: 'Alert', priority: 1 },
      { label: 'Sync', priority: 3 },
      { label: 'Auth', priority: 2 },
    ]
    let heap = buildPriorityQueue(sample, 'min')
    assert.equal(heap[0].label, 'Alert')

    const d1 = priorityQueueOperationSteps(heap, { type: 'dequeue' }, 'min').at(-1)
    assert.equal(d1.output.label, 'Alert')
    heap = d1.items

    const d2 = priorityQueueOperationSteps(heap, { type: 'dequeue' }, 'min').at(-1)
    assert.equal(d2.output.label, 'Auth')
  })

  it('supports Max-Priority enqueue and peek without mutating input array', () => {
    const initial = buildPriorityQueue(
      [
        { label: 'Low', priority: 2 },
        { label: 'Med', priority: 5 },
      ],
      'max'
    )
    const steps = priorityQueueOperationSteps(
      initial,
      { type: 'enqueue', label: 'Urgent', priority: 10 },
      'max'
    )
    const last = steps.at(-1)
    assert.equal(last.items[0].label, 'Urgent')
    assert.equal(initial.length, 2)

    const peek = priorityQueueOperationSteps(last.items, { type: 'peek' }, 'max').at(-1)
    assert.equal(peek.output.priority, 10)
  })

  it('guards empty dequeue and peek underflow', () => {
    assert.equal(priorityQueueOperationSteps([], { type: 'dequeue' }, 'min')[0].highlightRole, 'error')
    assert.equal(priorityQueueOperationSteps([], { type: 'peek' }, 'min')[0].highlightRole, 'error')
  })
})
