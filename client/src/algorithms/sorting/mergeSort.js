import { allIndices, createSortStep } from './stepHelpers.js'

const MERGE_LINES = {
  start: { cpp: 13, java: 13, python: 15 },
  divide: { cpp: 15, java: 15, python: 18 },
  mergeStart: { cpp: 1, java: 1, python: 1 },
  compare: { cpp: 6, java: 6, python: 7 },
  placeLeft: { cpp: 6, java: 6, python: 8 },
  placeRight: { cpp: 7, java: 7, python: 10 },
  remLeft: { cpp: 9, java: 9, python: 12 },
  remRight: { cpp: 10, java: 10, python: 13 },
  done: { cpp: 19, java: 19, python: 22 },
}

/**
 * Generates step-by-step snapshots for Merge Sort without mutating inputArray.
 */
export function mergeSortSteps(inputArray = []) {
  const arr = [...inputArray]
  const n = arr.length
  const steps = []
  let comparisons = 0
  let writes = 0

  if (n === 0) {
    steps.push(
      createSortStep({
        array: arr,
        codeLine: MERGE_LINES.done,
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
        codeLine: MERGE_LINES.done,
        description: `Single element (${arr[0]}) is already sorted.`,
      })
    )
    return steps
  }

  steps.push(
    createSortStep({
      array: arr,
      codeLine: MERGE_LINES.start,
      description: `Starting Merge Sort on ${n} elements.`,
    })
  )

  function merge(left, mid, right) {
    const leftPart = arr.slice(left, mid + 1)
    const rightPart = arr.slice(mid + 1, right + 1)
    const isFinalMerge = left === 0 && right === n - 1
    let i = 0
    let j = 0
    let k = left

    steps.push(
      createSortStep({
        array: arr,
        range: [left, right],
        comparisons,
        swaps: writes,
        codeLine: MERGE_LINES.mergeStart,
        description: `Merging sub-arrays [${left}..${mid}] and [${mid + 1}..${right}].`,
      })
    )

    while (i < leftPart.length && j < rightPart.length) {
      comparisons += 1
      steps.push(
        createSortStep({
          array: arr,
          comparing: [k],
          range: [left, right],
          sorted: isFinalMerge ? allIndices(k) : [],
          comparisons,
          swaps: writes,
          codeLine: MERGE_LINES.compare,
          description: `Comparing ${leftPart[i]} (left) and ${rightPart[j]} (right) for index ${k}.`,
        })
      )

      let placedLine
      if (leftPart[i] <= rightPart[j]) {
        arr[k] = leftPart[i]
        i += 1
        placedLine = MERGE_LINES.placeLeft
      } else {
        arr[k] = rightPart[j]
        j += 1
        placedLine = MERGE_LINES.placeRight
      }
      writes += 1

      steps.push(
        createSortStep({
          array: arr,
          swapping: [k],
          range: [left, right],
          sorted: isFinalMerge ? allIndices(k) : [],
          comparisons,
          swaps: writes,
          codeLine: placedLine,
          description: `Placed ${arr[k]} at index ${k}.`,
        })
      )
      k += 1
    }

    while (i < leftPart.length) {
      arr[k] = leftPart[i]
      writes += 1
      steps.push(
        createSortStep({
          array: arr,
          swapping: [k],
          range: [left, right],
          sorted: isFinalMerge ? allIndices(k) : [],
          comparisons,
          swaps: writes,
          codeLine: MERGE_LINES.remLeft,
          description: `Copied remaining left value ${arr[k]} into index ${k}.`,
        })
      )
      i += 1
      k += 1
    }

    while (j < rightPart.length) {
      arr[k] = rightPart[j]
      writes += 1
      steps.push(
        createSortStep({
          array: arr,
          swapping: [k],
          range: [left, right],
          sorted: isFinalMerge ? allIndices(k) : [],
          comparisons,
          swaps: writes,
          codeLine: MERGE_LINES.remRight,
          description: `Copied remaining right value ${arr[k]} into index ${k}.`,
        })
      )
      j += 1
      k += 1
    }
  }

  function divide(left, right) {
    if (left >= right) {
      return
    }
    const mid = Math.floor((left + right) / 2)
    steps.push(
      createSortStep({
        array: arr,
        range: [left, right],
        comparisons,
        swaps: writes,
        codeLine: MERGE_LINES.divide,
        description: `Dividing range [${left}..${right}] at midpoint ${mid}.`,
      })
    )
    divide(left, mid)
    divide(mid + 1, right)
    merge(left, mid, right)
  }

  divide(0, n - 1)

  steps.push(
    createSortStep({
      array: arr,
      sorted: allIndices(n),
      comparisons,
      swaps: writes,
      codeLine: MERGE_LINES.done,
      description: 'Merge Sort complete!',
    })
  )

  return steps
}
