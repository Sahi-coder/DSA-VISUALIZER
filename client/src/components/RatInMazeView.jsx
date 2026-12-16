function RatInMazeView({ step = null, stepIndex = 0, totalSteps = 1, onToggleCell }) {
  if (!step) return null
  const { n, grid, path, deadEnds, activeCell, backtracks } = step

  const pathSet = new Set((path ?? []).map(([r, c]) => `${r},${c}`))
  const deadSet = new Set((deadEnds ?? []).map(([r, c]) => `${r},${c}`))

  return (
    <div className="flex min-h-[200px] flex-1 flex-col overflow-y-auto rounded-xl border border-slate-200 bg-white p-3 lg:min-h-0 dark:border-slate-800 dark:bg-slate-900">
      <div className="mb-2 flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-2 dark:border-slate-800">
        <p className="text-sm font-medium text-slate-800 dark:text-slate-200">
          {step.description}
        </p>

        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-md bg-amber-100 px-2 py-0.5 font-mono text-xs font-semibold text-amber-900 dark:bg-amber-900/60 dark:text-amber-200">
            Backtracks: {backtracks ?? 0}
          </span>
          <span className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-xs font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-200">
            Step {stepIndex + 1} / {Math.max(1, totalSteps)}
          </span>
        </div>
      </div>

      <div className="mb-2 flex shrink-0 flex-wrap items-center gap-3 text-xs text-slate-600 dark:text-slate-400">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded border-2 border-teal-700 bg-teal-100 dark:border-teal-400 dark:bg-teal-900/70" />
          Rat / Active Path
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded border-2 border-rose-700 bg-rose-100 dark:border-rose-400 dark:bg-rose-900/70" />
          Backtracked Dead End
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded bg-slate-700 dark:bg-slate-600" />
          Wall (click inner cells to toggle)
        </span>
      </div>

      <div className="flex flex-1 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-950">
        {n === 0 ? (
          <p className="text-sm text-slate-600 dark:text-slate-400">No maze to display.</p>
        ) : (
          <div
            role="grid"
            aria-label={`${n} by ${n} maze grid`}
            style={{ gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))` }}
            className="grid w-full max-w-[300px] gap-1.5 rounded-lg border border-slate-300 bg-slate-200 p-2 dark:border-slate-700 dark:bg-slate-800"
          >
            {grid.map((row, r) =>
              row.map((open, c) => {
                const key = `${r},${c}`
                const isStart = r === 0 && c === 0
                const isGoal = r === n - 1 && c === n - 1
                const isActive = activeCell?.[0] === r && activeCell?.[1] === c
                const onPath = pathSet.has(key)
                const isDead = deadSet.has(key)
                const locked = isStart || isGoal

                let cellClass =
                  open === 0
                    ? 'bg-slate-700 text-slate-100 dark:bg-slate-700 dark:text-slate-100'
                    : 'bg-white text-slate-800 dark:bg-slate-900 dark:text-slate-200'

                if (isActive && step.highlightRole === 'leaving') {
                  cellClass =
                    'bg-rose-100 text-rose-950 ring-2 ring-inset ring-rose-700 dark:bg-rose-900/80 dark:text-rose-100 dark:ring-rose-400'
                } else if (isActive) {
                  cellClass =
                    'bg-teal-700 text-white ring-2 ring-teal-900 dark:bg-teal-700 dark:text-white dark:ring-teal-300'
                } else if (onPath) {
                  cellClass =
                    'bg-teal-100 text-teal-950 ring-1 ring-inset ring-teal-700 dark:bg-teal-900/70 dark:text-teal-100 dark:ring-teal-400'
                } else if (isDead && open === 1) {
                  cellClass =
                    'bg-rose-50 text-rose-800 ring-1 ring-inset ring-rose-400 dark:bg-rose-950/60 dark:text-rose-200 dark:ring-rose-700'
                }

                let marker = open === 0 ? '■' : ''
                if (isActive) marker = 'R'
                else if (isStart) marker = onPath ? 'S' : 'S'
                else if (isGoal) marker = 'G'
                else if (onPath) marker = '•'
                else if (isDead && open === 1) marker = '×'

                return (
                  <button
                    key={key}
                    type="button"
                    disabled={locked || !onToggleCell}
                    onClick={() => onToggleCell?.(r, c)}
                    aria-label={`Cell ${r},${c} ${open === 1 ? 'open' : 'wall'}`}
                    className={`flex aspect-square items-center justify-center rounded font-mono text-sm font-bold transition-colors ${cellClass} ${
                      locked ? 'cursor-default' : 'hover:opacity-90'
                    }`}
                  >
                    {marker}
                  </button>
                )
              })
            )}
          </div>
        )}
      </div>
    </div>
  )
}

export default RatInMazeView
