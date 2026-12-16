function KnapsackView({ step = null, stepIndex = 0, totalSteps = 1 }) {
  const current = step ?? {
    items: [],
    capacity: 0,
    dp: [],
    currentCell: null,
    dependencyCells: [],
    decision: 'init',
    selectedIndices: [],
    maxValue: null,
    done: false,
    description: '',
  }

  const depKeys = new Set((current.dependencyCells ?? []).map(([r, c]) => `${r},${c}`))
  const selectedSet = new Set(current.selectedIndices ?? [])
  const curRow = current.currentCell?.[0] ?? null
  const curCol = current.currentCell?.[1] ?? null

  const colHeaders = []
  for (let w = 0; w <= current.capacity; w += 1) {
    colHeaders.push(w)
  }

  return (
    <div className="flex min-h-[190px] flex-1 flex-col overflow-y-auto rounded-xl border border-slate-200 bg-white p-3 lg:min-h-0 dark:border-slate-800 dark:bg-slate-900">
      <div className="mb-2 flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-2 dark:border-slate-800">
        <p className="text-sm font-medium text-slate-800 dark:text-slate-200">
          {current.description || 'Step through 0/1 Knapsack DP table construction.'}
        </p>

        <div className="flex flex-wrap items-center gap-2">
          {current.maxValue !== null && (
            <span className="rounded-md bg-teal-100 px-2.5 py-1 font-mono text-xs font-semibold text-teal-900 dark:bg-teal-900/60 dark:text-teal-200">
              Max Value = {current.maxValue}
            </span>
          )}
          <span className="rounded-md bg-slate-100 px-2.5 py-1 font-mono text-xs font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-200">
            Step {stepIndex + 1} / {Math.max(1, totalSteps)}
          </span>
        </div>
      </div>

      <div className="mb-3 flex flex-wrap items-center gap-4 text-xs text-slate-600 dark:text-slate-400">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-3 w-3 rounded border-2 border-teal-700 bg-teal-100 dark:border-teal-400 dark:bg-teal-900/70" />
          Current Cell / Chosen Item
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-3 w-3 rounded border-2 border-sky-700 bg-sky-100 dark:border-sky-400 dark:bg-sky-900/70" />
          Skip / Take Reference Cells
        </span>
      </div>

      {current.items.length > 0 && (
        <div className="mb-4 flex flex-wrap gap-2">
          {current.items.map((item, idx) => {
            const isChosen = selectedSet.has(idx)
            return (
              <span
                key={`${item.name}-${idx}`}
                className={`rounded-md border px-2.5 py-1 font-mono text-xs font-medium ${
                  isChosen
                    ? 'border-teal-700 bg-teal-100 font-semibold text-teal-950 dark:border-teal-400 dark:bg-teal-900/70 dark:text-teal-100'
                    : 'border-slate-200 bg-slate-50 text-slate-700 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-300'
                }`}
              >
                {item.name}: wt={item.weight}, val={item.value}
                {isChosen ? ' (Selected)' : ''}
              </span>
            )
          })}
        </div>
      )}

      <div className="overflow-x-auto rounded-lg border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-950">
        {current.dp.length === 0 ? (
          <p className="text-sm text-slate-600 dark:text-slate-400">No DP table to display.</p>
        ) : (
          <table className="w-full border-collapse text-center font-mono text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-600 dark:border-slate-800 dark:text-slate-400">
                <th className="py-2 pr-3 text-left font-semibold">Item (i) \ Cap (w)</th>
                {colHeaders.map((w) => (
                  <th key={w} className="min-w-[2.4rem] px-1.5 py-2 font-semibold">
                    {w}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {current.dp.map((row, r) => {
                const item = r > 0 ? current.items[r - 1] : null
                const isRowChosen = r > 0 && selectedSet.has(r - 1)
                return (
                  <tr
                    key={r}
                    className="border-b border-slate-200/70 last:border-b-0 dark:border-slate-800/70"
                  >
                    <th
                      scope="row"
                      className={`whitespace-nowrap py-2 pr-3 text-left font-semibold ${
                        isRowChosen
                          ? 'text-teal-800 dark:text-teal-300'
                          : 'text-slate-700 dark:text-slate-200'
                      }`}
                    >
                      {r === 0
                        ? '0 (None)'
                        : `${r}. ${item?.name ?? ''} (${item?.weight ?? 0}, ${item?.value ?? 0})`}
                    </th>
                    {row.map((cell, c) => {
                      const isCurrent = curRow === r && curCol === c
                      const isDep = depKeys.has(`${r},${c}`)
                      let cellClass =
                        'text-slate-800 dark:text-slate-200 bg-white/70 dark:bg-slate-900/50'
                      if (isCurrent) {
                        cellClass =
                          'border-2 border-teal-700 bg-teal-100 font-bold text-teal-950 dark:border-teal-400 dark:bg-teal-900/80 dark:text-teal-100'
                      } else if (isDep) {
                        cellClass =
                          'border-2 border-sky-700 bg-sky-100 font-semibold text-sky-950 dark:border-sky-400 dark:bg-sky-900/80 dark:text-sky-100'
                      } else if (cell === null) {
                        cellClass =
                          'text-slate-600 dark:text-slate-400 bg-slate-100/70 dark:bg-slate-950'
                      }

                      return (
                        <td
                          key={c}
                          className={`border border-slate-200 px-1.5 py-2 dark:border-slate-800 ${cellClass}`}
                        >
                          {cell === null ? '·' : cell}
                        </td>
                      )
                    })}
                  </tr>
                )
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}

export default KnapsackView
