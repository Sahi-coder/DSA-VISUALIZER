const LEGEND_ITEMS = [
  { label: 'Unsorted', colorClass: 'bg-slate-400 dark:bg-slate-600' },
  { label: 'Comparing', colorClass: 'bg-amber-500 dark:bg-amber-400' },
  { label: 'Swapping / Write', colorClass: 'bg-rose-600 dark:bg-rose-500' },
  { label: 'Pivot', colorClass: 'bg-indigo-600 dark:bg-indigo-500' },
  { label: 'Sorted', colorClass: 'bg-teal-600 dark:bg-teal-500' },
]

function getBarColor(index, step) {
  if (step.swapping.includes(index)) {
    return 'bg-rose-600 dark:bg-rose-500'
  }
  if (step.comparing.includes(index)) {
    return 'bg-amber-500 dark:bg-amber-400'
  }
  if (step.pivot === index) {
    return 'bg-indigo-600 dark:bg-indigo-500'
  }
  if (step.sorted.includes(index)) {
    return 'bg-teal-600 dark:bg-teal-500'
  }
  return 'bg-slate-400 dark:bg-slate-600'
}

function isOutsideActiveRange(index, range) {
  if (!range) return false
  return index < range[0] || index > range[1]
}

function SortingBars({ step, stepIndex, totalSteps }) {
  if (!step) {
    return null
  }

  const values = step.array
  const maxValue = values.length > 0 ? Math.max(...values, 1) : 1
  const minValue = values.length > 0 ? Math.min(...values, 0) : 0
  const span = Math.max(maxValue - Math.min(minValue, 0), 1)
  const showLabels = values.length <= 20

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 dark:border-slate-800 dark:bg-slate-900">
        <p className="text-sm font-medium text-slate-800 dark:text-slate-200">
          {step.description}
        </p>

        <div className="flex flex-wrap items-center gap-4 text-xs font-medium text-slate-600 dark:text-slate-400">
          {step.range && (
            <span className="rounded bg-slate-100 px-2 py-0.5 font-mono text-slate-700 dark:bg-slate-800 dark:text-slate-300">
              Range [{step.range[0]}..{step.range[1]}]
            </span>
          )}
          <span>
            Step {stepIndex + 1} / {totalSteps}
          </span>
          <span>Comparisons: {step.stats.comparisons}</span>
          <span>Swaps / Writes: {step.stats.swaps}</span>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-4 sm:p-6 dark:border-slate-800 dark:bg-slate-900">
        <div className="mb-4 flex flex-wrap items-center gap-4 text-xs text-slate-600 dark:text-slate-300">
          {LEGEND_ITEMS.map((item) => (
            <div key={item.label} className="flex items-center gap-1.5">
              <span className={`inline-block h-3 w-3 rounded-sm ${item.colorClass}`} />
              <span>{item.label}</span>
            </div>
          ))}
        </div>

        {values.length === 0 ? (
          <div className="flex h-60 items-center justify-center text-sm text-slate-500 dark:text-slate-400">
            No elements to display.
          </div>
        ) : (
          <div
            role="img"
            aria-label={`Array bars showing ${values.join(', ')}`}
            className="flex h-64 items-end gap-1.5 border-b border-slate-200 pt-6 dark:border-slate-800"
          >
            {values.map((value, index) => {
              const normalized = ((value - Math.min(minValue, 0)) / span) * 100
              const heightPercent = Math.max(10, Math.round(normalized))
              const barColor = getBarColor(index, step)
              const dimmed = isOutsideActiveRange(index, step.range)

              return (
                <div
                  key={index}
                  className={`flex h-full flex-1 flex-col items-center justify-end transition-opacity duration-150 ${
                    dimmed ? 'opacity-40' : 'opacity-100'
                  }`}
                >
                  {showLabels && (
                    <span className="mb-1 font-mono text-xs text-slate-700 dark:text-slate-300">
                      {value}
                    </span>
                  )}
                  <div
                    style={{ height: `${heightPercent}%` }}
                    className={`w-full rounded-t-md transition-all duration-150 ${barColor}`}
                    title={`Index ${index}: ${value}`}
                  />
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}

export default SortingBars
