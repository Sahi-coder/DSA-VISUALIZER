import { allIndices, createSortStep } from './stepHelpers.js'

const QUICK_LINES = {
  start: { cpp: 12, java: 16, python: 11 },
  pickPivot: { cpp: 1, java: 1, python: 1 },
  compare: { cpp: 4, java: 4, python: 5 },
  swap: { cpp: 5, java: [5, 6, 7], python: [6, 7] },
  pivotMove: { cpp: 8, java: [10, 11, 12], python: 8 },
  pivotFixed: { cpp: 9, java: 13, python: 9 },
  done: { cpp: 18, java: 22, python: 17 },
}

/**
 * Generates step-by-step snapshots for Quick Sort (Lomuto partition) without mutating inputArray.
 */
export function quickSortSteps(inputArray = []) {
  const arr = [...inputArray]
  const n = arr.length
  const steps = []
  let comparisons = 0
  let swaps = 0

  if (n === 0) {
    steps.push(
      createSortStep({
        array: arr,
        codeLine: QUICK_LINES.done,
        description: 'Array is empty — nothing to sort.',
      })
    )
    return steps
  }

  if (n === 1) {
    steps.push(
      createSortStep({
        array: arr,
        sorted: [0],
        codeLine: QUICK_LINES.done,
        description: `Single element (${arr[0]}) is already sorted.`,
      })
    )
    return steps
  }

  steps.push(
    createSortStep({
      array: arr,
      codeLine: QUICK_LINES.start,
      description: `Starting Quick Sort on ${n} elements.`,
    })
  )

  const sortedSet = new Set()

  function partition(low, high) {
    const pivotValue = arr[high]
    let i = low - 1

    steps.push(
      createSortStep({
        array: arr,
        pivot: high,
        range: [low, high],
        sorted: [...sortedSet],
        comparisons,
        swaps,
        codeLine: QUICK_LINES.pickPivot,
        description: `Chosen pivot ${pivotValue} (index ${high}) for range [${low}..${high}].`,
      })
    )

    for (let j = low; j < high; j++) {
      comparisons += 1
      steps.push(
        createSortStep({
          array: arr,
          comparing: [j, high],
          pivot: high,
          range: [low, high],
          sorted: [...sortedSet],
          comparisons,
          swaps,
          codeLine: QUICK_LINES.compare,
          description: `Comparing ${arr[j]} at index ${j} with pivot ${pivotValue}.`,
        })
      )

      if (arr[j] <= pivotValue) {
        i += 1
        if (i !== j) {
          const temp = arr[i]
          arr[i] = arr[j]
          arr[j] = temp
          swaps += 1

          steps.push(
            createSortStep({
              array: arr,
              swapping: [i, j],
              pivot: high,
              range: [low, high],
              sorted: [...sortedSet],
              comparisons,
              swaps,
              codeLine: QUICK_LINES.swap,
              description: `Swapped ${arr[i]} and ${arr[j]} so values <= ${pivotValue} stay on the left.`,
            })
          )
        }
      }
    }

    const pivotTarget = i + 1
    if (pivotTarget !== high) {
      const temp = arr[pivotTarget]
      arr[pivotTarget] = arr[high]
      arr[high] = temp
      swaps += 1

      steps.push(
        createSortStep({
          array: arr,
          swapping: [pivotTarget, high],
          range: [low, high],
          sorted: [...sortedSet],
          comparisons,
          swaps,
          codeLine: QUICK_LINES.pivotMove,
          description: `Moved pivot ${pivotValue} to its final partition index ${pivotTarget}.`,
        })
      )
    }

    sortedSet.add(pivotTarget)
    steps.push(
      createSortStep({
        array: arr,
        pivot: pivotTarget,
        range: [low, high],
        sorted: [...sortedSet],
        comparisons,
        swaps,
        codeLine: QUICK_LINES.pivotFixed,
        description: `Pivot ${pivotValue} is now fixed at index ${pivotTarget}.`,
      })
    )

    return pivotTarget
  }

  function sortRange(low, high) {
    if (low === high) {
      sortedSet.add(low)
      return
    }
    if (low < high) {
      const pivotIndex = partition(low, high)
      sortRange(low, pivotIndex - 1)
      sortRange(pivotIndex + 1, high)
    }
  }

  sortRange(0, n - 1)

  steps.push(
    createSortStep({
      array: arr,
      sorted: allIndices(n),
      comparisons,
      swaps,
      codeLine: QUICK_LINES.done,
      description: 'Quick Sort complete!',
    })
  )

  return steps
}
