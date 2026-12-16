import { fallbackInsertionSteps } from './nonComparisonHelpers.js'
import { allIndices, createSortStep } from './stepHelpers.js'

const RADIX_LINES = {
  pass: { cpp: 6, java: 6, python: 5 },
  count: { cpp: 8, java: 8, python: 7 },
  place: { cpp: [11, 12], java: [11, 12], python: [10, 11] },
  copyBack: { cpp: 14, java: 14, python: 12 },
  done: { cpp: 16, java: 16, python: 13 },
}

/**
 * Generates step-by-step snapshots for min-shifted LSD Base-10 Radix Sort.
 */
export function radixSortSteps(inputArray = []) {
  let arr = [...inputArray]
  const n = arr.length

  if (n === 0) {
    return [
      createSortStep({
        array: arr,
        codeLine: RADIX_LINES.done,
        description: 'Array is empty — nothing to sort.',
      }),
    ]
  }
  if (n === 1) {
    return [
      createSortStep({
        array: arr,
        sorted: [0],
        codeLine: RADIX_LINES.done,
        description: `Single element (${arr[0]}) is already sorted.`,
      }),
    ]
  }

  if (!arr.every(Number.isInteger)) {
    return fallbackInsertionSteps(
      arr,
      RADIX_LINES.done,
      'Fractional values detected; Radix Sort requires integers, falling back cleanly.'
    )
  }

  const mn = Math.min(...arr)
  const maxShifted = Math.max(...arr) - mn
  if (maxShifted === 0) {
    return [
      createSortStep({
        array: arr,
        sorted: allIndices(n),
        codeLine: RADIX_LINES.done,
        description: 'All elements are equal — array is already sorted.',
      }),
    ]
  }

  const steps = []
  let swaps = 0

  for (let exp = 1; Math.floor(maxShifted / exp) > 0; exp *= 10) {
    const cnt = new Array(10).fill(0)
    steps.push(
      createSortStep({
        array: arr,
        swaps,
        codeLine: RADIX_LINES.pass,
        description: `Radix pass (exp = ${exp}): grouping by base-10 digit (shifted by min=${mn}).`,
      })
    )

    for (let i = 0; i < n; i += 1) {
      const digit = Math.floor((arr[i] - mn) / exp) % 10
      cnt[digit] += 1
    }
    steps.push(
      createSortStep({
        array: arr,
        comparing: allIndices(n),
        swaps,
        codeLine: RADIX_LINES.count,
        description: `Counted digit frequencies for place ${exp}: [${cnt.join(', ')}].`,
      })
    )

    for (let d = 1; d < 10; d += 1) {
      cnt[d] += cnt[d - 1]
    }

    const out = new Array(n)
    for (let i = n - 1; i >= 0; i -= 1) {
      const digit = Math.floor((arr[i] - mn) / exp) % 10
      out[--cnt[digit]] = arr[i]
      swaps += 1
    }

    arr = out
    steps.push(
      createSortStep({
        array: arr,
        swapping: allIndices(n),
        swaps,
        codeLine: RADIX_LINES.copyBack,
        description: `Reordered array stably by digit place ${exp}.`,
      })
    )
  }

  steps.push(
    createSortStep({
      array: arr,
      sorted: allIndices(n),
      swaps,
      codeLine: RADIX_LINES.done,
      description: 'Radix Sort complete — array is sorted.',
    })
  )
  return steps
}
