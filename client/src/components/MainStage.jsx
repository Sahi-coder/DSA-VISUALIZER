import { useCallback, useState } from 'react'
import { SEARCHING_ALGORITHMS } from '../algorithms/searching'
import { SORTING_ALGORITHMS } from '../algorithms/sorting'
import { getCodeSnippets } from '../data/codeSnippets'
import { useAuth } from '../hooks/useAuth'
import ArrayVisualizer from './ArrayVisualizer'
import BellmanFordVisualizer from './BellmanFordVisualizer'
import BstVisualizer from './BstVisualizer'
import CircularLinkedListVisualizer from './CircularLinkedListVisualizer'
import CircularQueueVisualizer from './CircularQueueVisualizer'
import CodeTabs from './CodeTabs'
import ComplexityCard from './ComplexityCard'
import CycleDetectionVisualizer from './CycleDetectionVisualizer'
import DequeVisualizer from './DequeVisualizer'
import DijkstraVisualizer from './DijkstraVisualizer'
import DisjointSetVisualizer from './DisjointSetVisualizer'
import DoublyLinkedListVisualizer from './DoublyLinkedListVisualizer'
import FibonacciVisualizer from './FibonacciVisualizer'
import FloydWarshallVisualizer from './FloydWarshallVisualizer'
import GraphVisualizer from './GraphVisualizer'
import HashTableVisualizer from './HashTableVisualizer'
import HeapVisualizer from './HeapVisualizer'
import KnapsackVisualizer from './KnapsackVisualizer'
import LinkedListVisualizer from './LinkedListVisualizer'
import MstVisualizer from './MstVisualizer'
import NQueensVisualizer from './NQueensVisualizer'
import PriorityQueueVisualizer from './PriorityQueueVisualizer'
import RatInMazeVisualizer from './RatInMazeVisualizer'
import SearchingVisualizer from './SearchingVisualizer'
import SortingVisualizer from './SortingVisualizer'
import StackQueueVisualizer from './StackQueueVisualizer'
import SudokuVisualizer from './SudokuVisualizer'
import TopologicalSortVisualizer from './TopologicalSortVisualizer'
import TowerOfHanoiVisualizer from './TowerOfHanoiVisualizer'
import TreeTraversalsVisualizer from './TreeTraversalsVisualizer'

