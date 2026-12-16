import { allIndices, createSortStep } from './stepHelpers.js'

const BUBBLE_LINES = {
  start: { cpp: 1, java: 1, python: 1 },
  compare: { cpp: 6, java: 6, python: 6 },
  swap: { cpp: 7, java: [7, 8, 9], python: 7 },
  passDone: { cpp: 3, java: 3, python: 3 },
  earlyExit: { cpp: 11, java: 13, python: [9, 10] },
  done: { cpp: 13, java: 15, python: 11 },
}

/**
 * Generates step-by-step snapshots for Bubble Sort without mutating inputArray.
 */
export function bubbleSortSteps(inputArray = []) {
  const arr = [...inputArray]
  const n = arr.length
  const steps = []
  let comparisons = 0
  let swaps = 0

  if (n === 0) {
    steps.push(
      createSortStep({
        array: arr,
        codeLine: BUBBLE_LINES.done,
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
        codeLine: BUBBLE_LINES.done,
        description: `Single element (${arr[0]}) is already sorted.`,
      })
    )
    return steps
  }

  steps.push(
    createSortStep({
      array: arr,
      codeLine: BUBBLE_LINES.start,
      description: `Starting Bubble Sort on ${n} elements.`,
    })
  )

  const sortedSet = []

  for (let i = 0; i < n - 1; i++) {
    let swappedInPass = false

    for (let j = 0; j < n - 1 - i; j++) {
      comparisons += 1
      steps.push(
        createSortStep({
          array: arr,
          comparing: [j, j + 1],
          sorted: sortedSet,
          comparisons,
          swaps,
          codeLine: BUBBLE_LINES.compare,
          description: `Comparing index ${j} (${arr[j]}) and index ${j + 1} (${arr[j + 1]}).`,
        })
      )

      if (arr[j] > arr[j + 1]) {
        const temp = arr[j]
        arr[j] = arr[j + 1]
        arr[j + 1] = temp
        swappedInPass = true
        swaps += 1

        steps.push(
          createSortStep({
            array: arr,
            swapping: [j, j + 1],
            sorted: sortedSet,
            comparisons,
            swaps,
            codeLine: BUBBLE_LINES.swap,
            description: `Swapped ${arr[j + 1]} and ${arr[j]} because ${arr[j + 1]} > ${arr[j]}.`,
          })
        )
      }
    }

    const newlySortedIndex = n - 1 - i
    sortedSet.unshift(newlySortedIndex)

    if (!swappedInPass) {
      const remainingSorted = allIndices(n)
      steps.push(
        createSortStep({
          array: arr,
          sorted: remainingSorted,
          comparisons,
          swaps,
          codeLine: BUBBLE_LINES.earlyExit,
          description: 'No swaps in this pass — array is already sorted!',
        })
      )
      return steps
    }

    steps.push(
      createSortStep({
        array: arr,
        sorted: sortedSet,
        comparisons,
        swaps,
        codeLine: BUBBLE_LINES.passDone,
        description: `Pass ${i + 1} complete — ${arr[newlySortedIndex]} is in its final position.`,
      })
    )
  }

  steps.push(
    createSortStep({
      array: arr,
      sorted: allIndices(n),
      comparisons,
      swaps,
      codeLine: BUBBLE_LINES.done,
      description: 'Bubble Sort complete!',
    })
  )

  return steps
}
