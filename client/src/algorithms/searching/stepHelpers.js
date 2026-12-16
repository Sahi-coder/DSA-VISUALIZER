/**
 * Creates an immutable snapshot representing one step of a search algorithm.
 */
export function createSearchStep({
  array,
  target,
  currentIndex = null,
  checked = [],
  low = null,
  mid = null,
  high = null,
  foundIndex = null,
  done = false,
  comparisons = 0,
  codeLine = null,
  description = '',
}) {
  return {
    array: [...array],
    target,
    currentIndex,
    checked: [...checked],
    low,
    mid,
    high,
    foundIndex,
    done,
    comparisons,
    codeLine,
    description,
  }
}

/**
 * Returns true when array values are in non-decreasing (ascending) order.
 */
export function isSortedAscending(array = []) {
  for (let i = 1; i < array.length; i++) {
    if (array[i] < array[i - 1]) {
      return false
    }
  }
  return true
}
