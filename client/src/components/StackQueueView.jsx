const ROLE_STYLES = {
  entering:
    'border-teal-600 bg-teal-100 text-teal-950 dark:border-teal-400 dark:bg-teal-900/50 dark:text-teal-100',
  peeking:
    'border-amber-500 bg-amber-100 text-amber-950 dark:border-amber-400 dark:bg-amber-900/50 dark:text-amber-100',
  leaving:
    'border-rose-600 bg-rose-100 text-rose-950 dark:border-rose-400 dark:bg-rose-900/50 dark:text-rose-100',
  neutral:
    'border-slate-300 bg-slate-100 text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100',
}

const LEGEND_ITEMS = [
  { label: 'Default', colorClass: 'bg-slate-200 border border-slate-400 dark:bg-slate-800 dark:border-slate-600' },
  { label: 'Added', colorClass: 'bg-teal-600 dark:bg-teal-500' },
  { label: 'Peeking', colorClass: 'bg-amber-500 dark:bg-amber-400' },
  { label: 'Removing', colorClass: 'bg-rose-600 dark:bg-rose-500' },
]

function getBoxStyle(index, step) {
  if (step.activeIndex === index) {
    return ROLE_STYLES[step.highlightRole] ?? ROLE_STYLES.neutral
  }
  return ROLE_STYLES.neutral
}

function StackQueueView({ mode, step, stepIndex, totalSteps }) {
  if (!step) {
    return null
  }

  const isStack = mode === 'stack'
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
          {step.output !== null && (
            <span className="rounded bg-teal-100 px-2 py-0.5 font-mono text-teal-800 dark:bg-teal-900/50 dark:text-teal-300">
              Output: {step.output}
            </span>
          )}
          <span>Size: {items.length}</span>
          <span>
            Step {stepIndex + 1} / {totalSteps}
          </span>
        </div>
      </div>

      <div className="flex min-h-[200px] flex-1 flex-col overflow-y-auto rounded-xl border border-slate-200 bg-white p-3 sm:p-4 lg:min-h-0 dark:border-slate-800 dark:bg-slate-900">
        <div className="mb-3 flex shrink-0 flex-wrap items-center gap-3 text-xs text-slate-600 dark:text-slate-300">
          {LEGEND_ITEMS.map((item) => (
            <div key={item.label} className="flex items-center gap-1.5">
              <span className={`inline-block h-2.5 w-2.5 rounded-sm ${item.colorClass}`} />
              <span>{item.label}</span>
            </div>
          ))}
        </div>

        {isStack ? (
          <div className="flex flex-1 flex-col items-center justify-center">
            <span className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Top (Push / Pop here)
            </span>
            <div className="flex min-h-56 w-full max-w-xs flex-col-reverse justify-start gap-2 rounded-b-xl border-x-2 border-b-2 border-slate-300 bg-slate-50 p-3 dark:border-slate-700 dark:bg-slate-950">
              {items.length === 0 ? (
                <div className="flex flex-1 items-center justify-center text-sm text-slate-400 dark:text-slate-500">
                  Stack is empty
                </div>
              ) : (
                items.map((value, index) => {
                  const isTop = index === items.length - 1
                  return (
                    <div
                      key={`${index}-${value}`}
                      className={`flex items-center justify-between rounded-lg border-2 px-4 py-2.5 font-mono text-sm font-semibold transition-colors duration-150 ${getBoxStyle(
                        index,
                        step
                      )}`}
                    >
                      <span>{value}</span>
                      <span className="text-[11px] font-sans uppercase tracking-wider opacity-75">
                        {isTop ? 'Top' : `Idx ${index}`}
                      </span>
                    </div>
                  )
                })
              )}
            </div>
            <span className="mt-2 text-xs font-medium text-slate-500 dark:text-slate-400">
              Bottom
            </span>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              <span>Front (Dequeue here)</span>
              <span>Rear (Enqueue here)</span>
            </div>

            <div className="flex min-h-28 flex-wrap items-center gap-2 rounded-xl border-y-2 border-slate-300 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-950">
              {items.length === 0 ? (
                <div className="flex w-full items-center justify-center py-4 text-sm text-slate-400 dark:text-slate-500">
                  Queue is empty
                </div>
              ) : (
                items.map((value, index) => {
                  const isFront = index === 0
                  const isRear = index === items.length - 1
                  return (
                    <div key={`${index}-${value}`} className="flex items-center gap-2">
                      <div className="flex flex-col items-center gap-1">
                        <div
                          className={`flex h-14 min-w-16 items-center justify-center rounded-lg border-2 px-3 font-mono text-base font-semibold transition-colors duration-150 ${getBoxStyle(
                            index,
                            step
                          )}`}
                        >
                          {value}
                        </div>
                        <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                          {isFront && isRear
                            ? 'Front / Rear'
                            : isFront
                              ? 'Front'
                              : isRear
                                ? 'Rear'
                                : `#${index}`}
                        </span>
                      </div>
                      {!isRear && (
                        <span
                          aria-hidden="true"
                          className="pb-4 text-sm text-slate-400 dark:text-slate-600"
                        >
                          -&gt;
                        </span>
                      )}
                    </div>
                  )
                })
              )}
            </div>

            <p className="text-xs text-slate-600 dark:text-slate-400">
              Implementation note: This array-backed visualizer shifts remaining items on dequeue (
              <span className="font-mono font-semibold text-slate-800 dark:text-slate-200">O(n)</span>
              ), while Enqueue and Front stay{' '}
              <span className="font-mono font-semibold text-slate-800 dark:text-slate-200">O(1)</span>.
            </p>
          </div>
        )}
      </div>
    </div>
  )
}

export default StackQueueView
