import { bubbleSortSteps } from './bubbleSort.js'
import { heapSortSteps } from './heapSort.js'
import { insertionSortSteps } from './insertionSort.js'
import { mergeSortSteps } from './mergeSort.js'
import { quickSortSteps } from './quickSort.js'
import { selectionSortSteps } from './selectionSort.js'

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
}
