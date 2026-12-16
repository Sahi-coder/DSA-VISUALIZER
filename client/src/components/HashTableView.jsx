import { TOMBSTONE } from '../algorithms/hashing/hashTable'

const LEGEND_ITEMS = [
  { label: 'Default / Occupied', colorClass: 'bg-slate-200 border border-slate-400 dark:bg-slate-800 dark:border-slate-600' },
  { label: 'Probing / Checking', colorClass: 'bg-amber-500 dark:bg-amber-400' },
  { label: 'Inserted / Found', colorClass: 'bg-teal-600 dark:bg-teal-500' },
  { label: 'Deleting', colorClass: 'bg-rose-600 dark:bg-rose-500' },
]

function getRoleStyle(role) {
  if (role === 'entering') {
    return 'border-teal-600 bg-teal-100 text-teal-950 dark:border-teal-400 dark:bg-teal-900/50 dark:text-teal-100'
  }
  if (role === 'peeking') {
    return 'border-amber-500 bg-amber-100 text-amber-950 dark:border-amber-400 dark:bg-amber-900/50 dark:text-amber-100'
  }
  if (role === 'leaving') {
    return 'border-rose-600 bg-rose-100 text-rose-950 dark:border-rose-400 dark:bg-rose-900/50 dark:text-rose-100'
  }
  return 'border-slate-300 bg-slate-100 text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100'
}

function HashTableView({ step, stepIndex, totalSteps }) {
  if (!step) {
    return null
  }

  const { size, strategy, buckets, slots } = step.state
  const isError = step.highlightRole === 'error'
  const storedCount =
    strategy === 'chaining'
      ? buckets.reduce((sum, b) => sum + b.length, 0)
      : slots.filter((v) => v !== null && v !== TOMBSTONE).length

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
          {step.hashIndex !== null && (
            <span className="rounded bg-slate-100 px-2 py-0.5 font-mono text-slate-800 dark:bg-slate-800 dark:text-slate-200">
              hash = [{step.hashIndex}]
            </span>
          )}
          {step.output !== null && step.output !== undefined && (
            <span className="rounded bg-teal-100 px-2 py-0.5 font-mono text-teal-800 dark:bg-teal-900/50 dark:text-teal-300">
              Output: {step.output}
            </span>
          )}
          <span>
            Items: {storedCount} (Load {(storedCount / size).toFixed(2)})
          </span>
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

        {strategy === 'chaining' ? (
          <div className="flex-1 space-y-2 overflow-y-auto rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-950">
            {buckets.map((bucket, idx) => {
              const isSlotActive = step.activeSlot === idx
              const slotHighlight =
                isSlotActive && step.activeChainPos === null
                  ? getRoleStyle(step.highlightRole)
                  : 'border-slate-300 bg-white text-slate-800 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200'

              return (
                <div key={idx} className="flex flex-wrap items-center gap-2">
                  <div
                    className={`flex h-10 w-14 shrink-0 items-center justify-center rounded-lg border-2 font-mono text-xs font-semibold ${slotHighlight}`}
                  >
                    [{idx}]
                  </div>
                  <span aria-hidden="true" className="text-xs text-slate-500 dark:text-slate-400">
                    -&gt;
                  </span>
                  {bucket.length === 0 ? (
                    <span className="font-mono text-xs text-slate-500 dark:text-slate-400">
                      null
                    </span>
                  ) : (
                    <div className="flex flex-wrap items-center gap-2">
                      {bucket.map((val, pos) => {
                        const isNodeActive = isSlotActive && step.activeChainPos === pos
                        const nodeStyle = isNodeActive
                          ? getRoleStyle(step.highlightRole)
                          : 'border-slate-300 bg-slate-100 text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100'
                        return (
                          <div key={`${idx}-${pos}-${val}`} className="flex items-center gap-2">
                            <span
                              className={`flex h-10 min-w-12 items-center justify-center rounded-lg border-2 px-3 font-mono text-sm font-semibold ${nodeStyle}`}
                            >
                              {val}
                            </span>
                            <span aria-hidden="true" className="text-xs text-slate-500 dark:text-slate-400">
                              -&gt;
                            </span>
                          </div>
                        )
                      })}
                      <span className="font-mono text-xs text-slate-500 dark:text-slate-400">
                        null
                      </span>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        ) : (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950">
              {slots.map((cell, idx) => {
                const isSlotActive = step.activeSlot === idx
                const isTomb = cell === TOMBSTONE
                const isEmpty = cell === null
                let boxClass
                if (isSlotActive) {
                  boxClass = getRoleStyle(step.highlightRole)
                } else if (isTomb) {
                  boxClass =
                    'border-dashed border-amber-500 bg-amber-50 text-amber-900 dark:border-amber-400 dark:bg-amber-950/40 dark:text-amber-200'
                } else if (isEmpty) {
                  boxClass =
                    'border-dashed border-slate-300 bg-white text-slate-500 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-400'
                } else {
                  boxClass =
                    'border-slate-300 bg-slate-100 text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100'
                }

                return (
                  <div key={idx} className="flex flex-col items-center gap-1">
                    <div
                      className={`flex h-14 min-w-16 items-center justify-center rounded-lg border-2 px-3 font-mono text-sm font-semibold transition-colors duration-150 ${boxClass}`}
                    >
                      {isEmpty ? '—' : isTomb ? 'DEL' : cell}
                    </div>
                    <span className="font-mono text-[11px] font-medium text-slate-600 dark:text-slate-400">
                      [{idx}]
                    </span>
                  </div>
                )
              })}
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Notice <span className="font-mono font-semibold">DEL</span> tombstones mark deleted slots so later keys placed by linear probing stay reachable during search.
            </p>
          </div>
        )}
      </div>
    </div>
  )
}

export default HashTableView
