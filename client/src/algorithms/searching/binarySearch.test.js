import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { binarySearchSteps } from './binarySearch.js'

describe('binarySearchSteps', () => {
  it('handles an empty array', () => {
    const steps = binarySearchSteps([], 5)
    assert.equal(steps.length, 1)
    assert.equal(steps[0].done, true)
    assert.equal(steps[0].foundIndex, null)
  })

  it('guards against unsorted input arrays', () => {
    const steps = binarySearchSteps([10, 3, 20], 3)
    assert.equal(steps.length, 1)
    assert.equal(steps[0].done, true)
    assert.equal(steps[0].foundIndex, null)
  })

  it('finds targets at start, middle, and end in O(log n) steps', () => {
    const sorted = [2, 5, 8, 12, 16, 23, 38, 56, 72]

    const foundFirst = binarySearchSteps(sorted, 2).at(-1)
    assert.equal(foundFirst.foundIndex, 0)
    assert.ok(foundFirst.comparisons <= 4)

    const foundMid = binarySearchSteps(sorted, 16).at(-1)
    assert.equal(foundMid.foundIndex, 4)
    assert.equal(foundMid.comparisons, 1)

    const foundLast = binarySearchSteps(sorted, 72).at(-1)
    assert.equal(foundLast.foundIndex, 8)
    assert.ok(foundLast.comparisons <= 4)
  })

  it('reports not found when target is absent', () => {
    const steps = binarySearchSteps([3, 9, 14, 21, 35], 15)
    const last = steps.at(-1)

    assert.equal(last.done, true)
    assert.equal(last.foundIndex, null)
    assert.ok(last.comparisons <= 3)
  })
})
