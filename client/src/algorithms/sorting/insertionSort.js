import { allIndices, createSortStep } from './stepHelpers.js'

/**
 * Generates step-by-step snapshots for Insertion Sort without mutating inputArray.
 */
export function insertionSortSteps(inputArray = []) {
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
      sorted: [0],
      description: `Starting Insertion Sort: index 0 (${arr[0]}) forms the initial sorted prefix.`,
    })
  )

  for (let i = 1; i < n; i++) {
    const key = arr[i]
    let j = i - 1

    steps.push(
      createSortStep({
        array: arr,
        comparing: [i],
        sorted: allIndices(i),
        comparisons,
        swaps,
        description: `Picking ${key} at index ${i} to insert into the sorted prefix.`,
      })
    )

    while (j >= 0) {
      comparisons += 1
      steps.push(
        createSortStep({
          array: arr,
          comparing: [j, j + 1],
          sorted: allIndices(i),
          comparisons,
          swaps,
          description: `Comparing ${arr[j]} (index ${j}) with ${arr[j + 1]} (index ${j + 1}).`,
        })
      )

      if (arr[j] > arr[j + 1]) {
        const temp = arr[j]
        arr[j] = arr[j + 1]
        arr[j + 1] = temp
        swaps += 1

        steps.push(
          createSortStep({
            array: arr,
            swapping: [j, j + 1],
            sorted: allIndices(i + 1).filter((idx) => idx !== j),
            comparisons,
            swaps,
            description: `Moved ${arr[j + 1]} right to shift ${key} toward its sorted position.`,
          })
        )
        j -= 1
      } else {
        break
      }
    }

    steps.push(
      createSortStep({
        array: arr,
        sorted: allIndices(i + 1),
        comparisons,
        swaps,
        description: `${key} is now placed in the sorted prefix (indices 0–${i}).`,
      })
    )
  }

  steps.push(
    createSortStep({
      array: arr,
      sorted: allIndices(n),
      comparisons,
      swaps,
      description: 'Insertion Sort complete!',
    })
  )

  return steps
}
