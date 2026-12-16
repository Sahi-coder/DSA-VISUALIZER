const ROLE_STYLES = {
  entering:
    'border-teal-600 bg-teal-100 text-teal-950 dark:border-teal-400 dark:bg-teal-900/50 dark:text-teal-100',
  peeking:
    'border-amber-500 bg-amber-100 text-amber-950 dark:border-amber-400 dark:bg-amber-900/50 dark:text-amber-100',
  shifting:
    'border-indigo-600 bg-indigo-100 text-indigo-950 dark:border-indigo-400 dark:bg-indigo-900/50 dark:text-indigo-100',
  leaving:
    'border-rose-600 bg-rose-100 text-rose-950 dark:border-rose-400 dark:bg-rose-900/50 dark:text-rose-100',
  visited:
    'border-emerald-600 bg-emerald-50 text-emerald-950 dark:border-emerald-500 dark:bg-emerald-950/60 dark:text-emerald-100',
  neutral:
    'border-slate-300 bg-slate-100 text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100',
}

const LEGEND_ITEMS = [
  { label: 'Default', colorClass: 'bg-slate-200 border border-slate-400 dark:bg-slate-800 dark:border-slate-600' },
  { label: 'Inserted / Updated', colorClass: 'bg-teal-600 dark:bg-teal-500' },
  { label: 'Shifting', colorClass: 'bg-indigo-600 dark:bg-indigo-400' },
  { label: 'Traversing / Accessing', colorClass: 'bg-amber-500 dark:bg-amber-400' },
  { label: 'Removing', colorClass: 'bg-rose-600 dark:bg-rose-500' },
]

function getCellStyle(index, value, step) {
  if (value === null) {
    return 'border-dashed border-slate-400 bg-white text-slate-500 dark:border-slate-600 dark:bg-slate-950 dark:text-slate-400'
  }
  if (step.activeIndex === index) {
    return ROLE_STYLES[step.highlightRole] ?? ROLE_STYLES.neutral
  }
  if (step.visitedIndices?.includes(index)) {
    return ROLE_STYLES.visited
  }
  return ROLE_STYLES.neutral
}

function ArrayView({ step, stepIndex, totalSteps }) {
  if (!step) {
    return null
  }

  const items = step.items
  const isError = step.highlightRole === 'error'

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-2">
      <div
        className={`flex shrink-0 flex-wrap items-center justify-between gap-2 rounded-xl border px-3 py-2 ${
          isError
            ? 'border-rose-300 bg-rose-50 dark:border-rose-800 dark:bg-rose-950/50'
            : 'border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900'
        }`}
      >
        <p
          className={`text-sm font-medium ${
            isError
              ? 'text-rose-800 dark:text-rose-200'
              : 'text-slate-800 dark:text-slate-200'
          }`}
        >
          {step.description}
        </p>

        <div className="flex flex-wrap items-center gap-3 text-xs font-medium text-slate-600 dark:text-slate-400">
          {step.output !== null && step.output !== undefined && (
            <span className="rounded bg-teal-100 px-2 py-0.5 font-mono text-teal-800 dark:bg-teal-900/50 dark:text-teal-300">
              Output: {step.output}
            </span>
          )}
          <span>Length: {items.length}</span>
          <span>
            Step {stepIndex + 1} / {totalSteps}
          </span>
        </div>
      </div>

      <div className="flex min-h-[180px] flex-1 flex-col overflow-y-auto rounded-xl border border-slate-200 bg-white p-3 sm:p-4 lg:min-h-0 dark:border-slate-800 dark:bg-slate-900">
        <div className="mb-3 flex shrink-0 flex-wrap items-center gap-3 text-xs text-slate-600 dark:text-slate-300">
          {LEGEND_ITEMS.map((item) => (
            <div key={item.label} className="flex items-center gap-1.5">
              <span className={`inline-block h-2.5 w-2.5 rounded-sm ${item.colorClass}`} />
              <span>{item.label}</span>
            </div>
          ))}
        </div>

        <div className="flex min-h-28 flex-1 flex-wrap content-center items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950">
          {items.length === 0 ? (
            <div className="flex w-full items-center justify-center py-4 text-sm text-slate-500 dark:text-slate-400">
              Array is empty
            </div>
          ) : (
            items.map((value, index) => (
              <div key={index} className="flex flex-col items-center gap-1">
                <div
                  className={`flex h-14 min-w-16 items-center justify-center rounded-lg border-2 px-3 font-mono text-base font-semibold transition-colors duration-150 ${getCellStyle(
                    index,
                    value,
                    step
                  )}`}
                >
                  {value === null ? 'gap' : value}
                </div>
                <span className="font-mono text-[11px] font-medium text-slate-600 dark:text-slate-400">
                  [{index}]
                </span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  )
}

export default ArrayView
