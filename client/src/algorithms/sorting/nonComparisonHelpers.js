import { allIndices, createSortStep } from './stepHelpers.js'

/**
 * Fallback step generator when non-integer or oversized-range inputs cannot be binned directly.
 */
export function fallbackInsertionSteps(inputArray, doneCodeLine, notice) {
  const arr = [...inputArray]
  const n = arr.length
  const steps = [
    createSortStep({
      array: arr,
      codeLine: doneCodeLine,
      description: notice,
    }),
  ]
  let comparisons = 0
  let swaps = 0

  for (let i = 1; i < n; i += 1) {
    const key = arr[i]
    let j = i - 1
    while (j >= 0 && arr[j] > key) {
      comparisons += 1
      arr[j + 1] = arr[j]
      swaps += 1
      steps.push(
        createSortStep({
          array: arr,
          comparing: [j, j + 1],
          swapping: [j + 1],
          comparisons,
          swaps,
          codeLine: doneCodeLine,
          description: `Shifting ${arr[j]} right past ${key}.`,
        })
      )
      j -= 1
    }
    arr[j + 1] = key
  }

  steps.push(
    createSortStep({
      array: arr,
      sorted: allIndices(n),
      comparisons,
      swaps,
      codeLine: doneCodeLine,
      description: 'Array is completely sorted.',
    })
  )
  return steps
}
