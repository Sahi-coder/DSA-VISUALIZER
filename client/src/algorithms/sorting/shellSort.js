import { allIndices, createSortStep } from './stepHelpers.js'

const SHELL_LINES = {
  gapLoop: { cpp: 3, java: 3, python: 3 },
  compare: { cpp: 6, java: 6, python: 6 },
  shift: { cpp: 7, java: 7, python: 7 },
  place: { cpp: 10, java: 10, python: 9 },
  done: { cpp: 12, java: 12, python: 11 },
}

/**
 * Generates step-by-step snapshots for Shell Sort (halving gap sequence).
 */
export function shellSortSteps(inputArray = []) {
  const arr = [...inputArray]
  const n = arr.length
  const steps = []
  let comparisons = 0
  let swaps = 0

  if (n === 0) {
    return [
      createSortStep({
        array: arr,
        codeLine: SHELL_LINES.done,
        description: 'Array is empty — nothing to sort.',
      }),
    ]
  }
  if (n === 1) {
    return [
      createSortStep({
        array: arr,
        sorted: [0],
        codeLine: SHELL_LINES.done,
        description: `Single element (${arr[0]}) is already sorted.`,
      }),
    ]
  }

  for (let gap = Math.floor(n / 2); gap > 0; gap = Math.floor(gap / 2)) {
    steps.push(
      createSortStep({
        array: arr,
        comparisons,
        swaps,
        codeLine: SHELL_LINES.gapLoop,
        description: `Starting Shell Sort pass with gap = ${gap}.`,
      })
    )

    for (let i = gap; i < n; i += 1) {
      const temp = arr[i]
      let j = i

      while (j >= gap) {
        comparisons += 1
        steps.push(
          createSortStep({
            array: arr,
            comparing: [j - gap, j],
            comparisons,
            swaps,
            codeLine: SHELL_LINES.compare,
            description: `Gap ${gap}: comparing arr[${j - gap}] (${arr[j - gap]}) with temp (${temp}).`,
          })
        )

        if (arr[j - gap] > temp) {
          arr[j] = arr[j - gap]
          swaps += 1
          steps.push(
            createSortStep({
              array: arr,
              swapping: [j - gap, j],
              comparisons,
              swaps,
              codeLine: SHELL_LINES.shift,
              description: `Shifted ${arr[j]} forward by gap ${gap} into index ${j}.`,
            })
          )
          j -= gap
        } else {
          break
        }
      }

      if (j !== i) {
        arr[j] = temp
        steps.push(
          createSortStep({
            array: arr,
            swapping: [j],
            comparisons,
            swaps,
            codeLine: SHELL_LINES.place,
            description: `Placed temp (${temp}) at index ${j}.`,
          })
        )
      }
    }
  }

  steps.push(
    createSortStep({
      array: arr,
      sorted: allIndices(n),
      comparisons,
      swaps,
      codeLine: SHELL_LINES.done,
      description: 'Shell Sort complete — array is sorted.',
    })
  )
  return steps
}
