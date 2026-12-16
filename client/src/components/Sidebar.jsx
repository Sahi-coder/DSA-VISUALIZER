import { ALGORITHM_CATEGORIES } from '../data/algorithms'

function Sidebar({ selectedId, onSelect, isOpen, onClose }) {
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
        className={`fixed inset-y-0 left-0 top-14 z-20 w-64 shrink-0 overflow-y-auto border-r border-slate-200 bg-white p-4 transition-transform duration-150 md:static md:top-0 md:block md:translate-x-0 dark:border-slate-800 dark:bg-slate-900 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <nav className="space-y-6">
          {ALGORITHM_CATEGORIES.map((category) => (
            <div key={category.id}>
              <h2 className="px-2.5 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {category.label}
              </h2>
              <ul className="mt-2 space-y-1">
                {category.items.map((item) => {
                  const isActive = item.id === selectedId
                  return (
                    <li key={item.id}>
                      <button
                        type="button"
                        onClick={() => handlePick(item.id)}
                        aria-current={isActive ? 'page' : undefined}
                        className={`w-full rounded-lg px-2.5 py-2 text-left text-sm font-medium transition-colors ${
                          isActive
                            ? 'bg-teal-50 text-teal-800 border border-teal-200 dark:bg-slate-800 dark:text-teal-300 dark:border-teal-700'
                            : 'text-slate-700 hover:bg-slate-100 border border-transparent dark:text-slate-300 dark:hover:bg-slate-800/70'
                        }`}
                      >
                        {item.name}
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
