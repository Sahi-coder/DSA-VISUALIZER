function edgeKey(u, v) {
  return u < v ? `${u}-${v}` : `${v}-${u}`
}

function MstView({ nodes = [], edges = [], mode = 'prim', step = null, stepIndex = 0, totalSteps = 1 }) {
  if (!step) return null
  const nodeMap = new Map(nodes.map((n) => [n.id, n]))
  const visitedSet = new Set(step.visited ?? [])
  const mstKeys = new Set((step.mstEdges ?? []).map(([u, v]) => edgeKey(u, v)))
  const candKey = step.candidateEdge ? edgeKey(step.candidateEdge[0], step.candidateEdge[1]) : null
  const rejKey = step.rejectedEdge ? edgeKey(step.rejectedEdge[0], step.rejectedEdge[1]) : null

  return (
    <div className="flex min-h-[210px] flex-1 flex-col overflow-y-auto rounded-xl border border-slate-200 bg-white p-3 lg:min-h-0 dark:border-slate-800 dark:bg-slate-900">
      <div className="mb-2 flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-2 dark:border-slate-800">
        <p className="text-sm font-medium text-slate-800 dark:text-slate-200">
          {step.description}
        </p>

        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-md bg-teal-100 px-2 py-0.5 font-mono text-xs font-semibold text-teal-900 dark:bg-teal-900/60 dark:text-teal-200">
            MST Cost: {step.totalWeight}
          </span>
          <span className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-xs font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-200">
            Edges: {step.mstEdges.length} / {Math.max(0, nodes.length - 1)} | Step {stepIndex + 1} / {Math.max(1, totalSteps)}
          </span>
        </div>
      </div>

      <div className="flex min-h-[140px] flex-1 items-center justify-center overflow-hidden rounded-lg border border-slate-200 bg-slate-50 p-2 lg:min-h-0 dark:border-slate-800 dark:bg-slate-950">
        <svg
          viewBox="0 0 640 280"
          role="img"
          aria-label={`Weighted graph visualization for ${mode === 'kruskal' ? "Kruskal's" : "Prim's"} MST`}
          className="mx-auto h-full max-h-[240px] w-full max-w-2xl lg:max-h-full"
        >
          {edges.map(([u, v, w]) => {
            const p1 = nodeMap.get(u)
            const p2 = nodeMap.get(v)
            if (!p1 || !p2) return null
            const k = edgeKey(u, v)
            const inMst = mstKeys.has(k)
            const isCand = candKey === k
            const isRej = rejKey === k
            const mx = (p1.x + p2.x) / 2
            const my = (p1.y + p2.y) / 2

            const lineClass = isRej
              ? 'stroke-rose-600 dark:stroke-rose-400'
              : inMst || isCand
                ? 'stroke-teal-700 dark:stroke-teal-400'
                : 'stroke-slate-300 dark:stroke-slate-700'

            const rectClass = isRej
              ? 'fill-rose-700 stroke-rose-700'
              : inMst || isCand
                ? 'fill-teal-700 stroke-teal-700'
                : 'fill-white stroke-slate-300 dark:fill-slate-900 dark:stroke-slate-600'

            const txtClass =
              isRej || inMst || isCand ? 'fill-white' : 'fill-slate-800 dark:fill-slate-100'

            return (
              <g key={k}>
                <line
                  x1={p1.x}
                  y1={p1.y}
                  x2={p2.x}
                  y2={p2.y}
                  strokeWidth={inMst || isCand ? 4 : isRej ? 3.5 : 2}
                  className={lineClass}
                />
                <rect
                  x={mx - 13}
                  y={my - 11}
                  width={26}
                  height={22}
                  rx={6}
                  strokeWidth={1.5}
                  className={rectClass}
                />
                <text
                  x={mx}
                  y={my + 4}
                  textAnchor="middle"
                  className={`font-mono text-xs font-bold ${txtClass}`}
                >
                  {w}
                </text>
              </g>
            )
          })}

          {nodes.map((node) => {
            const inMst = visitedSet.has(node.id)
            return (
              <g key={node.id}>
                <circle
                  cx={node.x}
                  cy={node.y}
                  r={22}
                  strokeWidth={2.5}
                  className={
                    inMst
                      ? 'fill-teal-100 stroke-teal-700 dark:fill-teal-900/80 dark:stroke-teal-400'
                      : 'fill-white stroke-slate-400 dark:fill-slate-900 dark:stroke-slate-600'
                  }
                />
                <text
                  x={node.x}
                  y={node.y + 5}
                  textAnchor="middle"
                  className={`font-mono text-sm font-bold ${
                    inMst
                      ? 'fill-teal-950 dark:fill-teal-100'
                      : 'fill-slate-900 dark:fill-slate-100'
                  }`}
                >
                  {node.id}
                </text>
              </g>
            )
          })}
        </svg>
      </div>

      <div className="mt-2.5 shrink-0 rounded-lg border border-slate-200 bg-slate-50 p-2.5 dark:border-slate-800 dark:bg-slate-950">
        <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400">
          Accepted MST Edges ({step.mstEdges.length})
        </h3>
        {step.mstEdges.length === 0 ? (
          <p className="font-mono text-xs text-slate-600 dark:text-slate-400">
            No edges selected yet.
          </p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {step.mstEdges.map(([u, v, w]) => (
              <span
                key={`${u}-${v}`}
                className="rounded-md border border-teal-300 bg-teal-100 px-2.5 py-1 font-mono text-xs font-semibold text-teal-950 dark:border-teal-800 dark:bg-teal-900/50 dark:text-teal-100"
              >
                {u}—{v} ({w})
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default MstView
