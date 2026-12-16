const SEARCH_LEGEND = [
  { label: 'In Search Range', colorClass: 'bg-slate-200 border border-slate-400 dark:bg-slate-800 dark:border-slate-600' },
  { label: 'Checking', colorClass: 'bg-amber-400 dark:bg-amber-500' },
  { label: 'Found', colorClass: 'bg-teal-600 dark:bg-teal-500' },
  { label: 'Checked / Excluded', colorClass: 'bg-slate-100 border border-slate-200 opacity-50 dark:bg-slate-900 dark:border-slate-700' },
]

function isOutsideBounds(index, low, high) {
  if (low === null || high === null) return false
  return index < low || index > high
}

function getCellStyle(index, step) {
  if (step.foundIndex === index) {
    return 'border-teal-600 bg-teal-100 text-teal-950 dark:border-teal-400 dark:bg-teal-900/50 dark:text-teal-100'
  }
  if (step.currentIndex === index) {
    return 'border-amber-500 bg-amber-100 text-amber-950 dark:border-amber-400 dark:bg-amber-900/50 dark:text-amber-100'
  }
  if (step.checked.includes(index) || isOutsideBounds(index, step.low, step.high)) {
    return 'border-slate-200 bg-slate-50 text-slate-400 opacity-45 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-500'
  }
  return 'border-slate-300 bg-slate-100 text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100'
}

function getPointerTags(index, step) {
  const tags = []
  if (step.low === index) tags.push({ label: 'low', style: 'bg-slate-200 text-slate-700 dark:bg-slate-700 dark:text-slate-200' })
  if (step.mid === index) tags.push({ label: 'mid', style: 'bg-amber-200 text-amber-900 dark:bg-amber-800 dark:text-amber-100' })
  if (step.high === index) tags.push({ label: 'high', style: 'bg-slate-200 text-slate-700 dark:bg-slate-700 dark:text-slate-200' })
  return tags
}

function SearchingArrayView({ step, stepIndex, totalSteps }) {
  if (!step) {
    return null
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-2">
      <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 dark:border-slate-800 dark:bg-slate-900">
        <p className="text-sm font-medium text-slate-800 dark:text-slate-200">
          {step.description}
        </p>

        <div className="flex flex-wrap items-center gap-3 text-xs font-medium text-slate-600 dark:text-slate-400">
          <span className="rounded bg-slate-100 px-2 py-0.5 font-mono text-slate-700 dark:bg-slate-800 dark:text-slate-300">
            Target: {step.target}
          </span>
          <span>
            Step {stepIndex + 1} / {totalSteps}
          </span>
          <span>Comparisons: {step.comparisons}</span>
        </div>
      </div>

      <div className="flex min-h-[190px] flex-1 flex-col overflow-y-auto rounded-xl border border-slate-200 bg-white p-3 sm:p-4 lg:min-h-0 dark:border-slate-800 dark:bg-slate-900">
        <div className="mb-3 flex shrink-0 flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600 dark:text-slate-300">
            {SEARCH_LEGEND.map((item) => (
              <div key={item.label} className="flex items-center gap-1.5">
                <span className={`inline-block h-2.5 w-2.5 rounded-sm ${item.colorClass}`} />
                <span>{item.label}</span>
              </div>
            ))}
          </div>

          {step.done && (
            <span
              className={`rounded-md px-2.5 py-0.5 text-xs font-semibold ${
                step.foundIndex !== null
                  ? 'bg-teal-100 text-teal-800 dark:bg-teal-900/50 dark:text-teal-300'
                  : 'bg-rose-100 text-rose-800 dark:bg-rose-900/50 dark:text-rose-300'
              }`}
            >
              {step.foundIndex !== null
                ? `Found at index ${step.foundIndex}`
                : 'Not found'}
            </span>
          )}
        </div>

        <div className="flex flex-1 flex-wrap content-center items-start gap-2.5 py-2">
          {step.array.map((value, index) => {
            const tags = getPointerTags(index, step)
            return (
              <div key={index} className="flex flex-col items-center gap-1.5">
                <span className="font-mono text-[11px] text-slate-400 dark:text-slate-500">
                  {index}
                </span>
                <div
                  className={`flex h-14 w-14 items-center justify-center rounded-lg border-2 font-mono text-base font-semibold transition-all duration-150 ${getCellStyle(
                    index,
                    step
                  )}`}
                >
                  {value}
                </div>
                <div className="flex min-h-5 flex-wrap justify-center gap-1">
                  {tags.map((tag) => (
                    <span
                      key={tag.label}
                      className={`rounded px-1.5 py-0.5 font-mono text-[10px] font-semibold uppercase ${tag.style}`}
                    >
                      {tag.label}
                    </span>
                  ))}
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}

export default SearchingArrayView
