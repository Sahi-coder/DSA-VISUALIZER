import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import { KNAPSACK_PRESETS, knapsackSteps } from './knapsack.js'

describe('knapsackSteps', () => {
  it('computes optimal value and reconstructs selected items on classic preset', () => {
    const { items, capacity } = KNAPSACK_PRESETS.classic
    const steps = knapsackSteps(items, capacity)
    const last = steps[steps.length - 1]

    assert.equal(last.done, true)
    assert.equal(last.maxValue, 9)
    assert.deepEqual(last.selectedIndices, [1, 2]) // B (3,4) + C (4,5) = 9
    assert.equal(steps[0].dp[1][1], null)
    assert.notEqual(steps[0].dp, last.dp)
  })

  it('handles zero capacity cleanly without selecting any items', () => {
    const steps = knapsackSteps(KNAPSACK_PRESETS.gems.items, 0)
    const last = steps[steps.length - 1]

    assert.equal(last.maxValue, 0)
    assert.deepEqual(last.selectedIndices, [])
  })

  it('guards invalid capacity or negative/zero item weights', () => {
    const badCap = knapsackSteps(KNAPSACK_PRESETS.classic.items, -1)
    assert.equal(badCap[0].highlightRole, 'error')

    const badItem = knapsackSteps([{ name: 'Bad', weight: 0, value: 5 }], 5)
    assert.equal(badItem[0].highlightRole, 'error')

    const emptyItems = knapsackSteps([], 5)
    assert.equal(emptyItems[0].highlightRole, 'error')
  })
})
