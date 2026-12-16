import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { bubbleSortSteps } from './bubbleSort.js'

describe('bubbleSortSteps', () => {
  it('handles an empty array', () => {
    const steps = bubbleSortSteps([])
    assert.equal(steps.length, 1)
    assert.deepEqual(steps[0].array, [])
    assert.deepEqual(steps[0].sorted, [])
  })

  it('handles a single-element array', () => {
    const steps = bubbleSortSteps([42])
    assert.equal(steps.length, 1)
    assert.deepEqual(steps[0].array, [42])
    assert.deepEqual(steps[0].sorted, [0])
  })

  it('stops early when the array is already sorted', () => {
    const input = [1, 2, 3, 4]
    const steps = bubbleSortSteps(input)
    const last = steps[steps.length - 1]

    assert.deepEqual(last.array, [1, 2, 3, 4])
    assert.deepEqual(last.sorted, [0, 1, 2, 3])
    assert.equal(last.stats.comparisons, 3)
    assert.equal(last.stats.swaps, 0)
  })

  it('sorts a reverse-sorted array and tracks stats', () => {
    const input = [4, 3, 2, 1]
    const steps = bubbleSortSteps(input)
    const last = steps[steps.length - 1]

    assert.deepEqual(last.array, [1, 2, 3, 4])
    assert.deepEqual(last.sorted, [0, 1, 2, 3])
    assert.equal(last.stats.swaps, 6)
    assert.equal(last.stats.comparisons, 6)
  })

  it('does not mutate the input array or share step array references', () => {
    const input = [5, 1, 4, 2]
    const originalCopy = [...input]
    const steps = bubbleSortSteps(input)

    assert.deepEqual(input, originalCopy)
    const last = steps[steps.length - 1]
    assert.deepEqual(last.array, [1, 2, 4, 5])

    // Mutating one step snapshot must not affect another step snapshot
    steps[0].array[0] = 999
    assert.notEqual(steps[1].array[0], 999)
  })
})
