import { bubbleSortSteps } from './bubbleSort.js'
import { bucketSortSteps } from './bucketSort.js'
import { countingSortSteps } from './countingSort.js'
import { heapSortSteps } from './heapSort.js'
import { insertionSortSteps } from './insertionSort.js'
import { mergeSortSteps } from './mergeSort.js'
import { quickSortSteps } from './quickSort.js'
import { radixSortSteps } from './radixSort.js'
import { selectionSortSteps } from './selectionSort.js'
import { shellSortSteps } from './shellSort.js'

export const SORTING_ALGORITHMS = {
  'bubble-sort': {
    label: 'Bubble Sort',
    generateSteps: bubbleSortSteps,
  },
  'selection-sort': {
    label: 'Selection Sort',
    generateSteps: selectionSortSteps,
  },
  'insertion-sort': {
    label: 'Insertion Sort',
    generateSteps: insertionSortSteps,
  },
  'merge-sort': {
    label: 'Merge Sort',
    generateSteps: mergeSortSteps,
  },
  'quick-sort': {
    label: 'Quick Sort',
    generateSteps: quickSortSteps,
  },
  'heap-sort': {
    label: 'Heap Sort',
    generateSteps: heapSortSteps,
  },
  'shell-sort': {
    label: 'Shell Sort',
    generateSteps: shellSortSteps,
  },
  'counting-sort': {
    label: 'Counting Sort',
    generateSteps: countingSortSteps,
  },
  'radix-sort': {
    label: 'Radix Sort',
    generateSteps: radixSortSteps,
  },
  'bucket-sort': {
    label: 'Bucket Sort',
    generateSteps: bucketSortSteps,
  },
}
