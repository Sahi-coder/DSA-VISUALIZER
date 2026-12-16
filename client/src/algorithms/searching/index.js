import { binarySearchSteps } from './binarySearch.js'
import { linearSearchSteps } from './linearSearch.js'

export const SEARCHING_ALGORITHMS = {
  'linear-search': {
    label: 'Linear Search',
    requiresSorted: false,
    generateSteps: linearSearchSteps,
  },
  'binary-search': {
    label: 'Binary Search',
    requiresSorted: true,
    generateSteps: binarySearchSteps,
  },
}
