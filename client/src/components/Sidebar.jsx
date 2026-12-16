import { useEffect } from 'react'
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
          <div className="mb-5 rounded-lg border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-950">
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

        <nav className="space-y-6">
          {ALGORITHM_CATEGORIES.map((category) => (
            <div key={category.id}>
              <h2 className="px-2.5 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {category.label}
              </h2>
              <ul className="mt-2 space-y-1">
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
            </div>
          ))}
        </nav>
      </aside>
    </>
  )
}

export default Sidebar
