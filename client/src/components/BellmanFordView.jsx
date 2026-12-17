function formatDist(val) {
  if (val === undefined || val === null || !Number.isFinite(val)) return '∞'
  return String(val)
}

function shortenedSegment(x1, y1, x2, y2, padEnd = 30) {
  const dx = x2 - x1
  const dy = y2 - y1
  const len = Math.hypot(dx, dy)
  if (len === 0) return { x1, y1, x2, y2 }
  const ratio = Math.max(0, (len - padEnd) / len)
  return {
    x1: x1 + (dx / len) * 26,
    y1: y1 + (dy / len) * 26,
    x2: x1 + dx * ratio,
    y2: y1 + dy * ratio,
  }
}

function BellmanFordView({
  nodes = [],
  edges = [],
  startNode = 'A',
  step = null,
  stepIndex = 0,
  totalSteps = 1,
}) {
  if (!step) return null
  const nodeMap = new Map(nodes.map((n) => [n.id, n]))
  const activeU = step.activeEdge?.[0]
  const activeV = step.activeEdge?.[1]

  return (
    <div className="flex min-h-[260px] flex-1 flex-col gap-2 overflow-y-auto rounded-xl border border-slate-200 bg-white p-2.5 lg:min-h-0 dark:border-slate-800 dark:bg-slate-900">
      <div className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-1.5 dark:border-slate-800">
        <p className="text-sm font-medium text-slate-800 dark:text-slate-200">
          {step.description}
        </p>

        <div className="flex flex-wrap items-center gap-2">
          {step.negativeCycleDetected && (
            <span className="rounded-md bg-rose-100 px-2 py-0.5 font-mono text-xs font-semibold text-rose-900 dark:bg-rose-900/60 dark:text-rose-200">
              Negative Cycle!
            </span>
          )}
          <span className="rounded-md bg-amber-100 px-2 py-0.5 font-mono text-xs font-semibold text-amber-900 dark:bg-amber-900/60 dark:text-amber-200">
            Round {step.round} / {Math.max(1, nodes.length - 1)}
          </span>
          <span className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-xs font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-200">
            Step {stepIndex + 1} / {Math.max(1, totalSteps)}
          </span>
        </div>
      </div>

      <div className="flex min-h-[200px] flex-1 items-center justify-center overflow-hidden rounded-lg border border-slate-200 bg-slate-50 p-1.5 lg:min-h-0 dark:border-slate-800 dark:bg-slate-950">
        <svg
          viewBox="45 26 550 240"
          role="img"
          aria-label="Directed weighted graph for Bellman-Ford shortest path"
          className="h-full max-h-[280px] w-full lg:max-h-full"
        >
          <defs>
            <marker
              id="bf-arrow-idle"
              markerWidth="8"
              markerHeight="8"
              refX="6"
              refY="3"
              orient="auto"
            >
              <path d="M0,0 L0,6 L7,3 z" className="fill-slate-400 dark:fill-slate-500" />
            </marker>
            <marker
              id="bf-arrow-active"
              markerWidth="8"
              markerHeight="8"
              refX="6"
              refY="3"
              orient="auto"
            >
              <path d="M0,0 L0,6 L7,3 z" className="fill-teal-700 dark:fill-teal-400" />
            </marker>
            <marker
              id="bf-arrow-error"
              markerWidth="8"
              markerHeight="8"
              refX="6"
              refY="3"
              orient="auto"
            >
              <path d="M0,0 L0,6 L7,3 z" className="fill-rose-700 dark:fill-rose-400" />
            </marker>
          </defs>

          {edges.map(([u, v, w]) => {
            const p1 = nodeMap.get(u)
            const p2 = nodeMap.get(v)
            if (!p1 || !p2) return null

            const isActive = activeU === u && activeV === v
            const isCycleErr = isActive && step.negativeCycleDetected
            const seg = shortenedSegment(p1.x, p1.y, p2.x, p2.y)
            const mx = (p1.x + p2.x) / 2
            const my = (p1.y + p2.y) / 2

            const lineClass = isCycleErr
              ? 'stroke-rose-700 dark:stroke-rose-400'
              : isActive
                ? 'stroke-teal-700 dark:stroke-teal-400'
                : 'stroke-slate-400 dark:stroke-slate-600'

            const marker = isCycleErr
              ? 'url(#bf-arrow-error)'
              : isActive
                ? 'url(#bf-arrow-active)'
                : 'url(#bf-arrow-idle)'

            const rectClass = isCycleErr
              ? 'fill-rose-700 stroke-rose-700'
              : isActive
                ? 'fill-teal-700 stroke-teal-700'
                : w < 0
                  ? 'fill-amber-100 stroke-amber-700 dark:fill-amber-900/80 dark:stroke-amber-400'
                  : 'fill-white stroke-slate-300 dark:fill-slate-900 dark:stroke-slate-600'

            const txtClass =
              isCycleErr || isActive
                ? 'fill-white'
                : w < 0
                  ? 'fill-amber-950 dark:fill-amber-100'
                  : 'fill-slate-800 dark:fill-slate-100'

            return (
              <g key={`${u}-${v}`}>
                <line
                  x1={seg.x1}
                  y1={seg.y1}
                  x2={seg.x2}
                  y2={seg.y2}
                  strokeWidth={isActive ? 3.5 : 2}
                  markerEnd={marker}
                  className={lineClass}
                />
                <rect
                  x={mx - 14}
                  y={my - 11}
                  width={28}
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
            const isTarget = activeV === node.id
            const isSrc = activeU === node.id
            let circleClass =
              'fill-white stroke-slate-400 dark:fill-slate-900 dark:stroke-slate-600'
            let textClass = 'fill-slate-900 dark:fill-slate-100'

            if (isTarget) {
              circleClass = step.negativeCycleDetected
                ? 'fill-rose-100 stroke-rose-700 dark:fill-rose-900/80 dark:stroke-rose-400'
                : 'fill-teal-100 stroke-teal-700 dark:fill-teal-900/80 dark:stroke-teal-400'
              textClass = step.negativeCycleDetected
                ? 'fill-rose-950 dark:fill-rose-100'
                : 'fill-teal-950 dark:fill-teal-100'
            } else if (isSrc) {
              circleClass =
                'fill-amber-100 stroke-amber-700 dark:fill-amber-900/80 dark:stroke-amber-400'
              textClass = 'fill-amber-950 dark:fill-amber-100'
            }

            return (
              <g key={node.id}>
                <circle
                  cx={node.x}
                  cy={node.y}
                  r={26}
                  strokeWidth={2.5}
                  className={circleClass}
                />
                <text
                  x={node.x}
                  y={node.y - 3}
                  textAnchor="middle"
                  className={`font-mono text-base font-bold ${textClass}`}
                >
                  {node.id}
                </text>
                <text
                  x={node.x}
                  y={node.y + 14}
                  textAnchor="middle"
                  className="font-mono text-xs font-semibold fill-slate-700 dark:fill-slate-200"
                >
                  d={formatDist(step.dist?.[node.id])}
                </text>
              </g>
            )
          })}
        </svg>
      </div>

      <div className="shrink-0 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 dark:border-slate-800 dark:bg-slate-950">
        <div className="flex flex-wrap items-center gap-3 overflow-x-auto">
          <h3 className="shrink-0 text-[11px] font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400">
            Distance Table ({startNode})
          </h3>
          <table className="min-w-0 flex-1 text-center font-mono text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-600 dark:border-slate-800 dark:text-slate-400">
                <th className="py-0.5 pr-2 text-left font-medium">Vertex</th>
                {nodes.map((node) => (
                  <th
                    key={node.id}
                    className={`px-2 py-0.5 font-semibold ${
                      activeV === node.id
                        ? 'bg-teal-100 text-teal-950 dark:bg-teal-900/50 dark:text-teal-100'
                        : 'text-slate-900 dark:text-slate-100'
                    }`}
                  >
                    {node.id}
                    {node.id === startNode ? '*' : ''}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              <tr className="border-b border-slate-200/70 dark:border-slate-800/70">
                <td className="py-0.5 pr-2 text-left text-slate-600 dark:text-slate-400">Dist</td>
                {nodes.map((node) => (
                  <td
                    key={node.id}
                    className={`px-2 py-0.5 font-semibold ${
                      activeV === node.id
                        ? 'bg-teal-50 text-teal-900 dark:bg-teal-950/40 dark:text-teal-200'
                        : 'text-slate-800 dark:text-slate-200'
                    }`}
                  >
                    {formatDist(step.dist?.[node.id])}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-0.5 pr-2 text-left text-slate-600 dark:text-slate-400">Prev</td>
                {nodes.map((node) => (
                  <td
                    key={node.id}
                    className={`px-2 py-0.5 text-slate-700 dark:text-slate-300 ${
                      activeV === node.id ? 'bg-teal-50 dark:bg-teal-950/40' : ''
                    }`}
                  >
                    {step.prev?.[node.id] ?? '—'}
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

export default BellmanFordView
