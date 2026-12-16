import { allIndices, createSortStep } from './stepHelpers.js'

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
        description: `Single element (${arr[0]}) is already sorted.`,
      })
    )
    return steps
  }

  steps.push(
    createSortStep({
      array: arr,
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
      description: 'Bubble Sort complete!',
    })
  )

  return steps
}
