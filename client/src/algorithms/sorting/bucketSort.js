import { allIndices, createSortStep } from './stepHelpers.js'

const BUCKET_LINES = {
  scatter: { cpp: [8, 9], java: [9, 10], python: [8, 9] },
  sortBucket: { cpp: 13, java: 14, python: 12 },
  gather: { cpp: 14, java: 15, python: 13 },
  done: { cpp: 16, java: 17, python: 14 },
}

/**
 * Generates step-by-step snapshots for proportional min-max Bucket Sort.
 */
export function bucketSortSteps(inputArray = []) {
  const arr = [...inputArray]
  const n = arr.length

  if (n === 0) {
    return [
      createSortStep({
        array: arr,
        codeLine: BUCKET_LINES.done,
        description: 'Array is empty — nothing to sort.',
      }),
    ]
  }
  if (n === 1) {
    return [
      createSortStep({
        array: arr,
        sorted: [0],
        codeLine: BUCKET_LINES.done,
        description: `Single element (${arr[0]}) is already sorted.`,
      }),
    ]
  }

  const mn = Math.min(...arr)
  const mx = Math.max(...arr)
  const span = mx - mn
  if (span === 0) {
    return [
      createSortStep({
        array: arr,
        sorted: allIndices(n),
        codeLine: BUCKET_LINES.done,
        description: 'All elements are equal — array is already sorted.',
      }),
    ]
  }

  const bucketCount = Math.min(n, 8)
  const buckets = Array.from({ length: bucketCount }, () => [])
  const steps = []
  let comparisons = 0
  let swaps = 0

  for (let i = 0; i < n; i += 1) {
    const idx = Math.min(bucketCount - 1, Math.floor(((arr[i] - mn) / span) * (bucketCount - 1)))
    buckets[idx].push(arr[i])
    steps.push(
      createSortStep({
        array: arr,
        comparing: [i],
        comparisons,
        swaps,
        codeLine: BUCKET_LINES.scatter,
        description: `Scattered ${arr[i]} into bucket #${idx} (count=${buckets[idx].length}).`,
      })
    )
  }

  let writeIdx = 0
  const sortedIndices = []
  for (let bIdx = 0; bIdx < buckets.length; bIdx += 1) {
    const bucket = buckets[bIdx]
    if (bucket.length === 0) continue

    for (let i = 1; i < bucket.length; i += 1) {
      const key = bucket[i]
      let j = i - 1
      while (j >= 0 && bucket[j] > key) {
        comparisons += 1
        bucket[j + 1] = bucket[j]
        j -= 1
      }
      bucket[j + 1] = key
    }

    steps.push(
      createSortStep({
        array: arr,
        sorted: sortedIndices,
        comparisons,
        swaps,
        codeLine: BUCKET_LINES.sortBucket,
        description: `Sorted bucket #${bIdx}: [${bucket.join(', ')}].`,
      })
    )

    for (const val of bucket) {
      arr[writeIdx] = val
      swaps += 1
      sortedIndices.push(writeIdx)
      steps.push(
        createSortStep({
          array: arr,
          swapping: [writeIdx],
          sorted: sortedIndices,
          comparisons,
          swaps,
          codeLine: BUCKET_LINES.gather,
          description: `Gathered ${val} from bucket #${bIdx} into index ${writeIdx}.`,
        })
      )
      writeIdx += 1
    }
  }

  steps.push(
    createSortStep({
      array: arr,
      sorted: allIndices(n),
      comparisons,
      swaps,
      codeLine: BUCKET_LINES.done,
      description: 'Bucket Sort complete — array is sorted.',
    })
  )
  return steps
}
