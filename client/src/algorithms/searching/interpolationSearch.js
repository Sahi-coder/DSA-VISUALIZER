import { createSearchStep, isSortedAscending } from './stepHelpers.js'

const INTERP_LINES = {
  init: { cpp: 2, java: 2, python: 2 },
  equalSlice: { cpp: 4, java: 4, python: [4, 5] },
  probe: { cpp: [5, 6], java: [5, 6], python: 6 },
  found: { cpp: 7, java: 7, python: 7 },
  goRight: { cpp: 8, java: 8, python: 8 },
  goLeft: { cpp: 9, java: 9, python: 9 },
  notFound: { cpp: 11, java: 11, python: 10 },
}

/**
 * Generates step-by-step snapshots for Interpolation Search on a sorted array.
 */
export function interpolationSearchSteps(inputArray = [], target = 0) {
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
        codeLine: INTERP_LINES.notFound,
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
        codeLine: INTERP_LINES.init,
        description: 'Interpolation Search requires a sorted array in ascending order.',
      }),
    ]
  }

  let low = 0
  let high = n - 1

  steps.push(
    createSearchStep({
      array: arr,
      target,
      low,
      high,
      codeLine: INTERP_LINES.init,
      description: `Starting Interpolation Search for ${target} within [${low}..${high}] (${arr[low]}..${arr[high]}).`,
    })
  )

  while (low <= high && target >= arr[low] && target <= arr[high]) {
    if (arr[low] === arr[high]) {
      comparisons += 1
      if (arr[low] === target) {
        steps.push(
          createSearchStep({
            array: arr,
            target,
            currentIndex: low,
            checked: [...checked, low],
            low,
            mid: low,
            high,
            foundIndex: low,
            done: true,
            comparisons,
            codeLine: INTERP_LINES.equalSlice,
            description: `Uniform slice [${low}..${high}] equals ${target}: matched at index ${low}.`,
          })
        )
        return steps
      }
      break
    }

    const ratio = (target - arr[low]) / (arr[high] - arr[low])
    const pos = Math.max(low, Math.min(high, low + Math.floor(ratio * (high - low))))
    comparisons += 1

    steps.push(
      createSearchStep({
        array: arr,
        target,
        currentIndex: pos,
        checked,
        low,
        mid: pos,
        high,
        comparisons,
        codeLine: INTERP_LINES.probe,
        description: `Probing interpolated index ${pos} (${arr[pos]}) inside [${low}..${high}].`,
      })
    )

    if (arr[pos] === target) {
      steps.push(
        createSearchStep({
          array: arr,
          target,
          currentIndex: pos,
          checked: [...checked, pos],
          low,
          mid: pos,
          high,
          foundIndex: pos,
          done: true,
          comparisons,
          codeLine: INTERP_LINES.found,
          description: `Found ${target} at index ${pos} in ${comparisons} probe${
            comparisons === 1 ? '' : 's'
          }.`,
        })
      )
      return steps
    }

    checked.push(pos)
    if (arr[pos] < target) {
      low = pos + 1
      steps.push(
        createSearchStep({
          array: arr,
          target,
          checked,
          low,
          high,
          comparisons,
          codeLine: INTERP_LINES.goRight,
          description: `${arr[pos]} < ${target}: narrowing interval right to [${low}..${high}].`,
        })
      )
    } else {
      high = pos - 1
      steps.push(
        createSearchStep({
          array: arr,
          target,
          checked,
          low,
          high,
          comparisons,
          codeLine: INTERP_LINES.goLeft,
          description: `${arr[pos]} > ${target}: narrowing interval left to [${low}..${high}].`,
        })
      )
    }
  }

  steps.push(
    createSearchStep({
      array: arr,
      target,
      checked,
      done: true,
      comparisons,
      codeLine: INTERP_LINES.notFound,
      description: `Target ${target} is outside remaining values — not found.`,
    })
  )
  return steps
}
