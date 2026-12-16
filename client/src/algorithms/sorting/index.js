import { bubbleSortSteps } from './bubbleSort.js'
import { insertionSortSteps } from './insertionSort.js'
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
}
