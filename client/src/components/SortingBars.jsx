import { getSortingBarColor, SORTING_LEGEND_ITEMS } from '../utils/sortingColors'

function isOutsideActiveRange(index, range) {
  if (!range) return false
  return index < range[0] || index > range[1]
}

function SortingBars({ step, stepIndex, totalSteps, compact = false }) {
  if (!step) {
    return null
  }

  const values = step.array
  const maxValue = values.length > 0 ? Math.max(...values, 1) : 1
  const minValue = values.length > 0 ? Math.min(...values, 0) : 0
  const span = Math.max(maxValue - Math.min(minValue, 0), 1)
  const showLabels = values.length <= 20

  return (
    <div className={compact ? 'flex min-h-0 flex-1 flex-col gap-2.5' : 'space-y-4'}>
      <div
        className={`flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900 ${
          compact ? 'shrink-0 px-3 py-2' : 'px-4 py-3 gap-3'
        }`}
      >
        <p className="text-sm font-medium text-slate-800 dark:text-slate-200">
          {step.description}
        </p>

        <div className="flex flex-wrap items-center gap-3 text-xs font-medium text-slate-600 dark:text-slate-400">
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

      <div
        className={`rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900 ${
          compact ? 'flex min-h-[220px] flex-1 flex-col p-3 lg:min-h-0' : 'p-4 sm:p-6'
        }`}
      >
        <div
          className={`flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600 dark:text-slate-300 ${
            compact ? 'mb-2 shrink-0' : 'mb-4'
          }`}
        >
          {SORTING_LEGEND_ITEMS.map((item) => (
            <div key={item.label} className="flex items-center gap-1.5">
              <span className={`inline-block h-2.5 w-2.5 rounded-sm ${item.colorClass}`} />
              <span>{item.label}</span>
            </div>
          ))}
        </div>

        {values.length === 0 ? (
          <div
            className={`flex items-center justify-center text-sm text-slate-500 dark:text-slate-400 ${
              compact ? 'flex-1 min-h-[140px]' : 'h-60'
            }`}
          >
            No elements to display.
          </div>
        ) : (
          <div
            role="img"
            aria-label={`Array bars showing ${values.join(', ')}`}
            className={`flex items-end gap-1.5 border-b border-slate-200 pt-2 dark:border-slate-800 ${
              compact ? 'min-h-[160px] flex-1 lg:min-h-0' : 'h-64 pt-6'
            }`}
          >
            {values.map((value, index) => {
              const normalized = ((value - Math.min(minValue, 0)) / span) * 100
              const heightPercent = Math.max(10, Math.round(normalized))
              const barColor = getSortingBarColor(index, step)
              const dimmed = isOutsideActiveRange(index, step.range)

              return (
                <div
                  key={index}
                  className={`flex h-full min-w-0 flex-1 flex-col items-center justify-end transition-opacity duration-150 ${
                    dimmed ? 'opacity-40' : 'opacity-100'
                  }`}
                >
                  {showLabels && (
                    <span className="mb-1 shrink-0 font-mono text-xs text-slate-700 dark:text-slate-300">
                      {value}
                    </span>
                  )}
                  <div className="flex min-h-0 w-full flex-1 items-end">
                    <div
                      style={{ height: `${heightPercent}%` }}
                      className={`w-full rounded-t-md transition-all duration-150 ${barColor}`}
                      title={`Index ${index}: ${value}`}
                    />
                  </div>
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
