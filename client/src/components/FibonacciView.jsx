function FibonacciView({ step = null, stepIndex = 0, totalSteps = 1 }) {
  const current = step ?? {
    n: 0,
    dp: [],
    currentIndex: null,
    dependencyIndices: [],
    result: null,
    done: false,
    description: '',
  }

  const depSet = new Set(current.dependencyIndices ?? [])
  const currentIdx = current.currentIndex
  const canShowFormula =
    currentIdx !== null &&
    currentIdx >= 2 &&
    depSet.size === 2 &&
    current.dp[currentIdx] !== null

  return (
    <div className="flex min-h-[190px] flex-1 flex-col overflow-y-auto rounded-xl border border-slate-200 bg-white p-3 lg:min-h-0 dark:border-slate-800 dark:bg-slate-900">
      <div className="mb-2 flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-2 dark:border-slate-800">
        <p className="text-sm font-medium text-slate-800 dark:text-slate-200">
          {current.description || 'Step through bottom-up Fibonacci DP.'}
        </p>

        <div className="flex flex-wrap items-center gap-2">
          {current.result !== null && (
            <span className="rounded-md bg-teal-100 px-2.5 py-1 font-mono text-xs font-semibold text-teal-900 dark:bg-teal-900/60 dark:text-teal-200">
              F({current.n}) = {current.result}
            </span>
          )}
          <span className="rounded-md bg-slate-100 px-2.5 py-1 font-mono text-xs font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-200">
            Step {stepIndex + 1} / {Math.max(1, totalSteps)}
          </span>
        </div>
      </div>

      <div className="mb-3 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-600 dark:text-slate-400">
        <div className="flex flex-wrap items-center gap-4">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-3 w-3 rounded border-2 border-teal-700 bg-teal-100 dark:border-teal-400 dark:bg-teal-900/70" />
            Active DP Cell
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-3 w-3 rounded border-2 border-sky-700 bg-sky-100 dark:border-sky-400 dark:bg-sky-900/70" />
            Previous Subproblems (dp[i-1], dp[i-2])
          </span>
        </div>

        {canShowFormula && (
          <span className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 font-mono text-xs font-medium text-slate-800 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200">
            dp[{currentIdx}] = dp[{currentIdx - 1}] ({current.dp[currentIdx - 1]}) + dp[
            {currentIdx - 2}] ({current.dp[currentIdx - 2]}) = {current.dp[currentIdx]}
          </span>
        )}
      </div>

      <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950">
        {current.dp.length === 0 ? (
          <p className="text-sm text-slate-600 dark:text-slate-400">No DP table cells to display.</p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {current.dp.map((val, idx) => {
              const isCurrent = currentIdx === idx
              const isDep = depSet.has(idx)
              const isFilled = val !== null

              let cardClass =
                'border-slate-300 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300'
              if (isCurrent) {
                cardClass =
                  'border-2 border-teal-700 bg-teal-100 text-teal-950 dark:border-teal-400 dark:bg-teal-900/80 dark:text-teal-100'
              } else if (isDep) {
                cardClass =
                  'border-2 border-sky-700 bg-sky-100 text-sky-950 dark:border-sky-400 dark:bg-sky-900/80 dark:text-sky-100'
              } else if (!isFilled) {
                cardClass =
                  'border-dashed border-slate-300 bg-slate-100 text-slate-600 dark:border-slate-700 dark:bg-slate-900/50 dark:text-slate-400'
              }

              return (
                <div
                  key={idx}
                  className={`flex min-w-[3.5rem] flex-col items-center rounded-lg border px-2.5 py-2 font-mono ${cardClass}`}
                >
                  <span className="text-[11px] font-medium text-slate-600 dark:text-slate-300">
                    dp[{idx}]
                  </span>
                  <span className="mt-0.5 text-base font-bold">
                    {isFilled ? val : '—'}
                  </span>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}

export default FibonacciView
