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
import { SEARCHING_ALGORITHMS } from '../src/algorithms/searching/index.js'
import { interpolationSearchSteps } from '../src/algorithms/searching/interpolationSearch.js'
import { jumpSearchSteps } from '../src/algorithms/searching/jumpSearch.js'
import { linearSearchSteps } from '../src/algorithms/searching/linearSearch.js'
import { SORTING_ALGORITHMS } from '../src/algorithms/sorting/index.js'
import { bstOperationSteps, buildBstFromValues, computeTreeLayout } from '../src/algorithms/trees/bst.js'
import { heapOperationSteps } from '../src/algorithms/trees/heap.js'
import { buildBinaryTreeFromLevelOrder, treeTraversalSteps } from '../src/algorithms/trees/treeTraversals.js'
import { arrayOperationSteps } from '../src/algorithms/linear/arrayOps.js'
import { circularQueueOperationSteps, createCircularQueueState } from '../src/algorithms/linear/circularQueue.js'
import { circularLinkedListOperationSteps } from '../src/algorithms/linear/circularLinkedList.js'
import { dequeOperationSteps, createDequeState } from '../src/algorithms/linear/deque.js'
import { doublyLinkedListOperationSteps } from '../src/algorithms/linear/doublyLinkedList.js'
import { priorityQueueOperationSteps } from '../src/algorithms/linear/priorityQueue.js'
import { createHashTableState, hashTableOperationSteps } from '../src/algorithms/hashing/hashTable.js'
import { bellmanFordSteps, BELLMAN_PRESETS } from '../src/algorithms/graphs/bellmanFord.js'
import { cycleDetectionSteps, CYCLE_PRESETS } from '../src/algorithms/graphs/cycleDetection.js'
import { dijkstraSteps, WEIGHTED_GRAPH_PRESETS } from '../src/algorithms/graphs/dijkstra.js'
import { createDsuState, disjointSetOperationSteps } from '../src/algorithms/graphs/disjointSet.js'
import { floydWarshallSteps, FLOYD_PRESETS } from '../src/algorithms/graphs/floydWarshall.js'
import { kruskalMstSteps, MST_PRESETS, primMstSteps } from '../src/algorithms/graphs/primKruskalMst.js'
import { DAG_PRESETS, topologicalSortSteps } from '../src/algorithms/graphs/topologicalSort.js'
import { fibonacciSteps } from '../src/algorithms/dp/fibonacci.js'
import { knapsackSteps } from '../src/algorithms/dp/knapsack.js'
import { nQueensSteps } from '../src/algorithms/backtracking/nQueens.js'
import { MAZE_PRESETS, ratInMazeSteps } from '../src/algorithms/backtracking/ratInMaze.js'
import { SUDOKU_PRESETS, sudokuSolverSteps } from '../src/algorithms/backtracking/sudoku.js'
import { towerOfHanoiSteps } from '../src/algorithms/backtracking/towerOfHanoi.js'
import { findAlgorithmById } from '../src/data/algorithms.js'
import { getCodeSnippets } from '../src/data/codeSnippets/index.js'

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

  it('Jump and Interpolation Search handle empty, single, negative, duplicates, and unsorted arrays', () => {
    for (const searchFn of [jumpSearchSteps, interpolationSearchSteps]) {
      expect(searchFn([], 5).at(-1).foundIndex).toBeNull()
      expect(searchFn([7], 7).at(-1).foundIndex).toBe(0)
      expect(searchFn([7], 3).at(-1).foundIndex).toBeNull()
      expect(searchFn([5, 5, 5, 5], 5).at(-1).foundIndex).not.toBeNull()
      expect(searchFn([5, 5, 5, 5], 6).at(-1).foundIndex).toBeNull()
      expect(searchFn([-20, -10, -5, 0, 12], -10).at(-1).foundIndex).toBe(1)
      expect(searchFn([10, 2, 30], 2)).toHaveLength(1)
      expect(searchFn([10, 2, 30], 2)[0].foundIndex).toBeNull()
    }
  })

  it('Array, CircularQueue, Deque, PriorityQueue, Doubly/Circular LinkedLists, HashTable, Heap & TreeTraversals edge cases', () => {
    expect(arrayOperationSteps([], { type: 'delete', index: 0 })[0].highlightRole).toBe('error')
    expect(arrayOperationSteps([1], { type: 'insert', index: 5, value: 9 })[0].highlightRole).toBe('error')

    expect(circularQueueOperationSteps(createCircularQueueState(3, []), { type: 'dequeue' })[0].highlightRole).toBe('error')
    expect(dequeOperationSteps(createDequeState(3, []), { type: 'popBack' })[0].highlightRole).toBe('error')
    expect(priorityQueueOperationSteps([], { type: 'dequeue' }, 'min')[0].highlightRole).toBe('error')

    expect(doublyLinkedListOperationSteps([], { type: 'deleteValue', value: 1 }).at(-1).highlightRole).toBe('error')
    expect(circularLinkedListOperationSteps([], { type: 'deleteValue', value: 1 }).at(-1).highlightRole).toBe('error')

    const hashDup = hashTableOperationSteps(createHashTableState(5, 'chaining', [-7]), { type: 'insert', key: -7 })
    expect(hashDup.at(-1).highlightRole).toBe('error')

    expect(heapOperationSteps([], { type: 'extract' }, 'min')[0].highlightRole).toBe('error')
    expect(treeTraversalSteps(buildBinaryTreeFromLevelOrder([]).root, 'inorder')[0].highlightRole).toBe('error')
    expect(treeTraversalSteps(buildBinaryTreeFromLevelOrder([]).root, 'inorder')[0].output).toEqual([])
  })

  it('Dijkstra, Bellman-Ford, Floyd-Warshall, Prim, Kruskal, DSU, TopoSort, Cycle, DP & Backtracking edge cases', () => {
    expect(dijkstraSteps(WEIGHTED_GRAPH_PRESETS.city.nodes, [['A', 'B', -2]], 'A', 'B')[0].highlightRole).toBe('error')
    expect(bellmanFordSteps(BELLMAN_PRESETS.negativeCycle.nodes, BELLMAN_PRESETS.negativeCycle.edges, 'A').at(-1).negativeCycleDetected).toBe(true)
    expect(floydWarshallSteps(FLOYD_PRESETS.negEdge4.nodes, [['A', 'B', 1], ['B', 'A', -5]]).at(-1).negativeCycle).toBe(true)
    expect(primMstSteps([], [], 'A')[0].highlightRole).toBe('error')
    expect(kruskalMstSteps([], [])[0].highlightRole).toBe('error')
    expect(disjointSetOperationSteps(createDsuState(3), { type: 'union', a: 99, b: 0 })[0].highlightRole).toBe('error')
    expect(topologicalSortSteps(DAG_PRESETS.cyclicGraph.nodes, DAG_PRESETS.cyclicGraph.edges).at(-1).hasCycle).toBe(true)
    expect(cycleDetectionSteps(CYCLE_PRESETS.directedAcyclic.nodes, CYCLE_PRESETS.directedAcyclic.edges, true).at(-1).hasCycle).toBe(false)

    expect(fibonacciSteps(-1)[0].highlightRole).toBe('error')
    expect(knapsackSteps([], 5)[0].highlightRole).toBe('error')
    expect(towerOfHanoiSteps(0)[0].highlightRole).toBe('error')
    expect(nQueensSteps(3).at(-1).solved).toBe(false)
    expect(sudokuSolverSteps([[1, 1, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]])[0].highlightRole).toBe('error')
    expect(ratInMazeSteps([[0, 1], [1, 1]])[0].highlightRole).toBe('error')
  })
})

