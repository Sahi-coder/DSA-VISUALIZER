import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { insertionSortSteps } from './insertionSort.js'

describe('insertionSortSteps', () => {
  it('handles an empty array', () => {
    const steps = insertionSortSteps([])
    assert.equal(steps.length, 1)
    assert.deepEqual(steps[0].array, [])
    assert.deepEqual(steps[0].sorted, [])
  })

  it('handles a single-element array', () => {
    const steps = insertionSortSteps([7])
    assert.equal(steps.length, 1)
    assert.deepEqual(steps[0].array, [7])
    assert.deepEqual(steps[0].sorted, [0])
  })

  it('makes minimal comparisons on an already sorted array', () => {
    const steps = insertionSortSteps([1, 2, 3, 4])
    const last = steps[steps.length - 1]

    assert.deepEqual(last.array, [1, 2, 3, 4])
    assert.deepEqual(last.sorted, [0, 1, 2, 3])
    assert.equal(last.stats.comparisons, 3)
    assert.equal(last.stats.swaps, 0)
  })

  it('sorts a reverse-sorted array and preserves input immutability', () => {
    const input = [4, 3, 2, 1]
    const original = [...input]
    const steps = insertionSortSteps(input)
    const last = steps[steps.length - 1]

    assert.deepEqual(input, original)
    assert.deepEqual(last.array, [1, 2, 3, 4])
    assert.deepEqual(last.sorted, [0, 1, 2, 3])
    assert.equal(last.stats.swaps, 6)
    assert.equal(last.stats.comparisons, 6)
  })
})
