import { SEARCHING_ALGORITHMS } from '../algorithms/searching'
import { SORTING_ALGORITHMS } from '../algorithms/sorting'
import BstVisualizer from './BstVisualizer'
import ComplexityCard from './ComplexityCard'
import LinkedListVisualizer from './LinkedListVisualizer'
import SearchingVisualizer from './SearchingVisualizer'
import SortingVisualizer from './SortingVisualizer'
import StackQueueVisualizer from './StackQueueVisualizer'

function MainStage({ algorithm, onSelectAlgorithm }) {
  if (!algorithm) {
    return null
  }

  const isSortingReady = Object.hasOwn(SORTING_ALGORITHMS, algorithm.id)
  const isSearchingReady = Object.hasOwn(SEARCHING_ALGORITHMS, algorithm.id)
  const isStackOrQueue = algorithm.id === 'stack' || algorithm.id === 'queue'
  const isLinkedList = algorithm.id === 'linked-list'
  const isBst = algorithm.id === 'bst'
  const isReady =
    isSortingReady || isSearchingReady || isStackOrQueue || isLinkedList || isBst

  return (
    <main className="flex-1 p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-4xl space-y-6">
        <section className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-slate-900">
          <p className="text-xs font-semibold uppercase tracking-wider text-teal-700 dark:text-teal-400">
            {algorithm.categoryLabel}
          </p>
          <h1 className="mt-1 text-2xl font-semibold text-slate-900 dark:text-slate-100">
            {algorithm.name}
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            {algorithm.description}
          </p>
        </section>

        {isSortingReady && (
          <>
            <SortingVisualizer
              algorithmId={algorithm.id}
              onSelectAlgorithm={onSelectAlgorithm}
            />
            <ComplexityCard complexity={algorithm.complexity} />
          </>
        )}

        {isSearchingReady && (
          <>
            <SearchingVisualizer
              algorithmId={algorithm.id}
              onSelectAlgorithm={onSelectAlgorithm}
            />
            <ComplexityCard complexity={algorithm.complexity} />
          </>
        )}

        {isStackOrQueue && (
          <>
            <StackQueueVisualizer key={algorithm.id} mode={algorithm.id} />
            <ComplexityCard complexity={algorithm.complexity} />
          </>
        )}

        {isLinkedList && (
          <>
            <LinkedListVisualizer />
            <ComplexityCard complexity={algorithm.complexity} />
          </>
        )}

        {isBst && (
          <>
            <BstVisualizer />
            <ComplexityCard complexity={algorithm.complexity} />
          </>
        )}

        {!isReady && (
          <section className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center sm:p-12 dark:border-slate-700 dark:bg-slate-900">
            <div className="mx-auto max-w-md space-y-3">
              <span className="inline-block rounded-md bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                Visualization Canvas
              </span>
              <h2 className="text-lg font-medium text-slate-900 dark:text-slate-100">
                Ready for {algorithm.name}
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-400">
                Graph BFS &amp; DFS are coming up next on Day 11!
              </p>
            </div>
          </section>
        )}
      </div>
    </main>
  )
}

export default MainStage
