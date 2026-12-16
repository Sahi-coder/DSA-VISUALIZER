import { computeTreeLayout } from '../algorithms/trees/bst'

const LEGEND_ITEMS = [
  { label: 'Node', colorClass: 'bg-slate-200 border border-slate-400 dark:bg-slate-800 dark:border-slate-600' },
  { label: 'Visiting', colorClass: 'bg-amber-500 dark:bg-amber-400' },
  { label: 'Inserted / Found', colorClass: 'bg-teal-600 dark:bg-teal-500' },
  { label: 'Visited', colorClass: 'bg-sky-600 dark:bg-sky-500' },
]

function getNodeColors(value, step) {
  if (step.foundValue === value || step.insertedValue === value) {
    return {
      circle: 'fill-teal-100 stroke-teal-600 dark:fill-teal-900/60 dark:stroke-teal-400',
      text: 'fill-teal-950 dark:fill-teal-100',
    }
  }
  if (step.activeValue === value) {
    return {
      circle: 'fill-amber-100 stroke-amber-500 dark:fill-amber-900/60 dark:stroke-amber-400',
      text: 'fill-amber-950 dark:fill-amber-100',
    }
  }
  if (step.visitedValues.includes(value)) {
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

function BstSvgView({ step, stepIndex, totalSteps }) {
  if (!step) {
    return null
  }

  const isError = step.highlightRole === 'error'
  const layout = computeTreeLayout(step.root, 720, 74)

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
          <span>Nodes: {layout.nodes.length}</span>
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

        <div className="flex min-h-[150px] flex-1 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 p-2 lg:min-h-0 dark:border-slate-800 dark:bg-slate-950">
          {layout.nodes.length === 0 ? (
            <div className="flex h-44 items-center justify-center text-sm text-slate-500 dark:text-slate-400">
              Tree is empty — insert a number to build the BST.
            </div>
          ) : (
            <svg
              viewBox={`0 0 720 ${layout.height}`}
              role="img"
              aria-label="Binary Search Tree visualization"
              className="h-full max-h-[260px] w-full lg:max-h-full"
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
                const colors = getNodeColors(node.value, step)
                return (
                  <g key={node.value}>
                    <circle
                      cx={node.x}
                      cy={node.y}
                      r="20"
                      strokeWidth="2.5"
                      className={colors.circle}
                    />
                    <text
                      x={node.x}
                      y={node.y + 5}
                      textAnchor="middle"
                      className={`font-mono text-sm font-semibold ${colors.text}`}
                    >
                      {node.value}
                    </text>
                  </g>
                )
              })}
            </svg>
          )}
        </div>

        {step.traversalOrder.length > 0 && (
          <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-slate-200 pt-3 dark:border-slate-800">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Traversal Output:
            </span>
            {step.traversalOrder.map((val, idx) => (
              <span
                key={`${val}-${idx}`}
                className="rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 font-mono text-xs font-medium text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                {val}
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default BstSvgView
