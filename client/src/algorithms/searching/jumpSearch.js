import { createSearchStep, isSortedAscending } from './stepHelpers.js'

const JUMP_LINES = {
  init: { cpp: 2, java: [2, 3], python: [6, 7] },
  jumpCheck: { cpp: [4, 5], java: [5, 6], python: [8, 9] },
  linearScan: { cpp: 8, java: 9, python: 11 },
  found: { cpp: 9, java: 10, python: 12 },
  notFound: { cpp: 12, java: 13, python: 14 },
}

/**
 * Generates step-by-step snapshots for Jump Search on an ascending sorted array.
 */
export function jumpSearchSteps(inputArray = [], target = 0) {
  const arr = [...inputArray]
  const n = arr.length
  const steps = []
  const checked = []
  let comparisons = 0

  if (n === 0) {
    return [
      createSearchStep({
        array: arr,
        target,
        done: true,
        codeLine: JUMP_LINES.notFound,
        description: `Array is empty — target ${target} cannot be found.`,
      }),
    ]
  }

  if (!isSortedAscending(arr)) {
    return [
      createSearchStep({
        array: arr,
        target,
        done: true,
        codeLine: JUMP_LINES.init,
        description: 'Jump Search requires a sorted array in ascending order.',
      }),
    ]
  }

  const block = Math.max(1, Math.floor(Math.sqrt(n)))
  let prev = 0
  let step = block

  steps.push(
    createSearchStep({
      array: arr,
      target,
      low: 0,
      high: n - 1,
      codeLine: JUMP_LINES.init,
      description: `Starting Jump Search for ${target} with block size sqrt(${n}) = ${block}.`,
    })
  )

  while (prev < n) {
    const checkIdx = Math.min(step, n) - 1
    comparisons += 1
    steps.push(
      createSearchStep({
        array: arr,
        target,
        currentIndex: checkIdx,
        checked,
        low: prev,
        high: Math.min(step, n) - 1,
        comparisons,
        codeLine: JUMP_LINES.jumpCheck,
        description: `Jump check at block end index ${checkIdx} (${arr[checkIdx]} vs target ${target}).`,
      })
    )

    if (arr[checkIdx] >= target) {
      break
    }

    checked.push(checkIdx)
    prev = step
    step += block

    if (prev >= n) {
      steps.push(
        createSearchStep({
          array: arr,
          target,
          checked,
          done: true,
          comparisons,
          codeLine: JUMP_LINES.notFound,
          description: `Jumped past end of array — target ${target} not found.`,
        })
      )
      return steps
    }
  }

  const upper = Math.min(step, n)
  for (let i = prev; i < upper; i += 1) {
    comparisons += 1
    steps.push(
      createSearchStep({
        array: arr,
        target,
        currentIndex: i,
        checked,
        low: prev,
        high: upper - 1,
        comparisons,
        codeLine: JUMP_LINES.linearScan,
        description: `Scanning block [${prev}..${upper - 1}]: checking index ${i} (${arr[i]}).`,
      })
    )

    if (arr[i] === target) {
      steps.push(
        createSearchStep({
          array: arr,
          target,
          currentIndex: i,
          checked: [...checked, i],
          low: prev,
          high: upper - 1,
          foundIndex: i,
          done: true,
          comparisons,
          codeLine: JUMP_LINES.found,
          description: `Found target ${target} at index ${i} in ${comparisons} comparison${
            comparisons === 1 ? '' : 's'
          }.`,
        })
      )
      return steps
    }

    checked.push(i)
    if (arr[i] > target) {
      break
    }
  }

  steps.push(
    createSearchStep({
      array: arr,
      target,
      checked,
      low: prev,
      high: upper - 1,
      done: true,
      comparisons,
      codeLine: JUMP_LINES.notFound,
      description: `Target ${target} is not present in block [${prev}..${upper - 1}].`,
    })
  )
  return steps
}
