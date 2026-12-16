import { ARRAY_OPS_SNIPPETS } from './arrayOps.js'
import { CIRCULAR_QUEUE_SNIPPETS } from './circularQueue.js'
import {
  BUBBLE_SORT_SNIPPETS,
  INSERTION_SORT_SNIPPETS,
  MERGE_SORT_SNIPPETS,
  QUICK_SORT_SNIPPETS,
  SELECTION_SORT_SNIPPETS,
} from './sorting.js'

export {
  ARRAY_OPS_SNIPPETS,
  BUBBLE_SORT_SNIPPETS,
  CIRCULAR_QUEUE_SNIPPETS,
  INSERTION_SORT_SNIPPETS,
  MERGE_SORT_SNIPPETS,
  QUICK_SORT_SNIPPETS,
  SELECTION_SORT_SNIPPETS,
}

const SNIPPETS_BY_ALGORITHM = {
  'bubble-sort': BUBBLE_SORT_SNIPPETS,
  'selection-sort': SELECTION_SORT_SNIPPETS,
  'insertion-sort': INSERTION_SORT_SNIPPETS,
  'merge-sort': MERGE_SORT_SNIPPETS,
  'quick-sort': QUICK_SORT_SNIPPETS,
  'array-operations': ARRAY_OPS_SNIPPETS,
  'circular-queue': CIRCULAR_QUEUE_SNIPPETS,
}

export function getCodeSnippets(algorithmId) {
  return SNIPPETS_BY_ALGORITHM[algorithmId] ?? null
}
