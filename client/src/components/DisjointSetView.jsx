import { dsuGroups } from '../algorithms/graphs/disjointSet'

function DisjointSetView({ step = null, stepIndex = 0, totalSteps = 1 }) {
  if (!step) return null
  const { n, parent, rank } = step.state
  const activeSet = new Set(step.activeNodes ?? [])
  const groups = dsuGroups(parent)

  return (
    <div className="flex min-h-[190px] flex-1 flex-col overflow-y-auto rounded-xl border border-slate-200 bg-white p-3 lg:min-h-0 dark:border-slate-800 dark:bg-slate-900">
      <div className="mb-2 flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-2 dark:border-slate-800">
        <p className="text-sm font-medium text-slate-800 dark:text-slate-200">
          {step.description}
        </p>

        <div className="flex flex-wrap items-center gap-2">
          {step.output !== null && step.output !== undefined && (
            <span className="rounded-md bg-teal-100 px-2.5 py-1 font-mono text-xs font-semibold text-teal-900 dark:bg-teal-900/60 dark:text-teal-200">
              Result: {step.output}
            </span>
          )}
          <span className="rounded-md bg-slate-100 px-2.5 py-1 font-mono text-xs font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-200">
            Sets: {groups.length} | Step {stepIndex + 1} / {Math.max(1, totalSteps)}
          </span>
        </div>
      </div>

      <div className="mb-4 rounded-lg border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-950">
        <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400">
          Parent & Rank Arrays (0..{n - 1})
        </h3>
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-6 md:grid-cols-7">
          {parent.map((p, idx) => {
            const isRoot = p === idx
            const isActive = activeSet.has(idx)
            let cls =
              'border border-slate-300 bg-white text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100'
            if (isActive && step.highlightRole === 'entering') {
              cls =
                'border-2 border-teal-700 bg-teal-100 text-teal-950 dark:border-teal-400 dark:bg-teal-900/80 dark:text-teal-100'
            } else if (isActive && step.highlightRole === 'peeking') {
              cls =
                'border-2 border-amber-700 bg-amber-100 text-amber-950 dark:border-amber-400 dark:bg-amber-900/80 dark:text-amber-100'
            }
            return (
              <div
                key={idx}
                className={`flex flex-col items-center rounded-lg px-2 py-2 font-mono text-xs ${cls}`}
              >
                <span className="font-bold">Node {idx}</span>
                <span className="mt-1 text-slate-700 dark:text-slate-300">
                  p={p} {isRoot ? '(Root)' : ''}
                </span>
                <span className="text-[11px] text-slate-600 dark:text-slate-400">
                  rank={rank[idx]}
                </span>
              </div>
            )
          })}
        </div>
      </div>

      <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-950">
        <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400">
          Disjoint Components ({groups.length})
        </h3>
        <div className="flex flex-wrap gap-2">
          {groups.map((grp) => (
            <span
              key={grp.root}
              className="rounded-md border border-teal-300 bg-teal-50 px-2.5 py-1 font-mono text-xs font-semibold text-teal-950 dark:border-teal-800 dark:bg-teal-950/60 dark:text-teal-200"
            >
              Root {grp.root}: {'{'}
              {grp.members.join(', ')}
              {'}'}
            </span>
          ))}
        </div>
      </div>
    </div>
  )
}

export default DisjointSetView
