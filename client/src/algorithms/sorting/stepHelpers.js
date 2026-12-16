/**
 * Creates an immutable snapshot representing one step of a sorting algorithm.
 */
export function createSortStep({
  array,
  comparing = [],
  swapping = [],
  sorted = [],
  pivot = null,
  range = null,
  description = '',
  comparisons = 0,
  swaps = 0,
  codeLine = null,
}) {
  return {
    array: [...array],
    comparing: [...comparing],
    swapping: [...swapping],
    sorted: [...sorted],
    pivot,
    range: range ? [...range] : null,
    description,
    codeLine,
    stats: {
      comparisons,
      swaps,
    },
  }
}

/**
 * Builds an array of indices [0, 1, ..., length - 1] for marking all elements sorted.
 */
export function allIndices(length) {
  return Array.from({ length }, (_, index) => index)
}
