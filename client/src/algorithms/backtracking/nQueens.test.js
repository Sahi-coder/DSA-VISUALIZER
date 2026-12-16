import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import { MAX_QUEENS_N, nQueensSteps } from './nQueens.js'

describe('nQueensSteps', () => {
  it('finds a valid conflict-free placement for N=4 and N=5', () => {
    for (const n of [4, 5]) {
      const steps = nQueensSteps(n)
      const last = steps[steps.length - 1]
      assert.equal(last.solved, true)
      assert.equal(last.done, true)

      const qs = last.queens
      assert.equal(qs.length, n)
      for (let r1 = 0; r1 < n; r1 += 1) {
        assert.ok(qs[r1] >= 0 && qs[r1] < n)
        for (let r2 = r1 + 1; r2 < n; r2 += 1) {
          assert.notEqual(qs[r1], qs[r2])
          assert.notEqual(Math.abs(qs[r1] - qs[r2]), r2 - r1)
        }
      }
    }
  })

  it('reports no solution cleanly for N=2 and N=3 and guards out-of-range N', () => {
    for (const n of [2, 3]) {
      const last = nQueensSteps(n).at(-1)
      assert.equal(last.solved, false)
      assert.equal(last.done, true)
    }
    assert.equal(nQueensSteps(0)[0].highlightRole, 'error')
    assert.equal(nQueensSteps(MAX_QUEENS_N + 1)[0].highlightRole, 'error')
  })
})
