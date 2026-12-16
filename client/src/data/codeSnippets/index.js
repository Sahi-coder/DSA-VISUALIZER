import { ARRAY_OPS_SNIPPETS } from './arrayOps.js'
import { CIRCULAR_QUEUE_SNIPPETS } from './circularQueue.js'

export { ARRAY_OPS_SNIPPETS, CIRCULAR_QUEUE_SNIPPETS }

export const BUBBLE_SORT_SNIPPETS = {
  cpp: `void bubbleSort(vector<int>& arr) {
    int n = arr.size();
    for (int i = 0; i < n - 1; i++) {
        bool swapped = false;
        for (int j = 0; j < n - 1 - i; j++) {
            if (arr[j] > arr[j + 1]) {
                swap(arr[j], arr[j + 1]);
                swapped = true;
            }
        }
        if (!swapped) break;
    }
}`,
  java: `static void bubbleSort(int[] arr) {
    int n = arr.length;
    for (int i = 0; i < n - 1; i++) {
        boolean swapped = false;
        for (int j = 0; j < n - 1 - i; j++) {
            if (arr[j] > arr[j + 1]) {
                int temp = arr[j];
                arr[j] = arr[j + 1];
                arr[j + 1] = temp;
                swapped = true;
            }
        }
        if (!swapped) break;
    }
}`,
  python: `def bubble_sort(arr):
    n = len(arr)
    for i in range(n - 1):
        swapped = False
        for j in range(n - 1 - i):
            if arr[j] > arr[j + 1]:
                arr[j], arr[j + 1] = arr[j + 1], arr[j]
                swapped = True
        if not swapped:
            break
    return arr`,
}

const SNIPPETS_BY_ALGORITHM = {
  'bubble-sort': BUBBLE_SORT_SNIPPETS,
  'array-operations': ARRAY_OPS_SNIPPETS,
  'circular-queue': CIRCULAR_QUEUE_SNIPPETS,
}

export function getCodeSnippets(algorithmId) {
  return SNIPPETS_BY_ALGORITHM[algorithmId] ?? null
}
