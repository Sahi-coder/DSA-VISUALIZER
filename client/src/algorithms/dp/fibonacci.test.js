import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import { MAX_FIB_N, fibonacciSteps } from './fibonacci.js'

describe('fibonacciSteps', () => {
  it('computes F(0) and F(1) base cases cleanly', () => {
    const steps0 = fibonacciSteps(0)
    const last0 = steps0[steps0.length - 1]
    assert.equal(last0.result, 0)
    assert.deepEqual(last0.dp, [0])

    const steps1 = fibonacciSteps(1)
    const last1 = steps1[steps1.length - 1]
    assert.equal(last1.result, 1)
    assert.deepEqual(last1.dp, [0, 1])
  })

  it('fills 1D DP table up to F(7) without sharing step array references', () => {
    const steps = fibonacciSteps(7)
    const first = steps[0]
    const last = steps[steps.length - 1]

    assert.equal(last.result, 13)
    assert.deepEqual(last.dp, [0, 1, 1, 2, 3, 5, 8, 13])
    assert.notEqual(first.dp, last.dp)
    assert.equal(first.dp[0], null)
  })

  it('guards negative, non-integer, and oversized n values', () => {
    for (const bad of [-2, 3.5, MAX_FIB_N + 1, 'abc']) {
      const steps = fibonacciSteps(bad)
      assert.equal(steps.length, 1)
      assert.equal(steps[0].highlightRole, 'error')
      assert.equal(steps[0].done, true)
    }
  })
})
