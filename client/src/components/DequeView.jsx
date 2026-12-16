import { dequeLogicalOrder } from '../algorithms/linear/deque'

function slotStyle(index, value, step) {
  if (step.activeIndex === index) {
    if (step.highlightRole === 'entering') {
      return 'border-2 border-teal-700 bg-teal-100 text-teal-950 dark:border-teal-400 dark:bg-teal-900/80 dark:text-teal-100'
    }
    if (step.highlightRole === 'peeking') {
      return 'border-2 border-amber-700 bg-amber-100 text-amber-950 dark:border-amber-400 dark:bg-amber-900/80 dark:text-amber-100'
    }
    if (step.highlightRole === 'leaving') {
      return 'border-2 border-rose-700 bg-rose-100 text-rose-950 dark:border-rose-400 dark:bg-rose-900/80 dark:text-rose-100'
    }
  }
  if (value === null) {
    return 'border border-dashed border-slate-300 bg-white text-slate-600 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-400'
  }
  return 'border border-slate-300 bg-slate-100 text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100'
}

function DequeView({ step = null, stepIndex = 0, totalSteps = 1 }) {
  if (!step) return null

  const { slots, front, rear, count, capacity } = step.state
  const logical = dequeLogicalOrder(step.state)

  return (
    <div className="flex min-h-[190px] flex-1 flex-col overflow-y-auto rounded-xl border border-slate-200 bg-white p-3 sm:p-4 lg:min-h-0 dark:border-slate-800 dark:bg-slate-900">
      <div className="mb-3 flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-2 dark:border-slate-800">
        <p className="text-sm font-medium text-slate-800 dark:text-slate-200">
          {step.description}
        </p>

        <div className="flex flex-wrap items-center gap-2">
          {step.output !== null && step.output !== undefined && (
            <span className="rounded-md bg-teal-100 px-2.5 py-1 font-mono text-xs font-semibold text-teal-900 dark:bg-teal-900/60 dark:text-teal-200">
              Output: {step.output}
            </span>
          )}
          <span className="rounded-md bg-slate-100 px-2.5 py-1 font-mono text-xs font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-200">
            Step {stepIndex + 1} / {Math.max(1, totalSteps)}
          </span>
        </div>
      </div>

      <div className="mb-4 rounded-lg border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-950">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600 dark:text-slate-400">
          <span className="font-semibold uppercase tracking-wider">
            Logical Order (Front to Back)
          </span>
          <span className="font-mono">
            size={count}/{capacity} | front={front} | rear={rear}
          </span>
        </div>

        {logical.length === 0 ? (
          <p className="font-mono text-xs text-slate-600 dark:text-slate-400">[Empty Deque]</p>
        ) : (
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded bg-teal-100 px-2 py-0.5 font-mono text-[11px] font-semibold text-teal-900 dark:bg-teal-900/60 dark:text-teal-200">
              FRONT
            </span>
            {logical.map((val, idx) => (
              <span
                key={`${idx}-${val}`}
                className="rounded-md border border-slate-300 bg-white px-3 py-1 font-mono text-sm font-semibold text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              >
                {val}
              </span>
            ))}
            <span className="rounded bg-sky-100 px-2 py-0.5 font-mono text-[11px] font-semibold text-sky-900 dark:bg-sky-900/60 dark:text-sky-200">
              BACK
            </span>
          </div>
        )}
      </div>

      <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-950">
        <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400">
          Circular Buffer Array Slots (O(1) Both Ends)
        </p>
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
          {slots.map((val, idx) => {
            const isFront = count > 0 && front === idx
            const isRear = count > 0 && rear === idx
            return (
              <div
                key={idx}
                className={`flex flex-col items-center rounded-lg px-2 py-2.5 font-mono ${slotStyle(
                  idx,
                  val,
                  step
                )}`}
              >
                <span className="text-[11px] text-slate-600 dark:text-slate-300">[{idx}]</span>
                <span className="mt-0.5 text-base font-bold">{val === null ? '—' : val}</span>
                <div className="mt-1 flex min-h-[1.1rem] gap-1">
                  {isFront && (
                    <span className="rounded bg-teal-700 px-1.5 py-0.5 text-[10px] font-semibold text-white">
                      F
                    </span>
                  )}
                  {isRear && (
                    <span className="rounded bg-sky-700 px-1.5 py-0.5 text-[10px] font-semibold text-white">
                      R
                    </span>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}

export default DequeView
