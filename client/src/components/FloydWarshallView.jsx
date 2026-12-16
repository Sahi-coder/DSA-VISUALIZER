function formatCell(val) {
  if (val === undefined || val === null || !Number.isFinite(val)) return '∞'
  return String(val)
}

function FloydWarshallView({ edges = [], step = null, stepIndex = 0, totalSteps = 1 }) {
  if (!step) return null
  const { nodes, matrix, kIndex, activeCell, viaCells, negativeCycle } = step
  const viaSet = new Set((viaCells ?? []).map(([r, c]) => `${r},${c}`))

  return (
    <div className="flex min-h-[190px] flex-1 flex-col overflow-y-auto rounded-xl border border-slate-200 bg-white p-3 lg:min-h-0 dark:border-slate-800 dark:bg-slate-900">
      <div className="mb-2 flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-2 dark:border-slate-800">
        <p className="text-sm font-medium text-slate-800 dark:text-slate-200">
          {step.description}
        </p>

        <div className="flex flex-wrap items-center gap-2">
          {kIndex !== null && (
            <span className="rounded-md bg-sky-100 px-2.5 py-1 font-mono text-xs font-semibold text-sky-900 dark:bg-sky-900/60 dark:text-sky-200">
              Intermediate k = {nodes[kIndex]}
            </span>
          )}
          {negativeCycle && (
            <span className="rounded-md bg-rose-100 px-2.5 py-1 font-mono text-xs font-semibold text-rose-900 dark:bg-rose-900/60 dark:text-rose-200">
              Negative Cycle!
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
          Updated dist[i][j]
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-3 w-3 rounded border-2 border-sky-700 bg-sky-100 dark:border-sky-400 dark:bg-sky-900/70" />
          Via Components dist[i][k], dist[k][j]
        </span>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="overflow-x-auto rounded-lg border border-slate-200 bg-slate-50 p-3 lg:col-span-2 dark:border-slate-800 dark:bg-slate-950">
          <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400">
            All-Pairs Distance Matrix ({nodes.length}x{nodes.length})
          </h3>
          <table className="w-full border-collapse text-center font-mono text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-600 dark:border-slate-800 dark:text-slate-400">
                <th className="py-2 pr-3 text-left">From \ To</th>
                {nodes.map((colLabel, cIdx) => (
                  <th
                    key={colLabel}
                    className={`px-3 py-2 font-bold ${
                      kIndex === cIdx ? 'text-sky-700 dark:text-sky-300' : ''
                    }`}
                  >
                    {colLabel}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {matrix.map((row, r) => (
                <tr
                  key={nodes[r]}
                  className="border-b border-slate-200/70 last:border-b-0 dark:border-slate-800/70"
                >
                  <th
                    scope="row"
                    className={`py-2 pr-3 text-left font-bold ${
                      kIndex === r
                        ? 'text-sky-700 dark:text-sky-300'
                        : 'text-slate-800 dark:text-slate-200'
                    }`}
                  >
                    {nodes[r]}
                  </th>
                  {row.map((val, c) => {
                    const isActive = activeCell?.[0] === r && activeCell?.[1] === c
                    const isVia = viaSet.has(`${r},${c}`)
                    let cls =
                      'bg-white/80 text-slate-800 dark:bg-slate-900/60 dark:text-slate-200'
                    if (isActive) {
                      cls =
                        'border-2 border-teal-700 bg-teal-100 font-bold text-teal-950 dark:border-teal-400 dark:bg-teal-900/80 dark:text-teal-100'
                    } else if (isVia) {
                      cls =
                        'border-2 border-sky-700 bg-sky-100 font-semibold text-sky-950 dark:border-sky-400 dark:bg-sky-900/80 dark:text-sky-100'
                    } else if (r === c && val < 0) {
                      cls =
                        'border-2 border-rose-700 bg-rose-100 font-bold text-rose-950 dark:border-rose-400 dark:bg-rose-900/80 dark:text-rose-100'
                    }
                    return (
                      <td
                        key={`${r}-${c}`}
                        className={`border border-slate-200 px-3 py-2 dark:border-slate-800 ${cls}`}
                      >
                        {formatCell(val)}
                      </td>
                    )
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-950">
          <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400">
            Directed Edges ({edges.length})
          </h3>
          <div className="flex flex-wrap gap-2">
            {edges.map(([u, v, w]) => (
              <span
                key={`${u}-${v}`}
                className="rounded-md border border-slate-300 bg-white px-2.5 py-1 font-mono text-xs font-medium text-slate-800 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
              >
                {u} → {v} ({w})
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

export default FloydWarshallView
