import { createSearchStep, isSortedAscending } from './stepHelpers.js'

/**
 * Generates step-by-step snapshots for Binary Search on a sorted array.
 */
export function binarySearchSteps(inputArray = [], target = 0) {
  const arr = [...inputArray]
  const n = arr.length
  const steps = []
  const checked = []
  let comparisons = 0

  if (n === 0) {
    steps.push(
      createSearchStep({
        array: arr,
        target,
        done: true,
        description: `Array is empty — target ${target} cannot be found.`,
      })
    )
    return steps
  }

  if (!isSortedAscending(arr)) {
    steps.push(
      createSearchStep({
        array: arr,
        target,
        done: true,
        description: 'Binary Search requires a sorted array in ascending order.',
      })
    )
    return steps
  }

  let low = 0
  let high = n - 1

  steps.push(
    createSearchStep({
      array: arr,
      target,
      low,
      high,
      description: `Starting Binary Search for ${target} within range [${low}..${high}].`,
    })
  )

  while (low <= high) {
    const mid = Math.floor((low + high) / 2)
    comparisons += 1

    steps.push(
      createSearchStep({
        array: arr,
        target,
        currentIndex: mid,
        checked,
        low,
        mid,
        high,
        comparisons,
        description: `Checking middle index ${mid} (${arr[mid]}) in range [${low}..${high}].`,
      })
    )

    if (arr[mid] === target) {
      steps.push(
        createSearchStep({
          array: arr,
          target,
          currentIndex: mid,
          checked: [...checked, mid],
          low,
          mid,
          high,
          foundIndex: mid,
          done: true,
          comparisons,
          description: `Found ${target} at index ${mid} in ${comparisons} comparison${comparisons === 1 ? '' : 's'}!`,
        })
      )
      return steps
    }

    checked.push(mid)

    if (arr[mid] < target) {
      low = mid + 1
      if (low <= high) {
        steps.push(
          createSearchStep({
            array: arr,
            target,
            checked,
            low,
            high,
            comparisons,
            description: `${arr[mid]} < ${target}, so discard left half and search [${low}..${high}].`,
          })
        )
      }
    } else {
      high = mid - 1
      if (low <= high) {
        steps.push(
          createSearchStep({
            array: arr,
            target,
            checked,
            low,
            high,
            comparisons,
            description: `${arr[mid]} > ${target}, so discard right half and search [${low}..${high}].`,
          })
        )
      }
    }
  }

  steps.push(
    createSearchStep({
      array: arr,
      target,
      checked,
      low,
      high,
      done: true,
      comparisons,
      description: `Search window is empty — target ${target} was not found.`,
    })
  )

  return steps
}
