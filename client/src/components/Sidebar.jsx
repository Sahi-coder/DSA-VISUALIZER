import { useEffect, useState } from 'react'
import { ALGORITHM_CATEGORIES, TOTAL_ALGORITHM_COUNT } from '../data/algorithms'
import { useAuth } from '../hooks/useAuth'

function Sidebar({
  selectedId,
  onSelect,
  isOpen,
  onClose,
  completedIds,
  completedCount,
}) {
  const { isAuthenticated } = useAuth()
  const [searchQuery, setSearchQuery] = useState('')
  const [collapsedIds, setCollapsedIds] = useState(() => new Set())

  const percent =
    TOTAL_ALGORITHM_COUNT > 0
      ? Math.round((completedCount / TOTAL_ALGORITHM_COUNT) * 100)
      : 0

  useEffect(() => {
    if (!isOpen) return undefined
    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        onClose()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, onClose])

  function handlePick(id) {
    onSelect(id)
    onClose()
  }

  function toggleCategory(categoryId) {
    setCollapsedIds((prev) => {
      const next = new Set(prev)
      if (next.has(categoryId)) {
        next.delete(categoryId)
      } else {
        next.add(categoryId)
      }
      return next
    })
  }

  const normalizedQuery = searchQuery.trim().toLowerCase()
  const isSearching = normalizedQuery.length > 0

  const filteredCategories = ALGORITHM_CATEGORIES.map((category) => {
    if (!isSearching) return category
    const categoryMatches = category.label.toLowerCase().includes(normalizedQuery)
    const matchingItems = categoryMatches
      ? category.items
      : category.items.filter(
          (item) =>
            item.name.toLowerCase().includes(normalizedQuery) ||
            item.id.toLowerCase().includes(normalizedQuery)
        )
    return { ...category, items: matchingItems }
  }).filter((category) => category.items.length > 0)

  return (
    <>
      {isOpen && (
        <div
          onClick={onClose}
          aria-hidden="true"
          className="fixed inset-0 z-20 bg-slate-900/40 md:hidden"
        />
      )}

      <aside
        aria-label="Algorithms and Data Structures"
        className={`fixed inset-y-0 left-0 top-14 z-20 w-64 shrink-0 overflow-y-auto border-r border-slate-200 bg-white p-4 transition-transform duration-150 md:visible md:static md:top-0 md:block md:translate-x-0 dark:border-slate-800 dark:bg-slate-900 ${
          isOpen ? 'visible translate-x-0' : 'invisible -translate-x-full'
        }`}
      >
        {isAuthenticated && (
          <div className="mb-4 rounded-lg border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-950">
            <div className="flex items-center justify-between text-xs font-medium text-slate-700 dark:text-slate-300">
              <span>Learning Progress</span>
              <span className="font-mono">
                {completedCount}/{TOTAL_ALGORITHM_COUNT}
              </span>
            </div>
            <div
              role="progressbar"
              aria-valuenow={percent}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="Topics learned"
              className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800"
            >
              <div
                style={{ width: `${percent}%` }}
                className="h-full bg-teal-600 transition-all duration-200 dark:bg-teal-500"
              />
            </div>
          </div>
        )}

        <div className="mb-4">
          <label htmlFor="topic-search" className="sr-only">
            Search topics
          </label>
          <div className="relative flex items-center">
            <input
              id="topic-search"
              type="text"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="Search topics..."
              aria-label="Search topics"
              className="w-full rounded-lg border border-slate-300 bg-slate-50 py-1.5 pl-3 pr-14 text-sm text-slate-900 placeholder:text-slate-500 focus:border-teal-700 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:placeholder:text-slate-400 dark:focus:border-teal-500 dark:focus:bg-slate-950"
            />
            {isSearching && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear topic search"
                className="absolute right-1.5 rounded px-1.5 py-0.5 text-xs font-medium text-slate-600 hover:bg-slate-200 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-slate-100"
              >
                Clear
              </button>
            )}
          </div>
        </div>

        {filteredCategories.length === 0 ? (
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-center dark:border-slate-800 dark:bg-slate-950">
            <p className="text-xs text-slate-600 dark:text-slate-400">
              No topics match &ldquo;{searchQuery.trim()}&rdquo;.
            </p>
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="mt-2 rounded-md border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              Reset filter
            </button>
          </div>
        ) : (
          <nav className="space-y-4">
            {filteredCategories.map((category) => {
              const isExpanded = isSearching || !collapsedIds.has(category.id)
              const listId = `sidebar-category-${category.id}`
              return (
                <div key={category.id}>
                  <button
                    type="button"
                    onClick={() => toggleCategory(category.id)}
                    aria-expanded={isExpanded}
                    aria-controls={listId}
                    disabled={isSearching}
                    className="flex w-full items-center justify-between rounded-md px-2.5 py-1.5 text-left text-xs font-semibold uppercase tracking-wider text-slate-600 hover:bg-slate-100 hover:text-slate-900 disabled:hover:bg-transparent dark:text-slate-400 dark:hover:bg-slate-800/70 dark:hover:text-slate-200"
                  >
                    <span>
                      {category.label}{' '}
                      <span className="font-mono text-[11px] font-normal">
                        ({category.items.length})
                      </span>
                    </span>
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 20 20"
                      fill="currentColor"
                      className={`h-4 w-4 transition-transform duration-150 ${
                        isExpanded ? 'rotate-0' : '-rotate-90'
                      }`}
                    >
                      <path
                        fillRule="evenodd"
                        d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z"
                        clipRule="evenodd"
                      />
                    </svg>
                  </button>

                  {isExpanded && (
                    <ul id={listId} className="mt-1.5 space-y-1">
                      {category.items.map((item) => {
                        const isActive = item.id === selectedId
                        const isDone = completedIds?.has(item.id)
                        return (
                          <li key={item.id}>
                            <button
                              type="button"
                              onClick={() => handlePick(item.id)}
                              aria-current={isActive ? 'page' : undefined}
                              className={`flex w-full items-center justify-between gap-2 rounded-lg border px-2.5 py-2 text-left text-sm font-medium transition-colors ${
                                isActive
                                  ? 'border-teal-200 bg-teal-50 text-teal-800 dark:border-teal-700 dark:bg-slate-800 dark:text-teal-300'
                                  : 'border-transparent text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800/70'
                              }`}
                            >
                              <span>{item.name}</span>
                              {isDone && (
                                <span className="rounded bg-teal-100 px-1.5 py-0.5 text-[10px] font-semibold uppercase text-teal-800 dark:bg-teal-900/50 dark:text-teal-300">
                                  Done
                                </span>
                              )}
                            </button>
                          </li>
                        )
                      })}
                    </ul>
                  )}
                </div>
              )
            })}
          </nav>
        )}
      </aside>
    </>
  )
}

export default Sidebar
