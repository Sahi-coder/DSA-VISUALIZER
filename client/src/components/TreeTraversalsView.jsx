import { computeTraversalTreeLayout } from '../algorithms/trees/treeTraversals'

function TreeTraversalsView({ step = null, stepIndex = 0, totalSteps = 1 }) {
  if (!step) return null

  const layout = computeTraversalTreeLayout(step.root, 720, 74)
  const visitedSet = new Set(step.visitedIds ?? [])
  const frontierIds = new Set((step.frontier ?? []).map((item) => item.id))
  const isBfs = step.mode === 'levelorder'

  return (
    <div className="flex min-h-[220px] flex-1 flex-col overflow-y-auto rounded-xl border border-slate-200 bg-white p-3 lg:min-h-0 dark:border-slate-800 dark:bg-slate-900">
      <div className="mb-2 flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-2 dark:border-slate-800">
        <p className="text-sm font-medium text-slate-800 dark:text-slate-200">
          {step.description}
        </p>

        <span className="rounded-md bg-slate-100 px-2.5 py-0.5 font-mono text-xs font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-200">
          Nodes: {layout.nodes.length} | Step {stepIndex + 1} / {Math.max(1, totalSteps)}
        </span>
      </div>

      <div className="mb-2 flex shrink-0 flex-wrap items-center gap-3 text-xs text-slate-600 dark:text-slate-400">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-3 w-3 rounded-full border-2 border-amber-700 bg-amber-100 dark:border-amber-400 dark:bg-amber-900/70" />
          Active Node
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-3 w-3 rounded-full border-2 border-teal-700 bg-teal-100 dark:border-teal-400 dark:bg-teal-900/70" />
          Emitted to Output
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-3 w-3 rounded-full border-2 border-sky-700 bg-sky-100 dark:border-sky-400 dark:bg-sky-900/70" />
          {isBfs ? 'In BFS Queue' : 'On Call Stack'}
        </span>
      </div>

      <div className="flex min-h-[150px] flex-1 items-center justify-center overflow-hidden rounded-lg border border-slate-200 bg-slate-50 p-2 lg:min-h-0 dark:border-slate-800 dark:bg-slate-950">
        {layout.nodes.length === 0 ? (
          <p className="p-6 text-center text-sm text-slate-600 dark:text-slate-400">
            Empty binary tree.
          </p>
        ) : (
          <svg
            viewBox={`0 0 720 ${layout.height}`}
            role="img"
            aria-label="Binary tree traversal visualization"
            className="mx-auto h-full max-h-[260px] w-full max-w-3xl lg:max-h-full"
          >
            {layout.edges.map((edge) => (
              <line
                key={edge.id}
                x1={edge.x1}
                y1={edge.y1}
                x2={edge.x2}
                y2={edge.y2}
                strokeWidth={2}
                className="stroke-slate-300 dark:stroke-slate-700"
              />
            ))}

            {layout.nodes.map((node) => {
              const isActive = step.activeId === node.id
              const isVisited = visitedSet.has(node.id)
              const inFrontier = frontierIds.has(node.id)

              let circleClass =
                'fill-white stroke-slate-400 dark:fill-slate-900 dark:stroke-slate-600'
              let textClass = 'fill-slate-900 dark:fill-slate-100'

              if (isActive) {
                circleClass =
                  'fill-amber-100 stroke-amber-700 dark:fill-amber-900/80 dark:stroke-amber-400'
                textClass = 'fill-amber-950 dark:fill-amber-100'
              } else if (isVisited) {
                circleClass =
                  'fill-teal-100 stroke-teal-700 dark:fill-teal-900/80 dark:stroke-teal-400'
                textClass = 'fill-teal-950 dark:fill-teal-100'
              } else if (inFrontier) {
                circleClass =
                  'fill-sky-100 stroke-sky-700 dark:fill-sky-900/80 dark:stroke-sky-400'
                textClass = 'fill-sky-950 dark:fill-sky-100'
              }

              return (
                <g key={node.id}>
                  <circle
                    cx={node.x}
                    cy={node.y}
                    r={22}
                    strokeWidth={2.5}
                    className={circleClass}
                  />
                  <text
                    x={node.x}
                    y={node.y + 5}
                    textAnchor="middle"
                    className={`font-mono text-sm font-bold ${textClass}`}
                  >
                    {node.value}
                  </text>
                </g>
              )
            })}
          </svg>
        )}
      </div>

      <div className="mt-2.5 grid shrink-0 grid-cols-1 gap-2.5 lg:grid-cols-2">
        <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-950">
          <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400">
            {isBfs ? 'BFS Queue (Front → Back)' : 'Recursion Call Stack (Bottom → Top)'}
          </h3>
          {(step.frontier ?? []).length === 0 ? (
            <p className="font-mono text-xs text-slate-600 dark:text-slate-400">Empty</p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {step.frontier.map((item, idx) => (
                <span
                  key={`${item.id}-${idx}`}
                  className="rounded-md border border-sky-300 bg-sky-100 px-2.5 py-1 font-mono text-xs font-semibold text-sky-900 dark:border-sky-800 dark:bg-sky-900/50 dark:text-sky-100"
                >
                  {item.value}
                </span>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-950">
          <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400">
            Traversal Output Sequence
          </h3>
          {(step.output ?? []).length === 0 ? (
            <p className="font-mono text-xs text-slate-600 dark:text-slate-400">No nodes emitted yet.</p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {step.output.map((val, idx) => (
                <span
                  key={`${idx}-${val}`}
                  className="rounded-md border border-teal-300 bg-teal-100 px-2.5 py-1 font-mono text-xs font-semibold text-teal-900 dark:border-teal-800 dark:bg-teal-900/50 dark:text-teal-100"
                >
                  {val}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default TreeTraversalsView
