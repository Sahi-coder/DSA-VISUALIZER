function nodeCardStyle(index, step) {
  if (step.targetIndex === index) {
    if (step.highlightRole === 'deleting') {
      return 'border-2 border-rose-700 bg-rose-100 text-rose-950 dark:border-rose-400 dark:bg-rose-900/80 dark:text-rose-100'
    }
    return 'border-2 border-teal-700 bg-teal-100 text-teal-950 dark:border-teal-400 dark:bg-teal-900/80 dark:text-teal-100'
  }
  if (step.currentIndex === index) {
    return 'border-2 border-amber-700 bg-amber-100 text-amber-950 dark:border-amber-400 dark:bg-amber-900/80 dark:text-amber-100'
  }
  if (step.visitedIndices?.includes(index)) {
    return 'border border-slate-300 bg-slate-50 text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'
  }
  return 'border border-slate-300 bg-white text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100'
}

function DoublyLinkedListView({ step = null, stepIndex = 0, totalSteps = 1 }) {
  if (!step) return null
  const nodes = step.nodes ?? []

  return (
    <div className="flex min-h-[190px] flex-1 flex-col overflow-y-auto rounded-xl border border-slate-200 bg-white p-3 sm:p-4 lg:min-h-0 dark:border-slate-800 dark:bg-slate-900">
      <div className="mb-3 flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-2 dark:border-slate-800">
        <p className="text-sm font-medium text-slate-800 dark:text-slate-200">
          {step.description}
        </p>
        <div className="flex flex-wrap items-center gap-2">
          {step.direction === 'backward' && (
            <span className="rounded-md bg-sky-100 px-2.5 py-1 font-mono text-xs font-semibold text-sky-900 dark:bg-sky-900/60 dark:text-sky-200">
              Reverse (.prev)
            </span>
          )}
          <span className="rounded-md bg-slate-100 px-2.5 py-1 font-mono text-xs font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-200">
            Length: {nodes.length} | Step {stepIndex + 1} / {Math.max(1, totalSteps)}
          </span>
        </div>
      </div>

      <div className="flex min-h-36 flex-wrap items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950">
        {nodes.length === 0 ? (
          <p className="font-mono text-sm text-slate-600 dark:text-slate-400">
            head = null, tail = null (empty doubly linked list)
          </p>
        ) : (
          <>
            <span className="font-mono text-xs font-semibold text-slate-600 dark:text-slate-400">
              null ←
            </span>
            {nodes.map((node, idx) => (
              <div key={node.id} className="flex items-center gap-2">
                <div
                  className={`flex flex-col items-center rounded-lg px-3 py-2 font-mono ${nodeCardStyle(
                    idx,
                    step
                  )}`}
                >
                  <div className="mb-1 flex gap-1">
                    {idx === 0 && (
                      <span className="rounded bg-teal-700 px-1.5 py-0.5 text-[10px] font-semibold text-white">
                        HEAD
                      </span>
                    )}
                    {idx === nodes.length - 1 && (
                      <span className="rounded bg-sky-700 px-1.5 py-0.5 text-[10px] font-semibold text-white">
                        TAIL
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-2 text-xs">
                    <span className="text-slate-600 dark:text-slate-300">prev</span>
                    <span className="rounded border border-slate-300 bg-white/80 px-2 py-0.5 text-sm font-bold text-slate-900 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100">
                      {node.value}
                    </span>
                    <span className="text-slate-600 dark:text-slate-300">next</span>
                  </div>
                </div>
                {idx < nodes.length - 1 && (
                  <span className="font-mono text-sm font-bold text-slate-600 dark:text-slate-300">
                    ⇄
                  </span>
                )}
              </div>
            ))}
            <span className="font-mono text-xs font-semibold text-slate-600 dark:text-slate-400">
              → null
            </span>
          </>
        )}
      </div>
    </div>
  )
}

export default DoublyLinkedListView
