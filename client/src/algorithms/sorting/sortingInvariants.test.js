import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { SORTING_ALGORITHMS } from './index.js'

const TEST_CASES = [
  { name: 'empty array', input: [] },
  { name: 'single element', input: [7] },
  { name: 'all equal values', input: [5, 5, 5, 5, 5] },
  { name: 'already sorted', input: [-4, 0, 2, 9, 15] },
  { name: 'reverse sorted with negatives', input: [12, 4, 0, -3, -9] },
  { name: 'random duplicates', input: [19, 3, 19, 1, 8, 3, 25, 0] },
]

describe('All sorting algorithms invariants', () => {
  for (const [id, { label, generateSteps }] of Object.entries(SORTING_ALGORITHMS)) {
    for (const testCase of TEST_CASES) {
      it(`${label} (${id}) correctly sorts ${testCase.name} without losing elements`, () => {
        const original = [...testCase.input]
        const expected = [...testCase.input].sort((a, b) => a - b)
        const steps = generateSteps(testCase.input)

        assert.deepEqual(testCase.input, original)
        assert.ok(steps.length >= 1)

        for (const step of steps) {
          assert.equal(step.array.length, original.length)
          assert.equal(typeof step.description, 'string')
          assert.ok(step.description.length > 0)
        }

        const last = steps.at(-1)
        assert.deepEqual(last.array, expected)
        assert.equal(last.sorted.length, expected.length)
      })
    }
  }
})
