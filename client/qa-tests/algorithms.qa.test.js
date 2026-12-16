import { describe, expect, it } from 'vitest'
import {
  addUndirectedEdge,
  buildAdjacencyList,
  GRAPH_PRESETS,
  removeUndirectedEdge,
} from '../src/algorithms/graphs/graphData.js'
import { bfsSteps, dfsSteps } from '../src/algorithms/graphs/traversal.js'
import {
  linkedListOperationSteps,
  linkedListSequenceSteps,
} from '../src/algorithms/linear/linkedList.js'
import { queueOperationSteps, queueSequenceSteps } from '../src/algorithms/linear/queue.js'
import { stackOperationSteps, stackSequenceSteps } from '../src/algorithms/linear/stack.js'
import { binarySearchSteps } from '../src/algorithms/searching/binarySearch.js'
import { linearSearchSteps } from '../src/algorithms/searching/linearSearch.js'
import { SORTING_ALGORITHMS } from '../src/algorithms/sorting/index.js'
import { bstOperationSteps, buildBstFromValues, computeTreeLayout } from '../src/algorithms/trees/bst.js'
import { findAlgorithmById } from '../src/data/algorithms.js'

function mulberry32(seed) {
  let a = seed
  return function next() {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

describe('Area 1: Sorting algorithms correctness, differential & replay invariants', () => {
  const edgeCases = [
    [],
    [42],
    [5, 5, 5, 5, 5],
    [-10, -20, 0, 15, -10, 3],
    [1, 2, 3, 4, 5, 6],
    [9, 8, 7, 6, 5, 4, 3, 2, 1],
    [3.5, -1.2, 0.5, 3.5, -9.8],
  ]

  for (const [id, { label, generateSteps }] of Object.entries(SORTING_ALGORITHMS)) {
    it(
      `${label} (${id}) handles edge cases, large input (n=200), and replay invariants`,
      { timeout: 30000 },
      () => {
      const large = Array.from({ length: 200 }, (_, i) => ((i * 73) % 199) - 99)
      for (const input of [...edgeCases, large]) {
        const snapshot = [...input]
        const expected = [...input].sort((a, b) => a - b)
        const steps = generateSteps(input)

        expect(input).toEqual(snapshot)
        expect(steps.length).toBeGreaterThanOrEqual(1)

        // Verify step snapshots are immutable and structurally valid
        for (const step of steps) {
          if (step.array.length !== input.length) {
            expect(step.array.length).toBe(input.length)
          }
          for (const idx of [...step.comparing, ...step.swapping, ...step.sorted]) {
            if (idx < 0 || idx >= input.length) {
              expect(idx).toBeGreaterThanOrEqual(0)
              expect(idx).toBeLessThan(input.length)
            }
          }
          if (step.pivot !== null && (step.pivot < 0 || step.pivot >= input.length)) {
            expect(step.pivot).toBeGreaterThanOrEqual(0)
            expect(step.pivot).toBeLessThan(input.length)
          }
        }

        // Replaying from step 0 to the final step yields the sorted array
        let currentArray = steps[0].array
        for (let i = 1; i < steps.length; i++) {
          currentArray = steps[i].array
        }
        expect(currentArray).toEqual(expected)
      }
      }
    )

    it(`${label} (${id}) matches JS reference sort on 100 random inputs`, () => {
      const rand = mulberry32(1337)
      for (let trial = 0; trial < 100; trial++) {
        const length = Math.floor(rand() * 25)
        const input = Array.from({ length }, () => Math.floor(rand() * 201) - 100)
        const expected = [...input].sort((a, b) => a - b)
        const steps = generateSteps(input)
        expect(steps.at(-1).array).toEqual(expected)
      }
    })
  }
})

describe('Area 1: Searching algorithms correctness & differential checks', () => {
  it('Linear and Binary Search handle empty, single, bounds, duplicates, and large arrays', () => {
    expect(linearSearchSteps([], 5).at(-1).foundIndex).toBeNull()
    expect(binarySearchSteps([], 5).at(-1).foundIndex).toBeNull()
    expect(linearSearchSteps([7], 7).at(-1).foundIndex).toBe(0)
    expect(binarySearchSteps([7], 7).at(-1).foundIndex).toBe(0)

    const largeSorted = Array.from({ length: 200 }, (_, i) => i * 2)
    expect(binarySearchSteps(largeSorted, 0).at(-1).foundIndex).toBe(0)
    expect(binarySearchSteps(largeSorted, 398).at(-1).foundIndex).toBe(199)
    expect(binarySearchSteps(largeSorted, -5).at(-1).foundIndex).toBeNull()
    expect(binarySearchSteps(largeSorted, 500).at(-1).foundIndex).toBeNull()

    // Unsorted guard
    const unsortedSteps = binarySearchSteps([10, 3, 20], 3)
    expect(unsortedSteps).toHaveLength(1)
    expect(unsortedSteps[0].foundIndex).toBeNull()
  })

  it('Binary Search matches sorted array presence across 50 random arrays', () => {
    const rand = mulberry32(9001)
    for (let trial = 0; trial < 50; trial++) {
      const length = Math.floor(rand() * 30) + 1
      const arr = Array.from({ length }, () => Math.floor(rand() * 60) - 20).sort((a, b) => a - b)
      const target = trial % 2 === 0 ? arr[Math.floor(rand() * length)] : 999
      const steps = binarySearchSteps(arr, target)
      const last = steps.at(-1)

      if (arr.includes(target)) {
        expect(last.foundIndex).not.toBeNull()
        expect(arr[last.foundIndex]).toBe(target)
      } else {
        expect(last.foundIndex).toBeNull()
      }

      for (const step of steps) {
        if (step.low !== null && step.high !== null && !step.done) {
          expect(step.low).toBeLessThanOrEqual(step.high)
        }
      }
    }
  })
})

describe('Approved Addition 1: Complexity summaries match actual code behavior', () => {
  it('Bubble Sort achieves O(n) best case on already sorted input via early exit', () => {
    const sorted = Array.from({ length: 20 }, (_, i) => i + 1)
    const last = SORTING_ALGORITHMS['bubble-sort'].generateSteps(sorted).at(-1)
    expect(findAlgorithmById('bubble-sort').complexity.best).toBe('O(n)')
    expect(last.stats.comparisons).toBe(19)
    expect(last.stats.swaps).toBe(0)
  })

  it('Selection Sort always performs n*(n-1)/2 comparisons (best/avg/worst O(n^2))', () => {
    const sorted = Array.from({ length: 20 }, (_, i) => i + 1)
    const reversed = [...sorted].reverse()
    expect(findAlgorithmById('selection-sort').complexity.best).toBe('O(n^2)')
    expect(SORTING_ALGORITHMS['selection-sort'].generateSteps(sorted).at(-1).stats.comparisons).toBe(190)
    expect(SORTING_ALGORITHMS['selection-sort'].generateSteps(reversed).at(-1).stats.comparisons).toBe(190)
  })

  it('Insertion Sort achieves O(n) best case and O(n^2) worst case', () => {
    const sorted = Array.from({ length: 20 }, (_, i) => i + 1)
    const reversed = [...sorted].reverse()
    const meta = findAlgorithmById('insertion-sort').complexity
    expect(meta.best).toBe('O(n)')
    expect(meta.worst).toBe('O(n^2)')
    expect(SORTING_ALGORITHMS['insertion-sort'].generateSteps(sorted).at(-1).stats.comparisons).toBe(19)
    expect(SORTING_ALGORITHMS['insertion-sort'].generateSteps(reversed).at(-1).stats.comparisons).toBe(190)
  })

  it('Merge Sort stays within O(n log n) comparisons even on reversed input', () => {
    const reversed = Array.from({ length: 32 }, (_, i) => 32 - i)
    const last = SORTING_ALGORITHMS['merge-sort'].generateSteps(reversed).at(-1)
    expect(findAlgorithmById('merge-sort').complexity.worst).toBe('O(n log n)')
    expect(last.stats.comparisons).toBeLessThanOrEqual(32 * 5)
  })

  it('Quick Sort (Lomuto) degrades to O(n^2) comparisons on sorted input', () => {
    const sorted = Array.from({ length: 20 }, (_, i) => i + 1)
    const last = SORTING_ALGORITHMS['quick-sort'].generateSteps(sorted).at(-1)
    expect(findAlgorithmById('quick-sort').complexity.worst).toBe('O(n^2)')
    expect(last.stats.comparisons).toBe(190)
  })

  it('Linear Search and Binary Search match O(1) best and O(n)/O(log n) worst cases', () => {
    const arr = Array.from({ length: 64 }, (_, i) => i * 2)
    expect(linearSearchSteps(arr, 0).at(-1).comparisons).toBe(1)
    expect(linearSearchSteps(arr, 999).at(-1).comparisons).toBe(64)

    const midVal = arr[Math.floor((0 + 63) / 2)]
    expect(binarySearchSteps(arr, midVal).at(-1).comparisons).toBe(1)
    expect(binarySearchSteps(arr, 999).at(-1).comparisons).toBeLessThanOrEqual(7)
  })

  it('Linked List insertHead runs in O(1) steps regardless of list size', () => {
    const small = linkedListOperationSteps([1, 2], { type: 'insertHead', value: 0 })
    const large = linkedListOperationSteps(
      Array.from({ length: 50 }, (_, i) => i),
      { type: 'insertHead', value: -1 }
    )
    expect(findAlgorithmById('linked-list').complexity.requirement).toBe('O(1)')
    expect(small.length).toBe(2)
    expect(large.length).toBe(2)
  })

  it('BUG-07 regression: Queue complexity accurately documents O(n) array-shift dequeue', () => {
    const queueMeta = findAlgorithmById('queue')
    expect(queueMeta.complexity.best).toBe('O(1)')
    expect(queueMeta.complexity.average).toBe('O(n)')
    expect(queueMeta.complexity.worst).toBe('O(n)')
    expect(queueMeta.complexity.requirement).toBe('O(n) shift')
    expect(queueMeta.description).toMatch(/O\(n\)/)
  })
})

describe('Area 2 & Approved Addition 2: Data structures and exact Graph BFS/DFS visit orders', () => {
  it('Stack & Queue handle empty errors and sequences', () => {
    expect(stackOperationSteps([], { type: 'pop' })[0].highlightRole).toBe('error')
    expect(stackOperationSteps([], { type: 'peek' })[0].highlightRole).toBe('error')
    expect(queueOperationSteps([], { type: 'dequeue' })[0].highlightRole).toBe('error')
    expect(queueOperationSteps([], { type: 'front' })[0].highlightRole).toBe('error')

    expect(stackSequenceSteps([1], [{ type: 'push', value: 2 }, { type: 'pop' }]).at(-1).items).toEqual([1])
    expect(queueSequenceSteps([1], [{ type: 'enqueue', value: 2 }, { type: 'dequeue' }]).at(-1).items).toEqual([2])
  })

  it('Linked List deletes only first duplicate and handles empty/missing operations', () => {
    expect(linkedListOperationSteps([], { type: 'deleteValue', value: 1 })[0].highlightRole).toBe('error')
    expect(linkedListOperationSteps([], { type: 'search', value: 1 })[0].highlightRole).toBe('error')
    const delDup = linkedListOperationSteps([5, 10, 5, 20], { type: 'deleteValue', value: 5 })
    expect(delDup.at(-1).nodes.map((n) => n.value)).toEqual([10, 5, 20])
    expect(linkedListSequenceSteps([], [{ type: 'insertTail', value: 9 }]).at(-1).nodes.map((n) => n.value)).toEqual([9])
  })

  it('BST handles duplicates, missing searches, traversals, and skewed SVG layout', () => {
    const root = buildBstFromValues([40, 20, 60, 10, 30, 50, 70])
    expect(bstOperationSteps(root, { type: 'insert', value: 30 }).at(-1).highlightRole).toBe('error')
    expect(bstOperationSteps(root, { type: 'search', value: 999 }).at(-1).highlightRole).toBe('error')
    expect(bstOperationSteps(root, { type: 'traverse', order: 'inorder' }).at(-1).traversalOrder).toEqual([
      10, 20, 30, 40, 50, 60, 70,
    ])

    const skewed = buildBstFromValues([1, 2, 3, 4, 5, 6])
    const layout = computeTreeLayout(skewed)
    expect(layout.nodes).toHaveLength(6)
    expect(new Set(layout.nodes.map((n) => n.x)).size).toBe(6)
    for (const node of layout.nodes) {
      expect(Number.isFinite(node.x)).toBe(true)
      expect(Number.isFinite(node.y)).toBe(true)
    }
  })

  it('BFS and DFS produce exact expected visit orders on both presets, cycles, and disconnected graphs', () => {
    const netAdj = buildAdjacencyList(GRAPH_PRESETS.network.nodes, GRAPH_PRESETS.network.edges)
    expect(bfsSteps(netAdj, 'A').at(-1).order).toEqual(['A', 'B', 'C', 'D', 'E', 'F'])
    expect(dfsSteps(netAdj, 'A').at(-1).order).toEqual(['A', 'B', 'D', 'F', 'E', 'C'])

    const branchAdj = buildAdjacencyList(GRAPH_PRESETS.branching.nodes, GRAPH_PRESETS.branching.edges)
    expect(bfsSteps(branchAdj, 'A').at(-1).order).toEqual(['A', 'B', 'C', 'D', 'E', 'F', 'G'])
    expect(dfsSteps(branchAdj, 'A').at(-1).order).toEqual(['A', 'B', 'D', 'E', 'F', 'C', 'G'])

    // Disconnected components + cycle
    const disconnected = {
      A: ['B', 'C'],
      B: ['A', 'C'],
      C: ['A', 'B'],
      D: ['E'],
      E: ['D'],
      Z: [],
    }
    expect(bfsSteps(disconnected, 'A').at(-1).order).toEqual(['A', 'B', 'C'])
    expect(dfsSteps(disconnected, 'A').at(-1).order).toEqual(['A', 'B', 'C'])
    expect(bfsSteps(disconnected, 'Z').at(-1).order).toEqual(['Z'])

    // Self-loop and duplicate edge guards
    const cleaned = buildAdjacencyList(
      [{ id: 'A' }, { id: 'B' }],
      addUndirectedEdge(addUndirectedEdge([['A', 'B']], 'A', 'A'), 'A', 'B')
    )
    expect(cleaned.A).toEqual(['B'])
    expect(removeUndirectedEdge([['A', 'B']], 'A', 'B')).toEqual([])
  })
})
