import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import { interpolationSearchSteps } from './interpolationSearch.js'

describe('interpolationSearchSteps', () => {
  it('handles empty, unsorted, and all-equal slices without division by zero', () => {
    assert.equal(interpolationSearchSteps([], 10).at(-1).foundIndex, null)
    assert.match(interpolationSearchSteps([5, 1, 3], 1).at(-1).description, /sorted/i)
    assert.equal(interpolationSearchSteps([7, 7, 7, 7], 7).at(-1).foundIndex, 0)
    assert.equal(interpolationSearchSteps([7, 7, 7, 7], 9).at(-1).foundIndex, null)
  })

  it('finds values in uniform and non-uniform sorted arrays and detects missing targets', () => {
    const uniform = [10, 20, 30, 40, 50, 60, 70, 80, 90, 100]
    assert.equal(interpolationSearchSteps(uniform, 70).at(-1).foundIndex, 6)
    assert.equal(interpolationSearchSteps(uniform, 70).at(-1).comparisons, 1)
    assert.equal(interpolationSearchSteps(uniform, 5).at(-1).foundIndex, null)
    assert.equal(interpolationSearchSteps(uniform, 250).at(-1).foundIndex, null)
    assert.equal(interpolationSearchSteps([1, 2, 100, 1000], 100).at(-1).foundIndex, 2)
  })
})
