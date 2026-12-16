import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { selectionSortSteps } from './selectionSort.js'

describe('selectionSortSteps', () => {
  it('handles an empty array', () => {
    const steps = selectionSortSteps([])
    assert.equal(steps.length, 1)
    assert.deepEqual(steps[0].array, [])
    assert.deepEqual(steps[0].sorted, [])
  })

  it('handles a single-element array', () => {
    const steps = selectionSortSteps([9])
    assert.equal(steps.length, 1)
    assert.deepEqual(steps[0].array, [9])
    assert.deepEqual(steps[0].sorted, [0])
  })

  it('sorts an unsorted array with duplicates and tracks stats', () => {
    const input = [4, 2, 4, 1, 3]
    const steps = selectionSortSteps(input)
    const last = steps[steps.length - 1]

    assert.deepEqual(last.array, [1, 2, 3, 4, 4])
    assert.deepEqual(last.sorted, [0, 1, 2, 3, 4])
    assert.equal(last.stats.comparisons, 10)
  })

  it('does not mutate the input array or share step array references', () => {
    const input = [8, 3, 5, 2]
    const original = [...input]
    const steps = selectionSortSteps(input)

    assert.deepEqual(input, original)
    steps[0].array[0] = 999
    assert.notEqual(steps[1].array[0], 999)
  })
})
