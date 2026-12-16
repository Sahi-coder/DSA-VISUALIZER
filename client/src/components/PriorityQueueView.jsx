function itemCardClass(index, activeIndices, highlightRole) {
  const isActive = activeIndices.includes(index)
  if (isActive) {
    if (highlightRole === 'entering') {
      return 'border-2 border-teal-700 bg-teal-100 text-teal-950 dark:border-teal-400 dark:bg-teal-900/80 dark:text-teal-100'
    }
    if (highlightRole === 'peeking') {
      return 'border-2 border-amber-700 bg-amber-100 text-amber-950 dark:border-amber-400 dark:bg-amber-900/80 dark:text-amber-100'
    }
    if (highlightRole === 'leaving') {
      return 'border-2 border-rose-700 bg-rose-100 text-rose-950 dark:border-rose-400 dark:bg-rose-900/80 dark:text-rose-100'
    }
  }
  return 'border border-slate-300 bg-white text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100'
}

function PriorityQueueView({ step = null, stepIndex = 0, totalSteps = 1 }) {
  if (!step) return null

  const activeSet = step.activeIndices ?? []

  return (
    <div className="flex min-h-[190px] flex-1 flex-col overflow-y-auto rounded-xl border border-slate-200 bg-white p-3 sm:p-4 lg:min-h-0 dark:border-slate-800 dark:bg-slate-900">
      <div className="mb-3 flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-2 dark:border-slate-800">
        <p className="text-sm font-medium text-slate-800 dark:text-slate-200">
          {step.description}
        </p>

        <div className="flex flex-wrap items-center gap-2">
          {step.output && (
            <span className="rounded-md bg-teal-100 px-2.5 py-1 font-mono text-xs font-semibold text-teal-900 dark:bg-teal-900/60 dark:text-teal-200">
              Served: {step.output.label} (p={step.output.priority})
            </span>
          )}
          <span className="rounded-md bg-slate-100 px-2.5 py-1 font-mono text-xs font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-200">
            Step {stepIndex + 1} / {Math.max(1, totalSteps)}
          </span>
        </div>
      </div>

      <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-950">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600 dark:text-slate-400">
          <span className="font-semibold uppercase tracking-wider">
            Heap-Backed Priority Array ({step.mode === 'max' ? 'Max-Priority Root' : 'Min-Priority Root'})
          </span>
          <span className="font-mono">parent = floor((i - 1) / 2)</span>
        </div>

        {step.items.length === 0 ? (
          <p className="font-mono text-xs text-slate-600 dark:text-slate-400">
            [Priority Queue is empty]
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 md:grid-cols-3">
            {step.items.map((item, idx) => (
              <div
                key={`${item.seq}-${idx}`}
                className={`flex items-center justify-between rounded-lg px-3 py-2.5 ${itemCardClass(
                  idx,
                  activeSet,
                  step.highlightRole
                )}`}
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="font-mono text-[11px] text-slate-600 dark:text-slate-300">
                      [{idx}]
                    </span>
                    {idx === 0 && (
                      <span className="rounded bg-teal-700 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-white">
                        NEXT
                      </span>
                    )}
                  </div>
                  <p className="truncate font-medium text-sm">{item.label}</p>
                </div>
                <span className="ml-2 shrink-0 rounded-md border border-slate-200 bg-slate-50 px-2 py-1 font-mono text-xs font-bold text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100">
                  p={item.priority}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default PriorityQueueView
