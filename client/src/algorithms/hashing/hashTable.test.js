import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import {
  createHashTableState,
  hashKey,
  hashTableOperationSteps,
  hashTableSequenceSteps,
  TOMBSTONE,
} from './hashTable.js'

describe('hashTableOperationSteps', () => {
  it('handles modulo hashing including negative keys cleanly', () => {
    assert.equal(hashKey(14, 7), 0)
    assert.equal(hashKey(-5, 7), 2)
  })

  it('chains collisions in Separate Chaining, prevents duplicates, searches, and deletes', () => {
    const start = createHashTableState(5, 'chaining', [7, 12, 22]) // all hash to slot 2
    assert.deepEqual(start.buckets[2], [7, 12, 22])

    // Duplicate guard
    const dup = hashTableOperationSteps(start, { type: 'insert', key: 12 })
    assert.equal(dup.at(-1).highlightRole, 'error')
    assert.deepEqual(dup.at(-1).state.buckets[2], [7, 12, 22])

    // Search & delete from chain
    const found = hashTableOperationSteps(start, { type: 'search', key: 22 })
    assert.equal(found.at(-1).highlightRole, 'entering')
    assert.equal(found.at(-1).output, 'Found at [2]')

    const del = hashTableOperationSteps(start, { type: 'delete', key: 12 })
    assert.deepEqual(del.at(-1).state.buckets[2], [7, 22])
  })

  it('probes linearly, leaves DEL tombstones so collided keys stay reachable, and guards full table', () => {
    const seq = hashTableSequenceSteps(createHashTableState(5, 'probing'), [
      { type: 'insert', key: 7 },  // slot 2
      { type: 'insert', key: 12 }, // collides -> slot 3
      { type: 'delete', key: 7 },  // slot 2 becomes TOMBSTONE
      { type: 'search', key: 12 }, // must skip DEL at 2 and still find 12 at 3!
    ])

    const finalStep = seq.at(-1)
    assert.equal(finalStep.state.slots[2], TOMBSTONE)
    assert.equal(finalStep.output, 'Found at [3]')

    // Fill all slots then test overflow
    const full = createHashTableState(3, 'probing', [1, 2, 3])
    const overflow = hashTableOperationSteps(full, { type: 'insert', key: 4 })
    assert.equal(overflow.at(-1).highlightRole, 'error')
  })
})
