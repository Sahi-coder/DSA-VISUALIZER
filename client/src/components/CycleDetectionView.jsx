function shortenSegment(x1, y1, x2, y2, directed) {
  const dx = x2 - x1
  const dy = y2 - y1
  const len = Math.hypot(dx, dy)
  if (len === 0) return { x1, y1, x2, y2 }
  const padEnd = directed ? 27 : 23
  const r = Math.max(0, (len - padEnd) / len)
  return {
    x1: x1 + (dx / len) * 23,
    y1: y1 + (dy / len) * 23,
    x2: x1 + dx * r,
    y2: y1 + dy * r,
  }
}

function CycleDetectionView({ nodes = [], edges = [], directed = true, step = null, stepIndex = 0, totalSteps = 1 }) {
  if (!step) return null
  const nodeMap = new Map(nodes.map((n) => [n.id, n]))
  const cycU = step.cycleEdge?.[0]
  const cycV = step.cycleEdge?.[1]

  return (
    <div className="flex min-h-[210px] flex-1 flex-col overflow-y-auto rounded-xl border border-slate-200 bg-white p-3 lg:min-h-0 dark:border-slate-800 dark:bg-slate-900">
      <div className="mb-2 flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-2 dark:border-slate-800">
        <p className="text-sm font-medium text-slate-800 dark:text-slate-200">
          {step.description}
        </p>

        <div className="flex flex-wrap items-center gap-2">
          {step.done && (
            <span
              className={`rounded-md px-2 py-0.5 font-mono text-xs font-semibold ${
                step.hasCycle
                  ? 'bg-rose-100 text-rose-900 dark:bg-rose-900/60 dark:text-rose-200'
                  : 'bg-teal-100 text-teal-900 dark:bg-teal-900/60 dark:text-teal-200'
              }`}
            >
              {step.hasCycle ? 'Cycle Found' : 'Acyclic'}
            </span>
          )}
          <span className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-xs font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-200">
            Step {stepIndex + 1} / {Math.max(1, totalSteps)}
          </span>
        </div>
      </div>

      <div className="mb-2 flex shrink-0 flex-wrap items-center gap-3 text-xs text-slate-600 dark:text-slate-400">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full border-2 border-slate-400 bg-white dark:border-slate-600 dark:bg-slate-900" />
          Unvisited (0)
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full border-2 border-amber-700 bg-amber-100 dark:border-amber-400 dark:bg-amber-900/70" />
          Visiting / On Stack (1)
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full border-2 border-teal-700 bg-teal-100 dark:border-teal-400 dark:bg-teal-900/70" />
          Done / Safe (2)
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded border-2 border-rose-700 bg-rose-100 dark:border-rose-400 dark:bg-rose-900/70" />
          Cycle Back-Edge
        </span>
      </div>

      <div className="flex min-h-[140px] flex-1 items-center justify-center overflow-hidden rounded-lg border border-slate-200 bg-slate-50 p-2 lg:min-h-0 dark:border-slate-800 dark:bg-slate-950">
        <svg
          viewBox="0 0 640 280"
          role="img"
          aria-label="Graph visualization for Cycle Detection"
          className="mx-auto h-full max-h-[260px] w-full max-w-2xl lg:max-h-full"
        >
          <defs>
            <marker id="cyc-arrow" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto">
              <path d="M0,0 L0,6 L7,3 z" className="fill-slate-500 dark:fill-slate-400" />
            </marker>
            <marker id="cyc-arrow-err" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto">
              <path d="M0,0 L0,6 L7,3 z" className="fill-rose-700 dark:fill-rose-400" />
            </marker>
          </defs>

          {edges.map(([u, v]) => {
            const p1 = nodeMap.get(u)
            const p2 = nodeMap.get(v)
            if (!p1 || !p2) return null
            const isCycle =
              (cycU === u && cycV === v) || (!directed && cycU === v && cycV === u)
            const seg = shortenSegment(p1.x, p1.y, p2.x, p2.y, directed)
            return (
              <line
                key={`${u}-${v}`}
                x1={seg.x1}
                y1={seg.y1}
                x2={seg.x2}
                y2={seg.y2}
                strokeWidth={isCycle ? 4 : 2}
                markerEnd={directed ? (isCycle ? 'url(#cyc-arrow-err)' : 'url(#cyc-arrow)') : undefined}
                className={
                  isCycle
                    ? 'stroke-rose-700 dark:stroke-rose-400'
                    : 'stroke-slate-400 dark:stroke-slate-600'
                }
              />
            )
          })}

          {nodes.map((node) => {
            const stateVal = step.colors?.[node.id] ?? 0
            let circleClass =
              'fill-white stroke-slate-400 dark:fill-slate-900 dark:stroke-slate-600'
            let textClass = 'fill-slate-900 dark:fill-slate-100'
            if (stateVal === 1) {
              circleClass =
                'fill-amber-100 stroke-amber-700 dark:fill-amber-900/80 dark:stroke-amber-400'
              textClass = 'fill-amber-950 dark:fill-amber-100'
            } else if (stateVal === 2) {
              circleClass =
                'fill-teal-100 stroke-teal-700 dark:fill-teal-900/80 dark:stroke-teal-400'
              textClass = 'fill-teal-950 dark:fill-teal-100'
            }

            return (
              <g key={node.id}>
                <circle cx={node.x} cy={node.y} r={22} strokeWidth={2.5} className={circleClass} />
                <text
                  x={node.x}
                  y={node.y + 5}
                  textAnchor="middle"
                  className={`font-mono text-sm font-bold ${textClass}`}
                >
                  {node.id}
                </text>
              </g>
            )
          })}
        </svg>
      </div>
    </div>
  )
}

export default CycleDetectionView
