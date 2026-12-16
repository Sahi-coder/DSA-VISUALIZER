const LEGEND_ITEMS = [
  { label: 'Unvisited', colorClass: 'bg-slate-200 border border-slate-400 dark:bg-slate-800 dark:border-slate-600' },
  { label: 'Current', colorClass: 'bg-amber-500 dark:bg-amber-400' },
  { label: 'In Frontier', colorClass: 'bg-sky-500 dark:bg-sky-400' },
  { label: 'Visited', colorClass: 'bg-teal-600 dark:bg-teal-500' },
]

function isActiveEdge(u, v, activeEdge) {
  if (!activeEdge) return false
  const [a, b] = activeEdge
  return (u === a && v === b) || (u === b && v === a)
}

function getNodeColors(nodeId, step) {
  if (step.currentNode === nodeId) {
    return {
      circle: 'fill-amber-100 stroke-amber-500 dark:fill-amber-900/60 dark:stroke-amber-400',
      text: 'fill-amber-950 dark:fill-amber-100',
    }
  }
  if (step.order.includes(nodeId)) {
    return {
      circle: 'fill-teal-100 stroke-teal-600 dark:fill-teal-900/60 dark:stroke-teal-400',
      text: 'fill-teal-950 dark:fill-teal-100',
    }
  }
  if (step.frontier.includes(nodeId) || step.visited.includes(nodeId)) {
    return {
      circle: 'fill-sky-100 stroke-sky-600 dark:fill-sky-900/50 dark:stroke-sky-400',
      text: 'fill-sky-950 dark:fill-sky-100',
    }
  }
  return {
    circle: 'fill-slate-100 stroke-slate-400 dark:fill-slate-800 dark:stroke-slate-600',
    text: 'fill-slate-900 dark:fill-slate-100',
  }
}

function GraphSvgView({ nodes, edges, adjacency, step, stepIndex, totalSteps }) {
  if (!step) {
    return null
  }

  const coordsById = new Map(nodes.map((node) => [node.id, node]))

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-2">
      <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 dark:border-slate-800 dark:bg-slate-900">
        <p className="text-sm font-medium text-slate-800 dark:text-slate-200">
          {step.description}
        </p>

        <div className="flex items-center gap-3 text-xs font-medium text-slate-600 dark:text-slate-400">
          <span>
            Step {stepIndex + 1} / {totalSteps}
          </span>
        </div>
      </div>

      <div className="flex min-h-[210px] flex-1 flex-col overflow-y-auto rounded-xl border border-slate-200 bg-white p-3 lg:min-h-0 dark:border-slate-800 dark:bg-slate-900">
        <div className="mb-2 flex shrink-0 flex-wrap items-center gap-3 text-xs text-slate-600 dark:text-slate-300">
          {LEGEND_ITEMS.map((item) => (
            <div key={item.label} className="flex items-center gap-1.5">
              <span className={`inline-block h-2.5 w-2.5 rounded-sm ${item.colorClass}`} />
              <span>{item.label}</span>
            </div>
          ))}
        </div>

        <div className="flex min-h-[140px] flex-1 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 p-2 lg:min-h-0 dark:border-slate-800 dark:bg-slate-950">
          <svg
            viewBox="0 0 640 290"
            role="img"
            aria-label="Graph traversal visualization"
            className="h-full max-h-[240px] w-full lg:max-h-full"
          >
            {edges.map(([u, v]) => {
              const from = coordsById.get(u)
              const to = coordsById.get(v)
              if (!from || !to) return null
              const active = isActiveEdge(u, v, step.activeEdge)

              return (
                <line
                  key={`${u}-${v}`}
                  x1={from.x}
                  y1={from.y}
                  x2={to.x}
                  y2={to.y}
                  strokeWidth={active ? '3.5' : '2'}
                  className={
                    active
                      ? 'stroke-amber-500 dark:stroke-amber-400'
                      : 'stroke-slate-300 dark:stroke-slate-700'
                  }
                />
              )
            })}

            {nodes.map((node) => {
              const colors = getNodeColors(node.id, step)
              return (
                <g key={node.id}>
                  <circle
                    cx={node.x}
                    cy={node.y}
                    r="21"
                    strokeWidth="2.5"
                    className={colors.circle}
                  />
                  <text
                    x={node.x}
                    y={node.y + 5}
                    textAnchor="middle"
                    className={`font-mono text-sm font-semibold ${colors.text}`}
                  >
                    {node.id}
                  </text>
                </g>
              )
            })}
          </svg>
        </div>

        <div className="mt-2.5 grid shrink-0 gap-2.5 sm:grid-cols-2">
          <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-950">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Live {step.frontierLabel} ({step.frontierLabel === 'Queue' ? 'Front -> Rear' : 'Bottom -> Top'})
            </h3>
            <div className="mt-2 flex min-h-7 flex-wrap items-center gap-1.5">
              {step.frontier.length === 0 ? (
                <span className="text-xs text-slate-400 dark:text-slate-500">
                  Empty
                </span>
              ) : (
                step.frontier.map((id, idx) => (
                  <span
                    key={`${id}-${idx}`}
                    className="rounded border border-sky-300 bg-sky-100 px-2 py-0.5 font-mono text-xs font-semibold text-sky-900 dark:border-sky-700 dark:bg-sky-900/50 dark:text-sky-200"
                  >
                    {id}
                  </span>
                ))
              )}
            </div>
          </div>

          <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-950">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Visited Order
            </h3>
            <div className="mt-2 flex min-h-7 flex-wrap items-center gap-1.5">
              {step.order.length === 0 ? (
                <span className="text-xs text-slate-400 dark:text-slate-500">
                  Not started
                </span>
              ) : (
                step.order.map((id, idx) => (
                  <span
                    key={`${id}-${idx}`}
                    className="rounded border border-teal-300 bg-teal-100 px-2 py-0.5 font-mono text-xs font-semibold text-teal-900 dark:border-teal-700 dark:bg-teal-900/50 dark:text-teal-200"
                  >
                    {id}
                  </span>
                ))
              )}
            </div>
          </div>
        </div>

        <div className="mt-3 rounded-lg border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-950">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Adjacency List
          </h3>
          <div className="mt-2 flex flex-wrap gap-x-5 gap-y-1 font-mono text-xs text-slate-700 dark:text-slate-300">
            {Object.entries(adjacency).map(([nodeId, neighbors]) => (
              <span key={nodeId}>
                <strong className="text-slate-900 dark:text-slate-100">{nodeId}:</strong>{' '}
                {neighbors.length > 0 ? neighbors.join(', ') : '—'}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

export default GraphSvgView
