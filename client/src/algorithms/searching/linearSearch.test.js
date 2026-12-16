import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { linearSearchSteps } from './linearSearch.js'

describe('linearSearchSteps', () => {
  it('handles an empty array', () => {
    const steps = linearSearchSteps([], 10)
    assert.equal(steps.length, 1)
    assert.equal(steps[0].done, true)
    assert.equal(steps[0].foundIndex, null)
  })

  it('finds a target and stops immediately', () => {
    const steps = linearSearchSteps([14, 7, 23, 9, 42], 23)
    const last = steps[steps.length - 1]

    assert.equal(last.done, true)
    assert.equal(last.foundIndex, 2)
    assert.equal(last.comparisons, 3)
  })

  it('reports not found when target is absent', () => {
    const steps = linearSearchSteps([5, 10, 15], 99)
    const last = steps[steps.length - 1]

    assert.equal(last.done, true)
    assert.equal(last.foundIndex, null)
    assert.equal(last.comparisons, 3)
  })

  it('does not mutate the input array', () => {
    const input = [4, 8, 1]
    const original = [...input]
    linearSearchSteps(input, 8)
    assert.deepEqual(input, original)
  })
})
