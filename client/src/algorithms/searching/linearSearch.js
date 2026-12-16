import { createSearchStep } from './stepHelpers.js'

const LINEAR_SEARCH_LINES = {
  start: { cpp: 1, java: 1, python: 1 },
  check: { cpp: 3, java: 3, python: 3 },
  found: { cpp: 4, java: 4, python: 4 },
  notFound: { cpp: 6, java: 6, python: 5 },
}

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
        codeLine: LINEAR_SEARCH_LINES.notFound,
        description: `Array is empty — target ${target} cannot be found.`,
      })
    )
    return steps
  }

  steps.push(
    createSearchStep({
      array: arr,
      target,
      codeLine: LINEAR_SEARCH_LINES.start,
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
        codeLine: LINEAR_SEARCH_LINES.check,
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
          codeLine: LINEAR_SEARCH_LINES.found,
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
      codeLine: LINEAR_SEARCH_LINES.notFound,
      description: `Target ${target} was not found after checking all ${n} elements.`,
    })
  )

  return steps
}
