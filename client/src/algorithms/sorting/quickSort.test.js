import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { quickSortSteps } from './quickSort.js'

describe('quickSortSteps', () => {
  it('handles an empty array', () => {
    const steps = quickSortSteps([])
    assert.equal(steps.length, 1)
    assert.deepEqual(steps[0].array, [])
    assert.deepEqual(steps[0].sorted, [])
  })

  it('handles a single-element array', () => {
    const steps = quickSortSteps([21])
    assert.equal(steps.length, 1)
    assert.deepEqual(steps[0].array, [21])
    assert.deepEqual(steps[0].sorted, [0])
  })

  it('sorts arrays with duplicates, negatives, and reverse order', () => {
    const input = [10, 7, 8, 9, 1, 5, 7, -3]
    const steps = quickSortSteps(input)
    const last = steps[steps.length - 1]

    assert.deepEqual(last.array, [-3, 1, 5, 7, 7, 8, 9, 10])
    assert.deepEqual(last.sorted, [0, 1, 2, 3, 4, 5, 6, 7])
    assert.ok(steps.some((step) => step.pivot !== null))
    assert.ok(steps.some((step) => Array.isArray(step.range)))
  })

  it('does not mutate input or share step arrays', () => {
    const input = [6, 3, 9, 1]
    const original = [...input]
    const steps = quickSortSteps(input)

    assert.deepEqual(input, original)
    steps[0].array[0] = 999
    assert.notEqual(steps[1].array[0], 999)
  })
})
