import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import { MAX_HANOI_DISKS, towerOfHanoiSteps } from './towerOfHanoi.js'

describe('towerOfHanoiSteps', () => {
  it('completes n=3 in exactly 7 moves and never places larger disk atop smaller disk', () => {
    const steps = towerOfHanoiSteps(3)
    const last = steps[steps.length - 1]
    assert.equal(last.done, true)
    assert.equal(last.moveCount, 7)
    assert.deepEqual(last.pegs, { A: [], B: [], C: [3, 2, 1] })

    for (const step of steps) {
      for (const peg of ['A', 'B', 'C']) {
        const stack = step.pegs[peg]
        for (let i = 1; i < stack.length; i += 1) {
          assert.ok(stack[i] < stack[i - 1], 'Larger disk placed on smaller disk!')
        }
      }
    }
  })

  it('handles single-disk base case and guards invalid disk counts', () => {
    const one = towerOfHanoiSteps(1)
    assert.equal(one.at(-1).moveCount, 1)
    assert.deepEqual(one.at(-1).pegs.C, [1])

    for (const bad of [0, -1, 2.5, MAX_HANOI_DISKS + 1]) {
      assert.equal(towerOfHanoiSteps(bad)[0].highlightRole, 'error')
    }
  })
})
