function SudokuView({ step = null, stepIndex = 0, totalSteps = 1 }) {
  if (!step) return null
  const { size, boxSize, board, fixedMask, activeCell, backtracks, highlightRole } = step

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
          <span className="h-2.5 w-2.5 rounded border border-slate-400 bg-slate-200 dark:border-slate-600 dark:bg-slate-800" />
          Fixed Clue
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded border-2 border-teal-700 bg-teal-100 dark:border-teal-400 dark:bg-teal-900/70" />
          Placed Digit
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded border-2 border-rose-700 bg-rose-100 dark:border-rose-400 dark:bg-rose-900/70" />
          Backtrack
        </span>
      </div>

      <div className="flex flex-1 items-center justify-center rounded-lg border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-950">
        <div
          role="grid"
          aria-label={`${size} by ${size} Sudoku grid`}
          style={{ gridTemplateColumns: `repeat(${size}, minmax(0, 1fr))` }}
          className={`grid w-full border-2 border-slate-500 bg-slate-200 dark:border-slate-500 dark:bg-slate-700 ${
            size === 4 ? 'max-w-[280px]' : 'max-w-[360px]'
          }`}
        >
          {board.map((row, r) => (
            <div key={r} role="row" className="contents">
              {row.map((val, c) => {
                const isFixed = Boolean(fixedMask?.[r]?.[c])
                const isActive = activeCell?.[0] === r && activeCell?.[1] === c
                const boxRight = (c + 1) % boxSize === 0 && c < size - 1
                const boxBottom = (r + 1) % boxSize === 0 && r < size - 1

                let cellBg = isFixed
                  ? 'bg-slate-200 font-bold text-slate-900 dark:bg-slate-800 dark:text-slate-100'
                  : val !== 0
                    ? 'bg-white font-semibold text-teal-800 dark:bg-slate-900 dark:text-teal-300'
                    : 'bg-white text-slate-600 dark:bg-slate-900 dark:text-slate-400'

                if (isActive) {
                  cellBg =
                    highlightRole === 'leaving'
                      ? 'bg-rose-100 font-bold text-rose-950 ring-2 ring-inset ring-rose-700 dark:bg-rose-900/80 dark:text-rose-100 dark:ring-rose-400'
                      : 'bg-teal-100 font-bold text-teal-950 ring-2 ring-inset ring-teal-700 dark:bg-teal-900/80 dark:text-teal-100 dark:ring-teal-400'
                }

                return (
                  <div
                    key={`${r}-${c}`}
                    role="gridcell"
                    className={`flex aspect-square items-center justify-center border border-slate-300 font-mono ${
                      size === 4 ? 'text-base' : 'text-sm'
                    } dark:border-slate-700 ${
                      boxRight ? 'border-r-2 border-r-slate-500 dark:border-r-slate-400' : ''
                    } ${
                      boxBottom ? 'border-b-2 border-b-slate-500 dark:border-b-slate-400' : ''
                    } ${cellBg}`}
                  >
                    {val === 0 ? '·' : val}
                  </div>
                )
              })}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export default SudokuView
