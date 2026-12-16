import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import {
  createDequeState,
  dequeLogicalOrder,
  dequeOperationSteps,
} from './deque.js'

describe('dequeOperationSteps', () => {
  it('wraps front counter-clockwise on pushFront without mutating initial state', () => {
    const initial = createDequeState(6, [10, 20])
    const steps = dequeOperationSteps(initial, { type: 'pushFront', value: 5 })
    const last = steps[steps.length - 1]

    assert.equal(last.state.front, 5)
    assert.equal(last.state.slots[5], 5)
    assert.deepEqual(dequeLogicalOrder(last.state), [5, 10, 20])
    assert.equal(initial.front, 0)
    assert.equal(initial.slots[5], null)
  })

  it('supports pushBack, popFront, and popBack across wrap-around boundaries in O(1)', () => {
    let state = createDequeState(4, [10, 20, 30])
    state = dequeOperationSteps(state, { type: 'pushBack', value: 40 }).at(-1).state
    assert.deepEqual(dequeLogicalOrder(state), [10, 20, 30, 40])

    const overflow = dequeOperationSteps(state, { type: 'pushFront', value: 99 })
    assert.equal(overflow[0].highlightRole, 'error')

    const popF = dequeOperationSteps(state, { type: 'popFront' }).at(-1)
    assert.equal(popF.output, 10)
    state = popF.state

    const popB = dequeOperationSteps(state, { type: 'popBack' }).at(-1)
    assert.equal(popB.output, 40)
    assert.deepEqual(dequeLogicalOrder(popB.state), [20, 30])
  })

  it('guards underflow on empty deque operations', () => {
    const empty = createDequeState(4, [])
    assert.equal(dequeOperationSteps(empty, { type: 'popFront' })[0].highlightRole, 'error')
    assert.equal(dequeOperationSteps(empty, { type: 'popBack' })[0].highlightRole, 'error')
    assert.equal(dequeOperationSteps(empty, { type: 'peekFront' })[0].highlightRole, 'error')
    assert.equal(dequeOperationSteps(empty, { type: 'peekBack' })[0].highlightRole, 'error')
  })
})
