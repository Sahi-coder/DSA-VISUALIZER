const DISK_COLORS = [
  'bg-teal-700 text-white border-teal-800 dark:bg-teal-700 dark:border-teal-500',
  'bg-sky-700 text-white border-sky-800 dark:bg-sky-700 dark:border-sky-500',
  'bg-amber-700 text-white border-amber-800 dark:bg-amber-700 dark:border-amber-500',
  'bg-indigo-700 text-white border-indigo-800 dark:bg-indigo-700 dark:border-indigo-500',
  'bg-slate-700 text-white border-slate-800 dark:bg-slate-600 dark:border-slate-500',
  'bg-emerald-700 text-white border-emerald-800 dark:bg-emerald-700 dark:border-emerald-500',
]

function TowerOfHanoiView({ step = null, stepIndex = 0, totalSteps = 1 }) {
  if (!step) return null
  const maxWidthPercent = 90
  const minWidthPercent = 30
  const totalTargetMoves = step.n > 0 ? 2 ** step.n - 1 : 0

  return (
    <div className="flex min-h-[210px] flex-1 flex-col overflow-y-auto rounded-xl border border-slate-200 bg-white p-3 lg:min-h-0 dark:border-slate-800 dark:bg-slate-900">
      <div className="mb-2 flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-2 dark:border-slate-800">
        <p className="text-sm font-medium text-slate-800 dark:text-slate-200">
          {step.description}
        </p>

        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-md bg-teal-100 px-2 py-0.5 font-mono text-xs font-semibold text-teal-900 dark:bg-teal-900/60 dark:text-teal-200">
            Moves: {step.moveCount} / {totalTargetMoves}
          </span>
          <span className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-xs font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-200">
            Step {stepIndex + 1} / {Math.max(1, totalSteps)}
          </span>
        </div>
      </div>

      <div className="grid flex-1 grid-cols-1 gap-3 rounded-lg border border-slate-200 bg-slate-50 p-3 sm:grid-cols-3 lg:min-h-0 dark:border-slate-800 dark:bg-slate-950">
        {['A', 'B', 'C'].map((pegId) => {
          const stack = step.pegs?.[pegId] ?? []
          const isSource = step.fromPeg === pegId
          const isDest = step.toPeg === pegId
          const topDisk = stack[stack.length - 1]
          const displayDisks = [...stack].reverse()

          return (
            <div
              key={pegId}
              className={`flex flex-col items-center justify-between rounded-lg border p-3 ${
                isDest
                  ? 'border-teal-700 bg-teal-50/70 dark:border-teal-400 dark:bg-teal-950/30'
                  : isSource
                    ? 'border-amber-700 bg-amber-50/70 dark:border-amber-400 dark:bg-amber-950/20'
                    : 'border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900'
              }`}
            >
              <div className="flex min-h-[11rem] w-full flex-col items-center justify-end gap-1.5 pb-2">
                {displayDisks.length === 0 ? (
                  <span className="font-mono text-xs text-slate-600 dark:text-slate-400">
                    Empty
                  </span>
                ) : (
                  displayDisks.map((disk) => {
                    const widthPct =
                      step.n <= 1
                        ? 65
                        : minWidthPercent +
                          ((disk - 1) / (step.n - 1)) * (maxWidthPercent - minWidthPercent)
                    const colorClass = DISK_COLORS[(disk - 1) % DISK_COLORS.length]
                    const isMoved = isDest && step.movingDisk === disk && topDisk === disk
                    return (
                      <div
                        key={disk}
                        style={{ width: `${widthPct}%` }}
                        className={`flex h-6 items-center justify-center rounded border font-mono text-xs font-bold ${colorClass} ${
                          isMoved ? 'ring-2 ring-slate-900 dark:ring-white' : ''
                        }`}
                      >
                        {disk}
                      </div>
                    )
                  })
                )}
              </div>

              <div className="w-full border-t-4 border-slate-400 pt-2 text-center font-mono text-xs font-semibold text-slate-700 dark:border-slate-600 dark:text-slate-200">
                Peg {pegId}
                {pegId === 'A' ? ' (Start)' : pegId === 'C' ? ' (Goal)' : ' (Aux)'}
              </div>
            </div>
          )
        })}
      </div>

      <div className="mt-2.5 shrink-0 rounded-lg border border-slate-200 bg-slate-50 p-2.5 dark:border-slate-800 dark:bg-slate-950">
        <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400">
          Recursion Call Stack
        </h3>
        {(step.callStack ?? []).length === 0 ? (
          <p className="font-mono text-xs text-slate-600 dark:text-slate-400">
            Idle (no active frames)
          </p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {step.callStack.map((frame, idx) => (
              <span
                key={`${frame}-${idx}`}
                className="rounded-md border border-sky-300 bg-sky-100 px-2.5 py-1 font-mono text-xs font-semibold text-sky-900 dark:border-sky-800 dark:bg-sky-900/50 dark:text-sky-100"
              >
                {frame}
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default TowerOfHanoiView