function MainStage({
  algorithm,
  onSelectAlgorithm,
  onOpenAuth,
  isLearned,
  isSavingProgress,
  progressError,
  onToggleLearned,
}) {
  const { isAuthenticated } = useAuth()
  const [codeLineState, setCodeLineState] = useState({
    algorithmId: null,
    codeLine: null,
  })

  const handleCodeLineChange = useCallback(
    (codeLine) => {
      setCodeLineState({ algorithmId: algorithm?.id ?? null, codeLine })
    },
    [algorithm?.id]
  )

  if (!algorithm) {
    return null
  }

  const activeCodeLine =
    codeLineState.algorithmId === algorithm.id ? codeLineState.codeLine : null
  const codeSnippets = getCodeSnippets(algorithm.id)

  const isSortingReady = Object.hasOwn(SORTING_ALGORITHMS, algorithm.id)
  const isSearchingReady = Object.hasOwn(SEARCHING_ALGORITHMS, algorithm.id)
  const isArrayOps = algorithm.id === 'array-operations'
  const isStackOrQueue = algorithm.id === 'stack' || algorithm.id === 'queue'
  const isCircularQueue = algorithm.id === 'circular-queue'
  const isDeque = algorithm.id === 'deque'
  const isPriorityQueue = algorithm.id === 'priority-queue'
  const isLinkedList = algorithm.id === 'linked-list'
  const isDoublyLinkedList = algorithm.id === 'doubly-linked-list'
  const isCircularLinkedList = algorithm.id === 'circular-linked-list'
  const isHashTable = algorithm.id === 'hash-table'
  const isBst = algorithm.id === 'bst'
  const isTreeTraversals = algorithm.id === 'tree-traversals'
  const isBinaryHeap = algorithm.id === 'binary-heap'
  const isGraph = algorithm.id === 'graph-traversal'
  const isDijkstra = algorithm.id === 'dijkstra'
  const isBellmanFord = algorithm.id === 'bellman-ford'
  const isFloydWarshall = algorithm.id === 'floyd-warshall'
  const isPrimMst = algorithm.id === 'prim-mst'
  const isKruskalMst = algorithm.id === 'kruskal-mst'
  const isDisjointSet = algorithm.id === 'disjoint-set'
  const isTopologicalSort = algorithm.id === 'topological-sort'
  const isCycleDetection = algorithm.id === 'cycle-detection'
  const isFibonacci = algorithm.id === 'fibonacci'
  const isKnapsack = algorithm.id === 'knapsack-01'
  const isTowerOfHanoi = algorithm.id === 'tower-of-hanoi'
  const isNQueens = algorithm.id === 'n-queens'
  const isSudoku = algorithm.id === 'sudoku-solver'
  const isRatInMaze = algorithm.id === 'rat-in-maze'

  return (
    <main id="main-content" className="min-w-0 flex-1 p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-4xl space-y-6">
        <section className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-wider text-teal-700 dark:text-teal-400">
                {algorithm.categoryLabel}
              </p>
              <h1 className="mt-1 text-2xl font-semibold text-slate-900 dark:text-slate-100">
                {algorithm.name}
              </h1>
              <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                {algorithm.description}
              </p>
            </div>

            {isAuthenticated ? (
              <button
                type="button"
                onClick={onToggleLearned}
                disabled={isSavingProgress}
                aria-pressed={isLearned}
                className={`shrink-0 rounded-lg px-3.5 py-2 text-xs font-medium transition-colors sm:text-sm ${
                  isLearned
                    ? 'bg-teal-700 text-white hover:bg-teal-800 dark:bg-teal-700 dark:hover:bg-teal-800'
                    : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                {isSavingProgress
                  ? 'Saving...'
                  : isLearned
                    ? 'Learned'
                    : 'Mark as Learned'}
              </button>
            ) : (
              <button
                type="button"
                onClick={() => onOpenAuth('login')}
                className="shrink-0 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
              >
                Log in to track progress
              </button>
            )}
          </div>

          {progressError && (
            <p className="mt-3 text-xs font-medium text-rose-700 dark:text-rose-400">
              {progressError}
            </p>
          )}
        </section>

        {isSortingReady && (
          <>
            <SortingVisualizer
              algorithmId={algorithm.id}
              onSelectAlgorithm={onSelectAlgorithm}
              onOpenAuth={onOpenAuth}
              onCodeLineChange={handleCodeLineChange}
            />
            <ComplexityCard complexity={algorithm.complexity} />
            <CodeTabs
              key={`code-${algorithm.id}`}
              snippets={codeSnippets}
              activeCodeLine={activeCodeLine}
            />
          </>
        )}

        {isSearchingReady && (
          <>
            <SearchingVisualizer
              algorithmId={algorithm.id}
              onSelectAlgorithm={onSelectAlgorithm}
              onOpenAuth={onOpenAuth}
              onCodeLineChange={handleCodeLineChange}
            />
            <ComplexityCard complexity={algorithm.complexity} />
            <CodeTabs
              key={`code-${algorithm.id}`}
              snippets={codeSnippets}
              activeCodeLine={activeCodeLine}
            />
          </>
        )}

        {isArrayOps && (
          <>
            <ArrayVisualizer
              onOpenAuth={onOpenAuth}
              onCodeLineChange={handleCodeLineChange}
            />
            <ComplexityCard complexity={algorithm.complexity} />
            <CodeTabs
              key={`code-${algorithm.id}`}
              snippets={codeSnippets}
              activeCodeLine={activeCodeLine}
            />
          </>
        )}

        {isStackOrQueue && (
          <>
            <StackQueueVisualizer
              key={algorithm.id}
              mode={algorithm.id}
              onOpenAuth={onOpenAuth}
              onCodeLineChange={handleCodeLineChange}
            />
            <ComplexityCard complexity={algorithm.complexity} />
            <CodeTabs
              key={`code-${algorithm.id}`}
              snippets={codeSnippets}
              activeCodeLine={activeCodeLine}
            />
          </>
        )}

        {isCircularQueue && (
          <>
            <CircularQueueVisualizer
              onOpenAuth={onOpenAuth}
              onCodeLineChange={handleCodeLineChange}
            />
            <ComplexityCard complexity={algorithm.complexity} />
            <CodeTabs
              key={`code-${algorithm.id}`}
              snippets={codeSnippets}
              activeCodeLine={activeCodeLine}
            />
          </>
        )}

        {isLinkedList && (
          <>
            <LinkedListVisualizer
              onOpenAuth={onOpenAuth}
              onCodeLineChange={handleCodeLineChange}
            />
            <ComplexityCard complexity={algorithm.complexity} />
            <CodeTabs
              key={`code-${algorithm.id}`}
              snippets={codeSnippets}
              activeCodeLine={activeCodeLine}
            />
          </>
        )}

        {isHashTable && (
          <>
            <HashTableVisualizer
              onOpenAuth={onOpenAuth}
              onCodeLineChange={handleCodeLineChange}
            />
            <ComplexityCard complexity={algorithm.complexity} />
            <CodeTabs
              key={`code-${algorithm.id}`}
              snippets={codeSnippets}
              activeCodeLine={activeCodeLine}
            />
          </>
        )}

        {isBst && (
          <>
            <BstVisualizer
              onOpenAuth={onOpenAuth}
              onCodeLineChange={handleCodeLineChange}
            />
            <ComplexityCard complexity={algorithm.complexity} />
            <CodeTabs
              key={`code-${algorithm.id}`}
              snippets={codeSnippets}
              activeCodeLine={activeCodeLine}
            />
          </>
        )}

        {isBinaryHeap && (
          <>
            <HeapVisualizer
              onOpenAuth={onOpenAuth}
              onCodeLineChange={handleCodeLineChange}
            />
            <ComplexityCard complexity={algorithm.complexity} />
            <CodeTabs
              key={`code-${algorithm.id}`}
              snippets={codeSnippets}
              activeCodeLine={activeCodeLine}
            />
          </>
        )}

        {isGraph && (
          <>
            <GraphVisualizer
              onOpenAuth={onOpenAuth}
              onCodeLineChange={handleCodeLineChange}
            />
            <ComplexityCard complexity={algorithm.complexity} />
            <CodeTabs
              key={`code-${algorithm.id}`}
              snippets={codeSnippets}
              activeCodeLine={activeCodeLine}
            />
          </>
        )}

        {isDijkstra && (
          <>
            <DijkstraVisualizer
              onOpenAuth={onOpenAuth}
              onCodeLineChange={handleCodeLineChange}
            />
            <ComplexityCard complexity={algorithm.complexity} />
            <CodeTabs
              key={`code-${algorithm.id}`}
              snippets={codeSnippets}
              activeCodeLine={activeCodeLine}
            />
          </>
        )}

        {isFibonacci && (
          <>
            <FibonacciVisualizer
              onOpenAuth={onOpenAuth}
              onCodeLineChange={handleCodeLineChange}
            />
            <ComplexityCard complexity={algorithm.complexity} />
            <CodeTabs
              key={`code-${algorithm.id}`}
              snippets={codeSnippets}
              activeCodeLine={activeCodeLine}
            />
          </>
        )}

        {isKnapsack && (
          <>
            <KnapsackVisualizer
              onOpenAuth={onOpenAuth}
              onCodeLineChange={handleCodeLineChange}
            />
            <ComplexityCard complexity={algorithm.complexity} />
            <CodeTabs
              key={`code-${algorithm.id}`}
              snippets={codeSnippets}
              activeCodeLine={activeCodeLine}
            />
          </>
        )}

        {isDeque && (
          <>
            <DequeVisualizer
              onOpenAuth={onOpenAuth}
              onCodeLineChange={handleCodeLineChange}
            />
            <ComplexityCard complexity={algorithm.complexity} />
            <CodeTabs
              key={`code-${algorithm.id}`}
              snippets={codeSnippets}
              activeCodeLine={activeCodeLine}
            />
          </>
        )}

        {isPriorityQueue && (
          <>
            <PriorityQueueVisualizer
              onOpenAuth={onOpenAuth}
              onCodeLineChange={handleCodeLineChange}
            />
            <ComplexityCard complexity={algorithm.complexity} />
            <CodeTabs
              key={`code-${algorithm.id}`}
              snippets={codeSnippets}
              activeCodeLine={activeCodeLine}
            />
          </>
        )}

        {isDoublyLinkedList && (
          <>
            <DoublyLinkedListVisualizer
              onOpenAuth={onOpenAuth}
              onCodeLineChange={handleCodeLineChange}
            />
            <ComplexityCard complexity={algorithm.complexity} />
            <CodeTabs
              key={`code-${algorithm.id}`}
              snippets={codeSnippets}
              activeCodeLine={activeCodeLine}
            />
          </>
        )}

        {isCircularLinkedList && (
          <>
            <CircularLinkedListVisualizer
              onOpenAuth={onOpenAuth}
              onCodeLineChange={handleCodeLineChange}
            />
            <ComplexityCard complexity={algorithm.complexity} />
            <CodeTabs
              key={`code-${algorithm.id}`}
              snippets={codeSnippets}
              activeCodeLine={activeCodeLine}
            />
          </>
        )}

        {isTreeTraversals && (
          <>
            <TreeTraversalsVisualizer
              onOpenAuth={onOpenAuth}
              onCodeLineChange={handleCodeLineChange}
            />
            <ComplexityCard complexity={algorithm.complexity} />
            <CodeTabs
              key={`code-${algorithm.id}`}
              snippets={codeSnippets}
              activeCodeLine={activeCodeLine}
            />
          </>
        )}

        {isTowerOfHanoi && (
          <>
            <TowerOfHanoiVisualizer
              onOpenAuth={onOpenAuth}
              onCodeLineChange={handleCodeLineChange}
            />
            <ComplexityCard complexity={algorithm.complexity} />
            <CodeTabs
              key={`code-${algorithm.id}`}
              snippets={codeSnippets}
              activeCodeLine={activeCodeLine}
            />
          </>
        )}

        {isNQueens && (
          <>
            <NQueensVisualizer
              onOpenAuth={onOpenAuth}
              onCodeLineChange={handleCodeLineChange}
            />
            <ComplexityCard complexity={algorithm.complexity} />
            <CodeTabs
              key={`code-${algorithm.id}`}
              snippets={codeSnippets}
              activeCodeLine={activeCodeLine}
            />
          </>
        )}

        {isSudoku && (
          <>
            <SudokuVisualizer
              onOpenAuth={onOpenAuth}
              onCodeLineChange={handleCodeLineChange}
            />
            <ComplexityCard complexity={algorithm.complexity} />
            <CodeTabs
              key={`code-${algorithm.id}`}
              snippets={codeSnippets}
              activeCodeLine={activeCodeLine}
            />
          </>
        )}

        {isRatInMaze && (
          <>
            <RatInMazeVisualizer
              onOpenAuth={onOpenAuth}
              onCodeLineChange={handleCodeLineChange}
            />
            <ComplexityCard complexity={algorithm.complexity} />
            <CodeTabs
              key={`code-${algorithm.id}`}
              snippets={codeSnippets}
              activeCodeLine={activeCodeLine}
            />
          </>
        )}

        {isBellmanFord && (
          <>
            <BellmanFordVisualizer
              onOpenAuth={onOpenAuth}
              onCodeLineChange={handleCodeLineChange}
            />
            <ComplexityCard complexity={algorithm.complexity} />
            <CodeTabs
              key={`code-${algorithm.id}`}
              snippets={codeSnippets}
              activeCodeLine={activeCodeLine}
            />
          </>
        )}

        {isFloydWarshall && (
          <>
            <FloydWarshallVisualizer
              onOpenAuth={onOpenAuth}
              onCodeLineChange={handleCodeLineChange}
            />
            <ComplexityCard complexity={algorithm.complexity} />
            <CodeTabs
              key={`code-${algorithm.id}`}
              snippets={codeSnippets}
              activeCodeLine={activeCodeLine}
            />
          </>
        )}

        {(isPrimMst || isKruskalMst) && (
          <>
            <MstVisualizer
              key={algorithm.id}
              algorithmId={algorithm.id}
              mode={isKruskalMst ? 'kruskal' : 'prim'}
              onOpenAuth={onOpenAuth}
              onCodeLineChange={handleCodeLineChange}
            />
            <ComplexityCard complexity={algorithm.complexity} />
            <CodeTabs
              key={`code-${algorithm.id}`}
              snippets={codeSnippets}
              activeCodeLine={activeCodeLine}
            />
          </>
        )}

        {isDisjointSet && (
          <>
            <DisjointSetVisualizer
              onOpenAuth={onOpenAuth}
              onCodeLineChange={handleCodeLineChange}
            />
            <ComplexityCard complexity={algorithm.complexity} />
            <CodeTabs
              key={`code-${algorithm.id}`}
              snippets={codeSnippets}
              activeCodeLine={activeCodeLine}
            />
          </>
        )}

        {isTopologicalSort && (
          <>
            <TopologicalSortVisualizer
              onOpenAuth={onOpenAuth}
              onCodeLineChange={handleCodeLineChange}
            />
            <ComplexityCard complexity={algorithm.complexity} />
            <CodeTabs
              key={`code-${algorithm.id}`}
              snippets={codeSnippets}
              activeCodeLine={activeCodeLine}
            />
          </>
        )}

        {isCycleDetection && (
          <>
            <CycleDetectionVisualizer
              onOpenAuth={onOpenAuth}
              onCodeLineChange={handleCodeLineChange}
            />
            <ComplexityCard complexity={algorithm.complexity} />
            <CodeTabs
              key={`code-${algorithm.id}`}
              snippets={codeSnippets}
              activeCodeLine={activeCodeLine}
            />
          </>
        )}
      </div>
    </main>
  )
}

export default MainStage
