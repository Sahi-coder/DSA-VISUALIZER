import { binarySearchSteps } from './binarySearch.js'
import { interpolationSearchSteps } from './interpolationSearch.js'
import { jumpSearchSteps } from './jumpSearch.js'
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
  'jump-search': {
    label: 'Jump Search',
    requiresSorted: true,
    generateSteps: jumpSearchSteps,
  },
  'interpolation-search': {
    label: 'Interpolation Search',
    requiresSorted: true,
    generateSteps: interpolationSearchSteps,
  },
}
