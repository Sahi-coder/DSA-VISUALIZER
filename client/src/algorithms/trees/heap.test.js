import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import {
  buildHeapArray,
  computeHeapTreeLayout,
  heapOperationSteps,
} from './heap.js'

function isValidHeap(arr, mode = 'min') {
  for (let i = 0; i < arr.length; i++) {
    const left = 2 * i + 1
    const right = 2 * i + 2
    if (left < arr.length) {
      if (mode === 'min' && arr[i] > arr[left]) return false
      if (mode === 'max' && arr[i] < arr[left]) return false
    }
    if (right < arr.length) {
      if (mode === 'min' && arr[i] > arr[right]) return false
      if (mode === 'max' && arr[i] < arr[right]) return false
    }
  }
  return true
}

describe('Binary Heap operations and layout', () => {
  it('inserts and extracts in Min Heap order without mutating input', () => {
    const initial = [10, 25, 30]
    const insSteps = heapOperationSteps(initial, { type: 'insert', value: 5 }, 'min')
    assert.deepEqual(initial, [10, 25, 30])
    const afterInsert = insSteps.at(-1).items
    assert.equal(afterInsert[0], 5)
    assert.ok(isValidHeap(afterInsert, 'min'))

    const extSteps = heapOperationSteps(afterInsert, { type: 'extract' }, 'min')
    assert.equal(extSteps.at(-1).output, 5)
    assert.equal(extSteps.at(-1).items.length, 3)
    assert.ok(isValidHeap(extSteps.at(-1).items, 'min'))
  })

  it('supports Max Heap insert, extract, and bottom-up O(n) buildHeap', () => {
    const built = heapOperationSteps([], { type: 'build', values: [12, 40, 15, 70, 5, 30] }, 'max')
    const heap = built.at(-1).items
    assert.equal(heap[0], 70)
    assert.ok(isValidHeap(heap, 'max'))

    const ext = heapOperationSteps(heap, { type: 'extract' }, 'max')
    assert.equal(ext.at(-1).output, 70)
    assert.equal(ext.at(-1).items[0], 40)
    assert.ok(isValidHeap(ext.at(-1).items, 'max'))
  })

  it('guards empty extract/build and computes complete tree SVG coordinates', () => {
    assert.equal(heapOperationSteps([], { type: 'extract' }, 'min')[0].highlightRole, 'error')
    assert.equal(heapOperationSteps([], { type: 'build', values: [] }, 'min')[0].highlightRole, 'error')

    const built = buildHeapArray([9, 3, 7, 1, 5, 2], 'min')
    assert.equal(built[0], 1)
    assert.ok(isValidHeap(built, 'min'))

    const layout = computeHeapTreeLayout(built)
    assert.equal(layout.nodes.length, 6)
    assert.equal(layout.edges.length, 5)
  })
})
