import { fallbackInsertionSteps } from './nonComparisonHelpers.js'
import { allIndices, createSortStep } from './stepHelpers.js'

const COUNTING_LINES = {
  init: { cpp: 5, java: 5, python: 4 },
  countPass: { cpp: 6, java: 6, python: 5 },
  prefixSum: { cpp: 7, java: 7, python: 6 },
  place: { cpp: 9, java: 9, python: [8, 9] },
  done: { cpp: 11, java: 11, python: 10 },
}

/**
 * Generates step-by-step snapshots for min-shifted stable Counting Sort.
 */
export function countingSortSteps(inputArray = []) {
  const arr = [...inputArray]
  const n = arr.length

  if (n === 0) {
    return [
      createSortStep({
        array: arr,
        codeLine: COUNTING_LINES.done,
        description: 'Array is empty — nothing to sort.',
      }),
    ]
  }
  if (n === 1) {
    return [
      createSortStep({
        array: arr,
        sorted: [0],
        codeLine: COUNTING_LINES.done,
        description: `Single element (${arr[0]}) is already sorted.`,
      }),
    ]
  }

  const mn = Math.min(...arr)
  const mx = Math.max(...arr)
  const span = mx - mn + 1
  if (!arr.every(Number.isInteger) || span > 5000) {
    return fallbackInsertionSteps(
      arr,
      COUNTING_LINES.done,
      'Non-integer or wide-range values detected; falling back to stable comparison sort.'
    )
  }

  const count = new Array(span).fill(0)
  const out = [...arr]
  let swaps = 0

  const steps = [
    createSortStep({
      array: arr,
      codeLine: COUNTING_LINES.init,
      description: `Allocated count[0..${span - 1}] using min offset ${mn} (max=${mx}).`,
    }),
  ]

  for (let i = 0; i < n; i += 1) {
    count[arr[i] - mn] += 1
    steps.push(
      createSortStep({
        array: arr,
        comparing: [i],
        codeLine: COUNTING_LINES.countPass,
        description: `Counted ${arr[i]} (offset idx ${arr[i] - mn}, freq=${count[arr[i] - mn]}).`,
      })
    )
  }

  for (let i = 1; i < count.length; i += 1) {
    count[i] += count[i - 1]
  }
  steps.push(
    createSortStep({
      array: arr,
      codeLine: COUNTING_LINES.prefixSum,
      description: 'Built cumulative prefix sums to compute stable output positions.',
    })
  )

  const placedIndices = []
  for (let i = n - 1; i >= 0; i -= 1) {
    const val = arr[i]
    const pos = --count[val - mn]
    out[pos] = val
    swaps += 1
    placedIndices.push(pos)
    steps.push(
      createSortStep({
        array: out,
        swapping: [pos],
        sorted: placedIndices,
        swaps,
        codeLine: COUNTING_LINES.place,
        description: `Placed ${val} stably at output index ${pos}.`,
      })
    )
  }

  steps.push(
    createSortStep({
      array: out,
      sorted: allIndices(n),
      swaps,
      codeLine: COUNTING_LINES.done,
      description: 'Counting Sort complete — array is sorted.',
    })
  )
  return steps
}
