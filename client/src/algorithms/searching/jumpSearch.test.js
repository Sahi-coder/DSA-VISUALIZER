import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import { jumpSearchSteps } from './jumpSearch.js'

describe('jumpSearchSteps', () => {
  it('handles empty arrays and unsorted guards cleanly', () => {
    assert.equal(jumpSearchSteps([], 5).at(-1).foundIndex, null)
    const unsorted = jumpSearchSteps([9, 3, 7], 3)
    assert.equal(unsorted.at(-1).foundIndex, null)
    assert.match(unsorted.at(-1).description, /sorted/i)
  })

  it('finds start, middle, and end targets and reports missing values accurately', () => {
    const arr = [2, 5, 8, 12, 16, 23, 38, 56, 72, 91]
    assert.equal(jumpSearchSteps(arr, 2).at(-1).foundIndex, 0)
    assert.equal(jumpSearchSteps(arr, 23).at(-1).foundIndex, 5)
    assert.equal(jumpSearchSteps(arr, 91).at(-1).foundIndex, 9)
    assert.equal(jumpSearchSteps(arr, 40).at(-1).foundIndex, null)
    assert.equal(jumpSearchSteps(arr, 150).at(-1).foundIndex, null)
  })
})
