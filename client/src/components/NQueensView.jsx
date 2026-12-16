function NQueensView({ step = null, stepIndex = 0, totalSteps = 1 }) {
  if (!step) return null
  const board = step.board ?? []
  const n = step.n ?? board.length

  return (
    <div className="flex min-h-[200px] flex-1 flex-col overflow-y-auto rounded-xl border border-slate-200 bg-white p-3 lg:min-h-0 dark:border-slate-800 dark:bg-slate-900">
      <div className="mb-2 flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-2 dark:border-slate-800">
        <p className="text-sm font-medium text-slate-800 dark:text-slate-200">
          {step.description}
        </p>

        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-md bg-amber-100 px-2 py-0.5 font-mono text-xs font-semibold text-amber-900 dark:bg-amber-900/60 dark:text-amber-200">
            Backtracks: {step.backtracks ?? 0}
          </span>
          <span className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-xs font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-200">
            Step {stepIndex + 1} / {Math.max(1, totalSteps)}
          </span>
        </div>
      </div>

      <div className="mb-2 flex shrink-0 flex-wrap items-center gap-3 text-xs text-slate-600 dark:text-slate-400">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded border-2 border-teal-700 bg-teal-100 dark:border-teal-400 dark:bg-teal-900/70" />
          Placed Queen
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded border-2 border-rose-700 bg-rose-100 dark:border-rose-400 dark:bg-rose-900/70" />
          Conflict / Backtrack
        </span>
      </div>

      <div className="flex flex-1 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-950">
        {n === 0 ? (
          <p className="text-sm text-slate-600 dark:text-slate-400">No board to display.</p>
        ) : (
          <div
            role="grid"
            aria-label={`${n} by ${n} N-Queens chessboard`}
            style={{ gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))` }}
            className="grid w-full max-w-[320px] gap-1 rounded-lg border border-slate-300 bg-slate-300 p-1 dark:border-slate-700 dark:bg-slate-700"
          >
            {board.map((row, r) =>
              row.map((hasQueen, c) => {
                const isDarkSquare = (r + c) % 2 === 1
                const isCandidate = step.activeRow === r && step.activeCol === c
                const isConflictSource =
                  step.conflictCell && step.conflictCell[0] === r && step.conflictCell[1] === c

                let squareClass = isDarkSquare
                  ? 'bg-slate-200 text-slate-900 dark:bg-slate-800 dark:text-slate-100'
                  : 'bg-white text-slate-900 dark:bg-slate-900 dark:text-slate-100'

                if (isCandidate && step.highlightRole === 'leaving') {
                  squareClass =
                    'bg-rose-100 text-rose-950 ring-2 ring-inset ring-rose-700 dark:bg-rose-900/70 dark:text-rose-100 dark:ring-rose-400'
                } else if (isConflictSource) {
                  squareClass =
                    'bg-rose-100 text-rose-950 ring-2 ring-inset ring-rose-700 dark:bg-rose-900/70 dark:text-rose-100 dark:ring-rose-400'
                } else if (hasQueen) {
                  squareClass =
                    'bg-teal-100 text-teal-950 ring-2 ring-inset ring-teal-700 dark:bg-teal-900/70 dark:text-teal-100 dark:ring-teal-400'
                }

                return (
                  <div
                    key={`${r}-${c}`}
                    role="gridcell"
                    aria-label={`Row ${r} Column ${c}${hasQueen ? ' Queen' : ''}`}
                    className={`flex aspect-square items-center justify-center rounded font-mono text-base font-bold ${squareClass}`}
                  >
                    {hasQueen ? '♛' : isCandidate && step.highlightRole === 'leaving' ? '×' : ''}
                  </div>
                )
              })
            )}
          </div>
        )}
      </div>
    </div>
  )
}

export default NQueensView
