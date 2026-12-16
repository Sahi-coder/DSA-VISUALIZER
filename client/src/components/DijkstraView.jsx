function formatDist(value) {
  if (value === undefined || value === null || !Number.isFinite(value)) return '∞'
  return String(value)
}

function edgeKey(u, v) {
  return u < v ? `${u}-${v}` : `${v}-${u}`
}

function DijkstraView({
  nodes = [],
  edges = [],
  startNode = 'A',
  targetNode = 'F',
  step = null,
  stepIndex = 0,
  totalSteps = 1,
}) {
  const current = step ?? {
    currentNode: null,
    activeEdge: null,
    frontier: [],
    settled: [],
    dist: {},
    prev: {},
    path: [],
    description: '',
  }

  const nodeMap = new Map(nodes.map((n) => [n.id, n]))
  const settledSet = new Set(current.settled ?? [])
  const frontierSet = new Set((current.frontier ?? []).map((item) => item.node))
  const pathNodes = current.path ?? []
  const pathSet = new Set(pathNodes)

  const pathEdgeKeys = new Set()
  for (let i = 0; i < pathNodes.length - 1; i += 1) {
    pathEdgeKeys.add(edgeKey(pathNodes[i], pathNodes[i + 1]))
  }

  const activeEdgeKey =
    current.activeEdge && current.activeEdge.length === 2
      ? edgeKey(current.activeEdge[0], current.activeEdge[1])
      : null

  const sortedFrontier = [...(current.frontier ?? [])].sort(
    (a, b) => a.dist - b.dist || a.node.localeCompare(b.node)
  )

  const targetCost = current.dist?.[targetNode]

  return (
    <div className="flex min-h-[210px] flex-1 flex-col overflow-y-auto rounded-xl border border-slate-200 bg-white p-3 lg:min-h-0 dark:border-slate-800 dark:bg-slate-900">
      <div className="mb-2 flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-2 dark:border-slate-800">
        <p className="text-sm font-medium text-slate-800 dark:text-slate-200">
          {current.description || 'Step through Dijkstra to inspect shortest-path relaxation.'}
        </p>

        <div className="flex flex-wrap items-center gap-2">
          {pathNodes.length > 0 && (
            <span className="rounded-md bg-teal-100 px-2 py-0.5 font-mono text-xs font-semibold text-teal-900 dark:bg-teal-900/60 dark:text-teal-200">
              Path: {pathNodes.join(' -> ')} (cost {formatDist(targetCost)})
            </span>
          )}
          <span className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-xs font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-200">
            Step {stepIndex + 1} / {Math.max(1, totalSteps)}
          </span>
        </div>
      </div>

      <div className="mb-2 flex shrink-0 flex-wrap items-center gap-3 text-xs text-slate-600 dark:text-slate-400">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full border-2 border-teal-700 bg-teal-100 dark:border-teal-400 dark:bg-teal-900/70" />
          Settled / Shortest Path
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full border-2 border-amber-700 bg-amber-100 dark:border-amber-400 dark:bg-amber-900/70" />
          Current / Relaxing Edge
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full border-2 border-sky-700 bg-sky-100 dark:border-sky-400 dark:bg-sky-900/70" />
          In Frontier Queue
        </span>
      </div>

      <div className="flex min-h-[140px] flex-1 items-center justify-center overflow-hidden rounded-lg border border-slate-200 bg-slate-50 p-2 lg:min-h-0 dark:border-slate-800 dark:bg-slate-950">
        <svg
          viewBox="0 0 640 290"
          role="img"
          aria-label="Weighted graph visualization for Dijkstra shortest path"
          className="mx-auto h-full max-h-[240px] w-full max-w-2xl lg:max-h-full"
        >
          {edges.map(([u, v, w]) => {
            const p1 = nodeMap.get(u)
            const p2 = nodeMap.get(v)
            if (!p1 || !p2) return null

            const key = edgeKey(u, v)
            const onPath = pathEdgeKeys.has(key)
            const isActive = activeEdgeKey === key
            const mx = (p1.x + p2.x) / 2
            const my = (p1.y + p2.y) / 2

            const lineClass = onPath
              ? 'stroke-teal-700 dark:stroke-teal-400'
              : isActive
                ? 'stroke-amber-600 dark:stroke-amber-400'
                : 'stroke-slate-300 dark:stroke-slate-700'

            const badgeRectClass = onPath
              ? 'fill-teal-700 stroke-teal-700 dark:fill-teal-600 dark:stroke-teal-500'
              : isActive
                ? 'fill-amber-700 stroke-amber-700 dark:fill-amber-600 dark:stroke-amber-500'
                : 'fill-white stroke-slate-300 dark:fill-slate-900 dark:stroke-slate-600'

            const badgeTextClass =
              onPath || isActive
                ? 'fill-white'
                : 'fill-slate-800 dark:fill-slate-100'

            return (
              <g key={key}>
                <line
                  x1={p1.x}
                  y1={p1.y}
                  x2={p2.x}
                  y2={p2.y}
                  strokeWidth={onPath ? 4 : isActive ? 3.5 : 2}
                  className={lineClass}
                />
                <rect
                  x={mx - 13}
                  y={my - 11}
                  width={26}
                  height={22}
                  rx={6}
                  strokeWidth={1.5}
                  className={badgeRectClass}
                />
                <text
                  x={mx}
                  y={my + 4}
                  textAnchor="middle"
                  className={`font-mono text-xs font-semibold ${badgeTextClass}`}
                >
                  {w}
                </text>
              </g>
            )
          })}

          {nodes.map((node) => {
            const isCurrent = current.currentNode === node.id
            const onPath = pathSet.has(node.id)
            const isSettled = settledSet.has(node.id)
            const inFrontier = frontierSet.has(node.id)

            let circleClass =
              'fill-white stroke-slate-400 dark:fill-slate-900 dark:stroke-slate-600'
            let textClass = 'fill-slate-900 dark:fill-slate-100'

            if (isCurrent) {
              circleClass =
                'fill-amber-100 stroke-amber-700 dark:fill-amber-900/80 dark:stroke-amber-400'
              textClass = 'fill-amber-950 dark:fill-amber-100'
            } else if (onPath || isSettled) {
              circleClass =
                'fill-teal-100 stroke-teal-700 dark:fill-teal-900/80 dark:stroke-teal-400'
              textClass = 'fill-teal-950 dark:fill-teal-100'
            } else if (inFrontier) {
              circleClass =
                'fill-sky-100 stroke-sky-700 dark:fill-sky-900/80 dark:stroke-sky-400'
              textClass = 'fill-sky-950 dark:fill-sky-100'
            }

            const distLabel = formatDist(current.dist?.[node.id])

            return (
              <g key={node.id}>
                <circle
                  cx={node.x}
                  cy={node.y}
                  r={25}
                  strokeWidth={2.5}
                  className={circleClass}
                />
                <text
                  x={node.x}
                  y={node.y - 2}
                  textAnchor="middle"
                  className={`font-mono text-sm font-bold ${textClass}`}
                >
                  {node.id}
                </text>
                <text
                  x={node.x}
                  y={node.y + 14}
                  textAnchor="middle"
                  className="font-mono text-[11px] font-semibold fill-slate-700 dark:fill-slate-200"
                >
                  d={distLabel}
                </text>
              </g>
            )
          })}
        </svg>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-950">
          <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400">
            Distance Table (Start: {startNode}, Target: {targetNode})
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left font-mono text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-600 dark:border-slate-800 dark:text-slate-400">
                  <th className="py-1.5 pr-3">Node</th>
                  <th className="py-1.5 pr-3">Dist</th>
                  <th className="py-1.5 pr-3">Prev</th>
                  <th className="py-1.5">State</th>
                </tr>
              </thead>
              <tbody>
                {nodes.map((node) => {
                  const isCurrent = current.currentNode === node.id
                  const isSettled = settledSet.has(node.id)
                  const inFrontier = frontierSet.has(node.id)
                  const onPath = pathSet.has(node.id)
                  const stateLabel = isSettled
                    ? 'Settled'
                    : inFrontier
                      ? 'Frontier'
                      : 'Unvisited'

                  const rowHighlight = isCurrent
                    ? 'bg-amber-50 dark:bg-amber-950/30'
                    : onPath
                      ? 'bg-teal-50 dark:bg-teal-950/30'
                      : ''

                  return (
                    <tr
                      key={node.id}
                      className={`border-b border-slate-200/70 last:border-b-0 dark:border-slate-800/70 ${rowHighlight}`}
                    >
                      <td className="py-1.5 pr-3 font-semibold text-slate-900 dark:text-slate-100">
                        {node.id}
                        {node.id === startNode ? ' (S)' : ''}
                        {node.id === targetNode ? ' (T)' : ''}
                      </td>
                      <td className="py-1.5 pr-3 text-slate-800 dark:text-slate-200">
                        {formatDist(current.dist?.[node.id])}
                      </td>
                      <td className="py-1.5 pr-3 text-slate-700 dark:text-slate-300">
                        {current.prev?.[node.id] ?? '—'}
                      </td>
                      <td className="py-1.5 text-slate-700 dark:text-slate-300">
                        {stateLabel}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>

        <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-950">
          <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400">
            Priority Queue (Min-Heap Frontier)
          </h3>
          {sortedFrontier.length === 0 ? (
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Queue is currently empty.
            </p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {sortedFrontier.map((entry, idx) => (
                <span
                  key={`${entry.node}-${entry.dist}-${idx}`}
                  className="rounded-md border border-sky-300 bg-sky-100 px-2.5 py-1 font-mono text-xs font-semibold text-sky-900 dark:border-sky-800 dark:bg-sky-900/50 dark:text-sky-100"
                >
                  ({entry.node}: {entry.dist})
                </span>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default DijkstraView
