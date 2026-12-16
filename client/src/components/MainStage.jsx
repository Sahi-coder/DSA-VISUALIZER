import { useCallback, useEffect, useRef, useState } from 'react'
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
import VisualizerPopup from './VisualizerPopup'

const DEFAULT_SPLIT_PCT = 60
const MIN_SPLIT_PCT = 32
const MAX_SPLIT_PCT = 76

function clampSplitPct(pct) {
  return Math.min(MAX_SPLIT_PCT, Math.max(MIN_SPLIT_PCT, pct))
}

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
  const [prevAlgoId, setPrevAlgoId] = useState(algorithm?.id ?? null)
  const [codeLineState, setCodeLineState] = useState({
    algorithmId: null,
    codeLine: null,
  })
  const [mobileTab, setMobileTab] = useState('visual')
  const [detailsOpen, setDetailsOpen] = useState(false)
  const [savedInputsOpen, setSavedInputsOpen] = useState(false)
  const [splitPct, setSplitPct] = useState(DEFAULT_SPLIT_PCT)
  const [isDraggingSplit, setIsDraggingSplit] = useState(false)
  const splitContainerRef = useRef(null)

  useEffect(() => {
    if (!isDraggingSplit) return undefined

    function handlePointerMove(event) {
      const container = splitContainerRef.current
      if (!container) return
      const rect = container.getBoundingClientRect()
      if (!rect.width) return
      const rawPct = ((event.clientX - rect.left) / rect.width) * 100
      setSplitPct(Math.round(clampSplitPct(rawPct) * 10) / 10)
    }

    function handlePointerUp() {
      setIsDraggingSplit(false)
    }

    window.addEventListener('pointermove', handlePointerMove)
    window.addEventListener('pointerup', handlePointerUp)
    window.addEventListener('pointercancel', handlePointerUp)
    return () => {
      window.removeEventListener('pointermove', handlePointerMove)
      window.removeEventListener('pointerup', handlePointerUp)
      window.removeEventListener('pointercancel', handlePointerUp)
    }
  }, [isDraggingSplit])

  function handleSeparatorKeyDown(event) {
    if (event.key === 'ArrowLeft') {
      event.preventDefault()
      setSplitPct((prev) => clampSplitPct(prev - 4))
    } else if (event.key === 'ArrowRight') {
      event.preventDefault()
      setSplitPct((prev) => clampSplitPct(prev + 4))
    } else if (event.key === 'Home') {
      event.preventDefault()
      setSplitPct(DEFAULT_SPLIT_PCT)
    }
  }

  if ((algorithm?.id ?? null) !== prevAlgoId) {
    setPrevAlgoId(algorithm?.id ?? null)
    setMobileTab('visual')
    setDetailsOpen(false)
    setSavedInputsOpen(false)
  }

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

  const sharedProps = {
    onOpenAuth,
    onCodeLineChange: handleCodeLineChange,
    savedInputsOpen,
    onCloseSavedInputs: () => setSavedInputsOpen(false),
  }

  function renderVisualizer() {
    if (isSortingReady) {
      return (
        <SortingVisualizer
          compact
          algorithmId={algorithm.id}
          onSelectAlgorithm={onSelectAlgorithm}
          {...sharedProps}
        />
      )
    }
    if (isSearchingReady) {
      return (
        <SearchingVisualizer
          compact
          algorithmId={algorithm.id}
          onSelectAlgorithm={onSelectAlgorithm}
          {...sharedProps}
        />
      )
    }

    switch (algorithm.id) {
      case 'array-operations':
        return <ArrayVisualizer {...sharedProps} />
      case 'stack':
      case 'queue':
        return <StackQueueVisualizer key={algorithm.id} mode={algorithm.id} {...sharedProps} />
      case 'circular-queue':
        return <CircularQueueVisualizer {...sharedProps} />
      case 'deque':
        return <DequeVisualizer {...sharedProps} />
      case 'priority-queue':
        return <PriorityQueueVisualizer {...sharedProps} />
      case 'linked-list':
        return <LinkedListVisualizer {...sharedProps} />
      case 'doubly-linked-list':
        return <DoublyLinkedListVisualizer {...sharedProps} />
      case 'circular-linked-list':
        return <CircularLinkedListVisualizer {...sharedProps} />
      case 'hash-table':
        return <HashTableVisualizer {...sharedProps} />
      case 'bst':
        return <BstVisualizer {...sharedProps} />
      case 'tree-traversals':
        return <TreeTraversalsVisualizer {...sharedProps} />
      case 'binary-heap':
        return <HeapVisualizer {...sharedProps} />
      case 'graph-traversal':
        return <GraphVisualizer {...sharedProps} />
      case 'dijkstra':
        return <DijkstraVisualizer {...sharedProps} />
      case 'bellman-ford':
        return <BellmanFordVisualizer {...sharedProps} />
      case 'floyd-warshall':
        return <FloydWarshallVisualizer {...sharedProps} />
      case 'prim-mst':
      case 'kruskal-mst':
        return (
          <MstVisualizer
            key={algorithm.id}
            algorithmId={algorithm.id}
            mode={algorithm.id === 'kruskal-mst' ? 'kruskal' : 'prim'}
            {...sharedProps}
          />
        )
      case 'disjoint-set':
        return <DisjointSetVisualizer {...sharedProps} />
      case 'topological-sort':
        return <TopologicalSortVisualizer {...sharedProps} />
      case 'cycle-detection':
        return <CycleDetectionVisualizer {...sharedProps} />
      case 'fibonacci':
        return <FibonacciVisualizer {...sharedProps} />
      case 'knapsack-01':
        return <KnapsackVisualizer {...sharedProps} />
      case 'tower-of-hanoi':
        return <TowerOfHanoiVisualizer {...sharedProps} />
      case 'n-queens':
        return <NQueensVisualizer {...sharedProps} />
      case 'sudoku-solver':
        return <SudokuVisualizer {...sharedProps} />
      case 'rat-in-maze':
        return <RatInMazeVisualizer {...sharedProps} />
      default:
        return null
    }
  }

  const selectorEntries = isSortingReady
    ? Object.entries(SORTING_ALGORITHMS)
    : isSearchingReady
      ? Object.entries(SEARCHING_ALGORITHMS)
      : null

  return (
    <main
      id="main-content"
      className="flex min-w-0 flex-1 flex-col p-2.5 sm:p-3 lg:min-h-0 lg:overflow-hidden"
    >
      <div className="flex flex-1 flex-col gap-2.5 lg:min-h-0">
        <section className="shrink-0 rounded-xl border border-slate-200 bg-white px-3 py-2 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2 sm:gap-2.5">
              <span className="rounded bg-teal-50 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-teal-800 dark:bg-slate-800 dark:text-teal-300">
                {algorithm.categoryLabel}
              </span>
              <h1 className="text-base font-semibold text-slate-900 sm:text-lg dark:text-slate-100">
                {algorithm.name}
              </h1>
              {selectorEntries && (
                <label className="flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-400">
                  <span className="sr-only sm:not-sr-only">Algorithm</span>
                  <select
                    aria-label="Algorithm selector"
                    value={algorithm.id}
                    onChange={(event) => onSelectAlgorithm(event.target.value)}
                    className="rounded-lg border border-slate-300 bg-slate-50 px-2 py-1 text-xs font-medium text-slate-800 focus:border-teal-700 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:focus:border-teal-500"
                  >
                    {selectorEntries.map(([id, entry]) => (
                      <option key={id} value={id}>
                        {entry.label}
                      </option>
                    ))}
                  </select>
                </label>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
              <button
                type="button"
                onClick={() => setDetailsOpen(true)}
                aria-haspopup="dialog"
                className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
              >
                Info &amp; Complexity
              </button>
              <button
                type="button"
                onClick={() => setSavedInputsOpen(true)}
                aria-haspopup="dialog"
                className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
              >
                Saved Inputs
              </button>
              {isAuthenticated ? (
                <button
                  type="button"
                  onClick={onToggleLearned}
                  disabled={isSavingProgress}
                  aria-pressed={isLearned}
                  className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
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
                  className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
                >
                  Log in to track progress
                </button>
              )}
            </div>
          </div>

          {progressError && (
            <p className="mt-1.5 text-xs font-medium text-rose-700 dark:text-rose-400">
              {progressError}
            </p>
          )}
        </section>

        <div
          role="tablist"
          aria-label="Visualizer panels"
          className="grid shrink-0 grid-cols-2 gap-1.5 rounded-xl border border-slate-200 bg-white p-1 lg:hidden dark:border-slate-800 dark:bg-slate-900"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mobileTab === 'visual'}
            onClick={() => setMobileTab('visual')}
            className={`rounded-lg py-1.5 text-xs font-semibold transition-colors ${
              mobileTab === 'visual'
                ? 'bg-teal-700 text-white dark:bg-teal-700 dark:hover:bg-teal-800'
                : 'text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
            }`}
          >
            Visual
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mobileTab === 'code'}
            onClick={() => setMobileTab('code')}
            className={`rounded-lg py-1.5 text-xs font-semibold transition-colors ${
              mobileTab === 'code'
                ? 'bg-teal-700 text-white dark:bg-teal-700 dark:hover:bg-teal-800'
                : 'text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
            }`}
          >
            Code
          </button>
        </div>

        <div
          ref={splitContainerRef}
          style={{ '--split-left': `${splitPct}%` }}
          className={`flex flex-1 flex-col gap-2.5 lg:min-h-0 lg:flex-row lg:gap-0 ${
            isDraggingSplit ? 'select-none' : ''
          }`}
        >
          <div
            className={`min-w-0 flex-col lg:flex lg:min-h-0 lg:flex-none lg:w-[calc(var(--split-left)-6px)] ${
              mobileTab === 'visual' ? 'flex' : 'hidden'
            }`}
          >
            {renderVisualizer()}
          </div>

          <div
            role="separator"
            tabIndex={0}
            aria-orientation="vertical"
            aria-label="Resize visualization and code panels"
            aria-valuemin={MIN_SPLIT_PCT}
            aria-valuemax={MAX_SPLIT_PCT}
            aria-valuenow={Math.round(splitPct)}
            title="Drag to resize panels (double-click to reset)"
            onPointerDown={(event) => {
              event.preventDefault()
              setIsDraggingSplit(true)
            }}
            onDoubleClick={() => setSplitPct(DEFAULT_SPLIT_PCT)}
            onKeyDown={handleSeparatorKeyDown}
            className="group hidden w-3 shrink-0 cursor-col-resize touch-none select-none items-center justify-center focus:outline-none lg:flex"
          >
            <div
              className={`h-12 w-1 rounded-full transition-colors ${
                isDraggingSplit
                  ? 'bg-teal-700 dark:bg-teal-400'
                  : 'bg-slate-300 group-hover:bg-teal-600 group-focus-visible:bg-teal-700 dark:bg-slate-700 dark:group-hover:bg-teal-400 dark:group-focus-visible:bg-teal-400'
              }`}
            />
          </div>

          <div
            className={`min-w-0 flex-col lg:flex lg:min-h-0 lg:flex-1 ${
              mobileTab === 'code' ? 'flex' : 'hidden'
            }`}
          >
            <CodeTabs
              fillHeight
              key={`code-${algorithm.id}`}
              snippets={codeSnippets}
              activeCodeLine={activeCodeLine}
            />
          </div>
        </div>
      </div>

      {detailsOpen && (
        <VisualizerPopup
          title={`${algorithm.name} — Overview & Complexity`}
          onClose={() => setDetailsOpen(false)}
        >
          <div className="space-y-4">
            <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">
              {algorithm.description}
            </p>
            <ComplexityCard complexity={algorithm.complexity} />
          </div>
        </VisualizerPopup>
      )}
    </main>
  )
}

export default MainStage
