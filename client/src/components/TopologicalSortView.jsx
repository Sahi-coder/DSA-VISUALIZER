function shortenDir(x1, y1, x2, y2, padEnd = 27) {
  const dx = x2 - x1
  const dy = y2 - y1
  const len = Math.hypot(dx, dy)
  if (len === 0) return { x1, y1, x2, y2 }
  const r = Math.max(0, (len - padEnd) / len)
  return {
    x1: x1 + (dx / len) * 23,
    y1: y1 + (dy / len) * 23,
    x2: x1 + dx * r,
    y2: y1 + dy * r,
  }
}

function TopologicalSortView({ nodes = [], edges = [], step = null, stepIndex = 0, totalSteps = 1 }) {
  if (!step) return null
  const nodeMap = new Map(nodes.map((n) => [n.id, n]))
  const orderSet = new Set(step.order ?? [])
  const queueSet = new Set(step.queue ?? [])

  return (
    <div className="flex min-h-[210px] flex-1 flex-col overflow-y-auto rounded-xl border border-slate-200 bg-white p-3 lg:min-h-0 dark:border-slate-800 dark:bg-slate-900">
      <div className="mb-2 flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-2 dark:border-slate-800">
        <p className="text-sm font-medium text-slate-800 dark:text-slate-200">
          {step.description}
        </p>

        <div className="flex flex-wrap items-center gap-2">
          {step.hasCycle && (
            <span className="rounded-md bg-rose-100 px-2 py-0.5 font-mono text-xs font-semibold text-rose-900 dark:bg-rose-900/60 dark:text-rose-200">
              Cycle Detected (Not a DAG)
            </span>
          )}
          <span className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-xs font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-200">
            Step {stepIndex + 1} / {Math.max(1, totalSteps)}
          </span>
        </div>
      </div>

      <div className="flex min-h-[140px] flex-1 items-center justify-center overflow-hidden rounded-lg border border-slate-200 bg-slate-50 p-2 lg:min-h-0 dark:border-slate-800 dark:bg-slate-950">
        <svg
          viewBox="0 0 640 280"
          role="img"
          aria-label="Directed acyclic graph for Topological Sort"
          className="mx-auto h-full max-h-[240px] w-full max-w-2xl lg:max-h-full"
        >
          <defs>
            <marker
              id="topo-arrow"
              markerWidth="8"
              markerHeight="8"
              refX="6"
              refY="3"
              orient="auto"
            >
              <path d="M0,0 L0,6 L7,3 z" className="fill-slate-500 dark:fill-slate-400" />
            </marker>
          </defs>

          {edges.map(([u, v]) => {
            const p1 = nodeMap.get(u)
            const p2 = nodeMap.get(v)
            if (!p1 || !p2) return null
            const seg = shortenDir(p1.x, p1.y, p2.x, p2.y)
            return (
              <line
                key={`${u}-${v}`}
                x1={seg.x1}
                y1={seg.y1}
                x2={seg.x2}
                y2={seg.y2}
                strokeWidth={2}
                markerEnd="url(#topo-arrow)"
                className="stroke-slate-400 dark:stroke-slate-600"
              />
            )
          })}

          {nodes.map((node) => {
            const inOrder = orderSet.has(node.id)
            const inQueue = queueSet.has(node.id)
            const isActive = step.activeNode === node.id
            let circleClass =
              'fill-white stroke-slate-400 dark:fill-slate-900 dark:stroke-slate-600'
            let textClass = 'fill-slate-900 dark:fill-slate-100'

            if (isActive) {
              circleClass =
                'fill-amber-100 stroke-amber-700 dark:fill-amber-900/80 dark:stroke-amber-400'
              textClass = 'fill-amber-950 dark:fill-amber-100'
            } else if (inOrder) {
              circleClass =
                'fill-teal-100 stroke-teal-700 dark:fill-teal-900/80 dark:stroke-teal-400'
              textClass = 'fill-teal-950 dark:fill-teal-100'
            } else if (inQueue) {
              circleClass =
                'fill-sky-100 stroke-sky-700 dark:fill-sky-900/80 dark:stroke-sky-400'
              textClass = 'fill-sky-950 dark:fill-sky-100'
            }

            return (
              <g key={node.id}>
                <circle
                  cx={node.x}
                  cy={node.y}
                  r={23}
                  strokeWidth={2.5}
                  className={circleClass}
                />
                <text
                  x={node.x}
                  y={node.y - 1}
                  textAnchor="middle"
                  className={`font-mono text-sm font-bold ${textClass}`}
                >
                  {node.id}
                </text>
                <text
                  x={node.x}
                  y={node.y + 13}
                  textAnchor="middle"
                  className="font-mono text-[10px] font-semibold fill-slate-700 dark:fill-slate-200"
                >
                  in={step.inDegree?.[node.id] ?? 0}
                </text>
              </g>
            )
          })}
        </svg>
      </div>

      <div className="mt-2.5 grid shrink-0 grid-cols-1 gap-2.5 lg:grid-cols-2">
        <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-950">
          <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400">
            Zero In-Degree Queue
          </h3>
          {(step.queue ?? []).length === 0 ? (
            <p className="font-mono text-xs text-slate-600 dark:text-slate-400">Empty</p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {step.queue.map((id) => (
                <span
                  key={id}
                  className="rounded-md border border-sky-300 bg-sky-100 px-2.5 py-1 font-mono text-xs font-semibold text-sky-900 dark:border-sky-800 dark:bg-sky-900/50 dark:text-sky-100"
                >
                  {id}
                </span>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-950">
          <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400">
            Topological Order
          </h3>
          {(step.order ?? []).length === 0 ? (
            <p className="font-mono text-xs text-slate-600 dark:text-slate-400">No vertices ordered yet.</p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {step.order.map((id) => (
                <span
                  key={id}
                  className="rounded-md border border-teal-300 bg-teal-100 px-2.5 py-1 font-mono text-xs font-semibold text-teal-950 dark:border-teal-800 dark:bg-teal-900/50 dark:text-teal-100"
                >
                  {id}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default TopologicalSortView
