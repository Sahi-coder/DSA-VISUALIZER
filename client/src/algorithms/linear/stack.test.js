import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { stackOperationSteps, stackSequenceSteps } from './stack.js'

describe('stackOperationSteps', () => {
  it('pushes onto the top of the stack without mutating input', () => {
    const initial = [10, 20]
    const steps = stackOperationSteps(initial, { type: 'push', value: 30 })

    assert.deepEqual(initial, [10, 20])
    assert.equal(steps.length, 2)
    assert.deepEqual(steps.at(-1).items, [10, 20, 30])
    assert.equal(steps.at(-1).activeIndex, 2)
    assert.equal(steps.at(-1).highlightRole, 'entering')
  })

  it('pops the top element and returns its value as output', () => {
    const steps = stackOperationSteps([10, 20, 30], { type: 'pop' })

    assert.equal(steps.length, 2)
    assert.equal(steps[0].highlightRole, 'leaving')
    assert.deepEqual(steps[1].items, [10, 20])
    assert.equal(steps[1].output, 30)
  })

  it('guards against stack underflow when popping or peeking empty stack', () => {
    const popEmpty = stackOperationSteps([], { type: 'pop' })
    assert.equal(popEmpty[0].highlightRole, 'error')
    assert.deepEqual(popEmpty[0].items, [])

    const peekEmpty = stackOperationSteps([], { type: 'peek' })
    assert.equal(peekEmpty[0].highlightRole, 'error')
  })

  it('chains operations in stackSequenceSteps', () => {
    const steps = stackSequenceSteps([5], [
      { type: 'push', value: 12 },
      { type: 'peek' },
      { type: 'pop' },
      { type: 'push', value: 99 },
    ])

    const last = steps.at(-1)
    assert.deepEqual(last.items, [5, 99])
  })
})