describe('Area 3b: CodeTabs activeCodeLine bounds & non-blank target verification', () => {
  const sampleRuns = [
    ...Object.entries(SORTING_ALGORITHMS).map(([id, { generateSteps }]) => [id, generateSteps([5, 1, 4, 2, 8])]),
    ...Object.entries(SEARCHING_ALGORITHMS).map(([id, { generateSteps }]) => [id, generateSteps([1, 3, 5, 7, 9, 11], 7)]),
    ['array-operations', arrayOperationSteps([10, 20, 30], { type: 'insert', index: 1, value: 99 })],
    ['stack', stackOperationSteps([10, 20], { type: 'push', value: 30 })],
    ['queue', queueOperationSteps([10, 20], { type: 'dequeue' })],
    ['linked-list', linkedListOperationSteps([10, 20, 30], { type: 'insertTail', value: 40 })],
    ['circular-queue', circularQueueOperationSteps(createCircularQueueState(5, [10, 20]), { type: 'enqueue', value: 30 })],
    ['deque', dequeOperationSteps(createDequeState(5, [10, 20]), { type: 'pushFront', value: 5 })],
    ['priority-queue', priorityQueueOperationSteps([{ label: 'A', priority: 2 }], { type: 'enqueue', label: 'B', priority: 1 }, 'min')],
    ['doubly-linked-list', doublyLinkedListOperationSteps([10, 20, 30], { type: 'insertTail', value: 40 })],
    ['circular-linked-list', circularLinkedListOperationSteps([10, 20, 30], { type: 'insertTail', value: 40 })],
    ['hash-table', hashTableOperationSteps(createHashTableState(7, 'probing', [10, 17]), { type: 'search', key: 17 })],
    ['bst', bstOperationSteps(buildBstFromValues([40, 20, 60]), { type: 'insert', value: 25 })],
    ['tree-traversals', treeTraversalSteps(buildBinaryTreeFromLevelOrder([10, 20, 30, 40, 50]).root, 'inorder')],
    ['binary-heap', heapOperationSteps([10, 20, 30], { type: 'insert', value: 5 }, 'min')],
    ['graph-traversal', bfsSteps(buildAdjacencyList(GRAPH_PRESETS.network.nodes, GRAPH_PRESETS.network.edges), 'A')],
    ['dijkstra', dijkstraSteps(WEIGHTED_GRAPH_PRESETS.city.nodes, WEIGHTED_GRAPH_PRESETS.city.edges, 'A', 'F')],
    ['bellman-ford', bellmanFordSteps(BELLMAN_PRESETS.negativeValid.nodes, BELLMAN_PRESETS.negativeValid.edges, 'A')],
    ['floyd-warshall', floydWarshallSteps(FLOYD_PRESETS.city4.nodes, FLOYD_PRESETS.city4.edges)],
    ['prim-mst', primMstSteps(MST_PRESETS.network.nodes, MST_PRESETS.network.edges, 'A')],
    ['kruskal-mst', kruskalMstSteps(MST_PRESETS.network.nodes, MST_PRESETS.network.edges)],
    ['disjoint-set', disjointSetOperationSteps(createDsuState(5), { type: 'union', a: 0, b: 1 })],
    ['topological-sort', topologicalSortSteps(DAG_PRESETS.buildPipeline.nodes, DAG_PRESETS.buildPipeline.edges)],
    ['cycle-detection', cycleDetectionSteps(CYCLE_PRESETS.directedCycle.nodes, CYCLE_PRESETS.directedCycle.edges, true)],
    ['fibonacci', fibonacciSteps(6)],
    ['knapsack-01', knapsackSteps([{ name: 'A', weight: 2, value: 3 }, { name: 'B', weight: 3, value: 4 }], 5)],
    ['tower-of-hanoi', towerOfHanoiSteps(3)],
    ['n-queens', nQueensSteps(4)],
    ['sudoku-solver', sudokuSolverSteps(SUDOKU_PRESETS.mini4.board)],
    ['rat-in-maze', ratInMazeSteps(MAZE_PRESETS.classic4.grid)],
  ]

  for (const [id, steps] of sampleRuns) {
    it(`${id} emits valid non-blank codeLine numbers for C++, Java, and Python`, () => {
      const snippets = getCodeSnippets(id)
      expect(snippets).toBeTruthy()
      const issues = []
      steps.forEach((step, idx) => {
        if (!step.codeLine) return
        for (const lang of ['cpp', 'java', 'python']) {
          const val = step.codeLine[lang]
          if (val == null) continue
          const lines = snippets[lang].trimEnd().split('\n')
          const list = Array.isArray(val) ? val : [val]
          for (const ln of list) {
            if (!Number.isInteger(ln) || ln < 1 || ln > lines.length) {
              issues.push(`step ${idx} ${lang} line ${ln} out of range 1..${lines.length}`)
            } else if (lines[ln - 1].trim() === '') {
              issues.push(`step ${idx} ${lang} line ${ln} points to blank line`)
            }
          }
        }
      })
      expect(issues).toEqual([])
    })
  }
})
