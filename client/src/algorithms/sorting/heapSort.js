import { allIndices, createSortStep } from './stepHelpers.js'

const HEAP_SORT_LINES = {
  start: { cpp: 11, java: 11, python: 9 },
  buildPhase: { cpp: 13, java: 13, python: 11 },
  compareChild: { cpp: [3, 4], java: [3, 4], python: [3, 4] },
  siftSwap: { cpp: 6, java: 6, python: 6 },
  extractSwap: { cpp: 16, java: 16, python: 14 },
  heapifyRoot: { cpp: 17, java: 17, python: 15 },
  done: { cpp: 19, java: 19, python: 16 },
}

/**
 * Generates step-by-step snapshots for in-place Max-Heap Sort without mutating inputArray.
 */
export function heapSortSteps(inputArray = []) {
  const arr = [...inputArray]
  const n = arr.length
  const steps = []
  let comparisons = 0
  let swaps = 0

  if (n === 0) {
    steps.push(
      createSortStep({
        array: arr,
        codeLine: HEAP_SORT_LINES.done,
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
        codeLine: HEAP_SORT_LINES.done,
        description: `Single element (${arr[0]}) is already sorted.`,
      })
    )
    return steps
  }

  steps.push(
    createSortStep({
      array: arr,
      codeLine: HEAP_SORT_LINES.start,
      description: `Starting Heap Sort on ${n} elements (Phase 1: Build Max Heap).`,
    })
  )

  const sortedIndices = []

  function siftDown(heapSize, rootIdx, codeContext) {
    let i = rootIdx
    while (true) {
      let largest = i
      const left = 2 * i + 1
      const right = 2 * i + 2

      if (left < heapSize) {
        comparisons += 1
        steps.push(
          createSortStep({
            array: arr,
            comparing: [largest, left],
            range: [0, heapSize - 1],
            sorted: sortedIndices,
            comparisons,
            swaps,
            codeLine: codeContext ?? HEAP_SORT_LINES.compareChild,
            description: `Comparing parent ${arr[largest]} (idx ${largest}) with left child ${arr[left]} (idx ${left}).`,
          })
        )
        if (arr[left] > arr[largest]) {
          largest = left
        }
      }

      if (right < heapSize) {
        comparisons += 1
        steps.push(
          createSortStep({
            array: arr,
            comparing: [largest, right],
            range: [0, heapSize - 1],
            sorted: sortedIndices,
            comparisons,
            swaps,
            codeLine: codeContext ?? HEAP_SORT_LINES.compareChild,
            description: `Comparing ${arr[largest]} (idx ${largest}) with right child ${arr[right]} (idx ${right}).`,
          })
        )
        if (arr[right] > arr[largest]) {
          largest = right
        }
      }

      if (largest === i) {
        break
      }

      const temp = arr[i]
      arr[i] = arr[largest]
      arr[largest] = temp
      swaps += 1

      steps.push(
        createSortStep({
          array: arr,
          swapping: [i, largest],
          range: [0, heapSize - 1],
          sorted: sortedIndices,
          comparisons,
          swaps,
          codeLine: HEAP_SORT_LINES.siftSwap,
          description: `Sifted down: swapped ${arr[largest]} (idx ${i}) with ${arr[i]} (idx ${largest}).`,
        })
      )
      i = largest
    }
  }

  for (let i = Math.floor(n / 2) - 1; i >= 0; i--) {
    steps.push(
      createSortStep({
        array: arr,
        comparing: [i],
        range: [0, n - 1],
        comparisons,
        swaps,
        codeLine: HEAP_SORT_LINES.buildPhase,
        description: `Heapifying subtree rooted at index ${i} (${arr[i]}).`,
      })
    )
    siftDown(n, i, null)
  }

  for (let end = n - 1; end > 0; end--) {
    const maxVal = arr[0]
    arr[0] = arr[end]
    arr[end] = maxVal
    swaps += 1
    sortedIndices.unshift(end)

    steps.push(
      createSortStep({
        array: arr,
        swapping: [0, end],
        range: [0, end - 1],
        sorted: sortedIndices,
        comparisons,
        swaps,
        codeLine: HEAP_SORT_LINES.extractSwap,
        description: `Extracted max root ${maxVal} to sorted index ${end}.`,
      })
    )

    if (end > 1) {
      siftDown(end, 0, HEAP_SORT_LINES.heapifyRoot)
    }
  }

  steps.push(
    createSortStep({
      array: arr,
      sorted: allIndices(n),
      comparisons,
      swaps,
      codeLine: HEAP_SORT_LINES.done,
      description: 'Heap Sort complete!',
    })
  )

  return steps
}
