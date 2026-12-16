import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { mergeSortSteps } from './mergeSort.js'

describe('mergeSortSteps', () => {
  it('handles an empty array', () => {
    const steps = mergeSortSteps([])
    assert.equal(steps.length, 1)
    assert.deepEqual(steps[0].array, [])
    assert.deepEqual(steps[0].sorted, [])
  })

  it('handles a single-element array', () => {
    const steps = mergeSortSteps([15])
    assert.equal(steps.length, 1)
    assert.deepEqual(steps[0].array, [15])
    assert.deepEqual(steps[0].sorted, [0])
  })

  it('sorts odd-length, negative, and duplicate values accurately', () => {
    const input = [9, -2, 5, 1, 5, 0, 3]
    const steps = mergeSortSteps(input)
    const last = steps[steps.length - 1]

    assert.deepEqual(last.array, [-2, 0, 1, 3, 5, 5, 9])
    assert.deepEqual(last.sorted, [0, 1, 2, 3, 4, 5, 6])
    assert.ok(steps.some((step) => Array.isArray(step.range)))
  })

  it('does not mutate input or share step arrays', () => {
    const input = [12, 4, 8, 2]
    const original = [...input]
    const steps = mergeSortSteps(input)

    assert.deepEqual(input, original)
    steps[0].array[0] = 999
    assert.notEqual(steps[1].array[0], 999)
  })
})
