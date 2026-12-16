const LEGEND_ITEMS = [
  { label: 'Node', colorClass: 'bg-slate-200 border border-slate-400 dark:bg-slate-800 dark:border-slate-600' },
  { label: 'Traversing', colorClass: 'bg-amber-500 dark:bg-amber-400' },
  { label: 'Inserted / Found', colorClass: 'bg-teal-600 dark:bg-teal-500' },
  { label: 'Deleting', colorClass: 'bg-rose-600 dark:bg-rose-500' },
]

function getNodeStyle(index, step) {
  if (step.targetIndex === index) {
    if (step.highlightRole === 'deleting') {
      return 'border-rose-600 bg-rose-100 text-rose-950 dark:border-rose-400 dark:bg-rose-900/50 dark:text-rose-100'
    }
    return 'border-teal-600 bg-teal-100 text-teal-950 dark:border-teal-400 dark:bg-teal-900/50 dark:text-teal-100'
  }
  if (step.currentIndex === index) {
    return 'border-amber-500 bg-amber-100 text-amber-950 dark:border-amber-400 dark:bg-amber-900/50 dark:text-amber-100'
  }
  if (step.visitedIndices.includes(index)) {
    return 'border-slate-300 bg-slate-50 text-slate-600 opacity-75 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400'
  }
  return 'border-slate-300 bg-slate-100 text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100'
}

function getPointerBadge(index, step) {
  if (step.targetIndex === index) {
    if (step.highlightRole === 'inserting') return 'new'
    if (step.highlightRole === 'found') return 'found'
    if (step.highlightRole === 'deleting') return 'delete'
  }
  if (step.currentIndex === index) return 'curr'
  return null
}

function LinkedListView({ step, stepIndex, totalSteps }) {
  if (!step) {
    return null
  }

  const isError = step.highlightRole === 'error'
  const nodes = step.nodes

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
          <span>Length: {nodes.length}</span>
          <span>
            Step {stepIndex + 1} / {totalSteps}
          </span>
        </div>
      </div>

      <div className="flex min-h-[190px] flex-1 flex-col overflow-y-auto rounded-xl border border-slate-200 bg-white p-3 sm:p-4 lg:min-h-0 dark:border-slate-800 dark:bg-slate-900">
        <div className="mb-3 flex shrink-0 flex-wrap items-center gap-3 text-xs text-slate-600 dark:text-slate-300">
          {LEGEND_ITEMS.map((item) => (
            <div key={item.label} className="flex items-center gap-1.5">
              <span className={`inline-block h-2.5 w-2.5 rounded-sm ${item.colorClass}`} />
              <span>{item.label}</span>
            </div>
          ))}
        </div>

        <div className="flex min-h-32 flex-1 flex-wrap content-center items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950">
          {nodes.length === 0 ? (
            <div className="flex w-full items-center justify-center gap-2 font-mono text-sm text-slate-500 dark:text-slate-400">
              <span className="rounded bg-slate-200 px-2 py-0.5 text-xs font-semibold uppercase text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                head
              </span>
              <span>-&gt;</span>
              <span className="rounded border border-dashed border-slate-300 px-2.5 py-1 dark:border-slate-700">
                null
              </span>
            </div>
          ) : (
            <>
              {nodes.map((node, index) => {
                const isHead = index === 0
                const isTail = index === nodes.length - 1
                const pointer = getPointerBadge(index, step)

                return (
                  <div key={node.id} className="flex items-center gap-2">
                    <div className="flex flex-col items-center gap-1">
                      <span className="min-h-4 text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                        {isHead && isTail
                          ? 'Head / Tail'
                          : isHead
                            ? 'Head'
                            : isTail
                              ? 'Tail'
                              : `#${index}`}
                      </span>

                      <div
                        className={`flex overflow-hidden rounded-lg border-2 font-mono text-sm font-semibold transition-colors duration-150 ${getNodeStyle(
                          index,
                          step
                        )}`}
                      >
                        <span className="px-3 py-2">{node.value}</span>
                        <span className="border-l border-current/25 px-2 py-2 text-[11px] font-normal opacity-75">
                          next
                        </span>
                      </div>

                      <div className="min-h-5">
                        {pointer && (
                          <span className="rounded bg-slate-200 px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase text-slate-800 dark:bg-slate-700 dark:text-slate-100">
                            {pointer}
                          </span>
                        )}
                      </div>
                    </div>

                    <span
                      aria-hidden="true"
                      className="font-mono text-sm text-slate-400 dark:text-slate-500"
                    >
                      -&gt;
                    </span>
                  </div>
                )
              })}

              <span className="rounded border border-dashed border-slate-300 px-2.5 py-1.5 font-mono text-xs text-slate-500 dark:border-slate-700 dark:text-slate-400">
                null
              </span>
            </>
          )}
        </div>
      </div>
    </div>
  )
}

export default LinkedListView
