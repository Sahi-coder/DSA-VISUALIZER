import { createSearchStep } from './stepHelpers.js'

/**
 * Generates step-by-step snapshots for Linear Search without mutating inputArray.
 */
export function linearSearchSteps(inputArray = [], target = 0) {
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

  steps.push(
    createSearchStep({
      array: arr,
      target,
      description: `Starting Linear Search for target ${target} across ${n} elements.`,
    })
  )

  for (let i = 0; i < n; i++) {
    comparisons += 1
    steps.push(
      createSearchStep({
        array: arr,
        target,
        currentIndex: i,
        checked,
        comparisons,
        description: `Checking index ${i} (${arr[i]}) against target ${target}.`,
      })
    )

    if (arr[i] === target) {
      steps.push(
        createSearchStep({
          array: arr,
          target,
          currentIndex: i,
          checked: [...checked, i],
          foundIndex: i,
          done: true,
          comparisons,
          description: `Found ${target} at index ${i} after ${comparisons} comparison${comparisons === 1 ? '' : 's'}!`,
        })
      )
      return steps
    }

    checked.push(i)
  }

  steps.push(
    createSearchStep({
      array: arr,
      target,
      checked,
      done: true,
      comparisons,
      description: `Target ${target} was not found after checking all ${n} elements.`,
    })
  )

  return steps
}
