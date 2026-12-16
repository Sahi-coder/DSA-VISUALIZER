import { allIndices, createSortStep } from './stepHelpers.js'

/**
 * Generates step-by-step snapshots for Selection Sort without mutating inputArray.
 */
export function selectionSortSteps(inputArray = []) {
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
      description: `Starting Selection Sort on ${n} elements.`,
    })
  )

  const sortedIndices = []

  for (let i = 0; i < n - 1; i++) {
    let minIndex = i

    steps.push(
      createSortStep({
        array: arr,
        comparing: [minIndex],
        sorted: sortedIndices,
        comparisons,
        swaps,
        description: `Pass ${i + 1}: starting with ${arr[minIndex]} at index ${minIndex} as the minimum.`,
      })
    )

    for (let j = i + 1; j < n; j++) {
      comparisons += 1
      steps.push(
        createSortStep({
          array: arr,
          comparing: [minIndex, j],
          sorted: sortedIndices,
          comparisons,
          swaps,
          description: `Comparing current min (${arr[minIndex]}) with ${arr[j]} at index ${j}.`,
        })
      )

      if (arr[j] < arr[minIndex]) {
        minIndex = j
        steps.push(
          createSortStep({
            array: arr,
            comparing: [minIndex],
            sorted: sortedIndices,
            comparisons,
            swaps,
            description: `Found new minimum ${arr[minIndex]} at index ${minIndex}.`,
          })
        )
      }
    }

    if (minIndex !== i) {
      const temp = arr[i]
      arr[i] = arr[minIndex]
      arr[minIndex] = temp
      swaps += 1

      steps.push(
        createSortStep({
          array: arr,
          swapping: [i, minIndex],
          sorted: sortedIndices,
          comparisons,
          swaps,
          description: `Swapped minimum ${arr[i]} into index ${i} (with ${arr[minIndex]}).`,
        })
      )
    }

    sortedIndices.push(i)
    steps.push(
      createSortStep({
        array: arr,
        sorted: sortedIndices,
        comparisons,
        swaps,
        description: `Index ${i} (${arr[i]}) is now in its final sorted position.`,
      })
    )
  }

  steps.push(
    createSortStep({
      array: arr,
      sorted: allIndices(n),
      comparisons,
      swaps,
      description: 'Selection Sort complete!',
    })
  )

  return steps
}
