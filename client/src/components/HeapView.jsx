import { computeHeapTreeLayout } from '../algorithms/trees/heap'

const LEGEND_ITEMS = [
  { label: 'Node', colorClass: 'bg-slate-200 border border-slate-400 dark:bg-slate-800 dark:border-slate-600' },
  { label: 'Comparing / Moving', colorClass: 'bg-amber-500 dark:bg-amber-400' },
  { label: 'Swapping', colorClass: 'bg-indigo-600 dark:bg-indigo-400' },
  { label: 'Inserted / Restored', colorClass: 'bg-teal-600 dark:bg-teal-500' },
  { label: 'Extracting', colorClass: 'bg-rose-600 dark:bg-rose-500' },
]

function getNodeColors(index, step) {
  if (step.swappingIndices?.includes(index)) {
    return {
      svg: 'fill-indigo-100 stroke-indigo-600 dark:fill-indigo-900/60 dark:stroke-indigo-400',
      svgText: 'fill-indigo-950 dark:fill-indigo-100',
      box: 'border-indigo-600 bg-indigo-100 text-indigo-950 dark:border-indigo-400 dark:bg-indigo-900/50 dark:text-indigo-100',
    }
  }
  if (step.activeIndices?.includes(index)) {
    if (step.highlightRole === 'entering') {
      return {
        svg: 'fill-teal-100 stroke-teal-600 dark:fill-teal-900/60 dark:stroke-teal-400',
        svgText: 'fill-teal-950 dark:fill-teal-100',
        box: 'border-teal-600 bg-teal-100 text-teal-950 dark:border-teal-400 dark:bg-teal-900/50 dark:text-teal-100',
      }
    }
    if (step.highlightRole === 'leaving') {
      return {
        svg: 'fill-rose-100 stroke-rose-600 dark:fill-rose-900/60 dark:stroke-rose-400',
        svgText: 'fill-rose-950 dark:fill-rose-100',
        box: 'border-rose-600 bg-rose-100 text-rose-950 dark:border-rose-400 dark:bg-rose-900/50 dark:text-rose-100',
      }
    }
    return {
      svg: 'fill-amber-100 stroke-amber-500 dark:fill-amber-900/60 dark:stroke-amber-400',
      svgText: 'fill-amber-950 dark:fill-amber-100',
      box: 'border-amber-500 bg-amber-100 text-amber-950 dark:border-amber-400 dark:bg-amber-900/50 dark:text-amber-100',
    }
  }
  return {
    svg: 'fill-slate-100 stroke-slate-400 dark:fill-slate-800 dark:stroke-slate-600',
    svgText: 'fill-slate-900 dark:fill-slate-100',
    box: 'border-slate-300 bg-slate-100 text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100',
  }
}

function HeapView({ step, stepIndex, totalSteps }) {
  if (!step) {
    return null
  }

  const isError = step.highlightRole === 'error'
  const layout = computeHeapTreeLayout(step.items, 720, 72)

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-2">
      <div
        className={`flex shrink-0 flex-wrap items-center justify-between gap-2 rounded-xl border px-3 py-2 ${
          isError
            ? 'border-rose-300 bg-rose-50 dark:border-rose-800 dark:bg-rose-950/50'
            : 'border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900'
        }`}
      >
        <p
          className={`text-sm font-medium ${
            isError
              ? 'text-rose-800 dark:text-rose-200'
              : 'text-slate-800 dark:text-slate-200'
          }`}
        >
          {step.description}
        </p>

        <div className="flex flex-wrap items-center gap-3 text-xs font-medium text-slate-600 dark:text-slate-400">
          {step.output !== null && step.output !== undefined && (
            <span className="rounded bg-teal-100 px-2 py-0.5 font-mono text-teal-800 dark:bg-teal-900/50 dark:text-teal-300">
              Extracted: {step.output}
            </span>
          )}
          <span className="uppercase">{step.mode === 'max' ? 'Max Heap' : 'Min Heap'}</span>
          <span>Size: {step.items.length}</span>
          <span>
            Step {stepIndex + 1} / {totalSteps}
          </span>
        </div>
      </div>

      <div className="flex min-h-[210px] flex-1 flex-col gap-2.5 overflow-y-auto rounded-xl border border-slate-200 bg-white p-3 lg:min-h-0 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex shrink-0 flex-wrap items-center gap-3 text-xs text-slate-600 dark:text-slate-300">
          {LEGEND_ITEMS.map((item) => (
            <div key={item.label} className="flex items-center gap-1.5">
              <span className={`inline-block h-2.5 w-2.5 rounded-sm ${item.colorClass}`} />
              <span>{item.label}</span>
            </div>
          ))}
        </div>

        <div className="flex min-h-[140px] flex-1 items-center justify-center overflow-hidden rounded-xl border border-slate-200 bg-slate-50 p-2 lg:min-h-0 dark:border-slate-800 dark:bg-slate-950">
          {step.items.length === 0 ? (
            <div className="flex h-44 w-full items-center justify-center text-sm text-slate-500 dark:text-slate-400">
              Heap is empty
            </div>
          ) : (
            <svg
              viewBox={`0 0 720 ${layout.height}`}
              role="img"
              aria-label={`Binary heap tree with ${step.items.length} nodes`}
              className="h-full max-h-[250px] w-full max-w-3xl lg:max-h-full"
            >
              {layout.edges.map((edge) => (
                <line
                  key={edge.id}
                  x1={edge.x1}
                  y1={edge.y1}
                  x2={edge.x2}
                  y2={edge.y2}
                  strokeWidth="2"
                  className="stroke-slate-300 dark:stroke-slate-700"
                />
              ))}

              {layout.nodes.map((node) => {
                const colors = getNodeColors(node.index, step)
                return (
                  <g key={node.index}>
                    <circle
                      cx={node.x}
                      cy={node.y}
                      r="20"
                      strokeWidth="2"
                      className={colors.svg}
                    />
                    <text
                      x={node.x}
                      y={node.y + 4}
                      textAnchor="middle"
                      className={`font-mono text-sm font-semibold ${colors.svgText}`}
                    >
                      {node.value}
                    </text>
                    <text
                      x={node.x}
                      y={node.y + 32}
                      textAnchor="middle"
                      className="fill-slate-600 font-mono text-[10px] dark:fill-slate-400"
                    >
                      [{node.index}]
                    </text>
                  </g>
                )
              })}
            </svg>
          )}
        </div>

        <div className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400">
            Underlying Array (parent = floor((i - 1) / 2), left = 2i + 1, right = 2i + 2)
          </p>
          <div className="flex flex-wrap items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-950">
            {step.items.length === 0 ? (
              <span className="text-xs text-slate-500 dark:text-slate-400">[]</span>
            ) : (
              step.items.map((value, idx) => {
                const colors = getNodeColors(idx, step)
                return (
                  <div key={idx} className="flex flex-col items-center gap-1">
                    <div
                      className={`flex h-11 min-w-12 items-center justify-center rounded-lg border-2 px-2.5 font-mono text-sm font-semibold ${colors.box}`}
                    >
                      {value}
                    </div>
                    <span className="font-mono text-[10px] text-slate-600 dark:text-slate-400">
                      [{idx}]
                    </span>
                  </div>
                )
              })
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default HeapView
