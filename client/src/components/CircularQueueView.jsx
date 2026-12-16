const LEGEND_ITEMS = [
  { label: 'Occupied', colorClass: 'bg-slate-200 border border-slate-400 dark:bg-slate-800 dark:border-slate-600' },
  { label: 'Empty Slot', colorClass: 'border border-dashed border-slate-400 bg-white dark:border-slate-600 dark:bg-slate-950' },
  { label: 'Enqueued', colorClass: 'bg-teal-600 dark:bg-teal-500' },
  { label: 'Pointer / Peek', colorClass: 'bg-amber-500 dark:bg-amber-400' },
  { label: 'Dequeuing', colorClass: 'bg-rose-600 dark:bg-rose-500' },
]

function getSvgSlotColors(index, value, step) {
  if (step.activeIndex === index) {
    if (step.highlightRole === 'entering') {
      return {
        box: 'fill-teal-100 stroke-teal-600 dark:fill-teal-900/60 dark:stroke-teal-400',
        text: 'fill-teal-950 dark:fill-teal-100',
      }
    }
    if (step.highlightRole === 'peeking') {
      return {
        box: 'fill-amber-100 stroke-amber-500 dark:fill-amber-900/60 dark:stroke-amber-400',
        text: 'fill-amber-950 dark:fill-amber-100',
      }
    }
    if (step.highlightRole === 'leaving') {
      return {
        box: 'fill-rose-100 stroke-rose-600 dark:fill-rose-900/60 dark:stroke-rose-400',
        text: 'fill-rose-950 dark:fill-rose-100',
      }
    }
  }
  if (value === null) {
    return {
      box: 'fill-white stroke-slate-300 dark:fill-slate-950 dark:stroke-slate-700',
      text: 'fill-slate-500 dark:fill-slate-400',
    }
  }
  return {
    box: 'fill-slate-100 stroke-slate-400 dark:fill-slate-800 dark:stroke-slate-600',
    text: 'fill-slate-900 dark:fill-slate-100',
  }
}

function getArrayBoxClass(index, value, step) {
  if (step.activeIndex === index) {
    if (step.highlightRole === 'entering') {
      return 'border-teal-600 bg-teal-100 text-teal-950 dark:border-teal-400 dark:bg-teal-900/50 dark:text-teal-100'
    }
    if (step.highlightRole === 'peeking') {
      return 'border-amber-500 bg-amber-100 text-amber-950 dark:border-amber-400 dark:bg-amber-900/50 dark:text-amber-100'
    }
    if (step.highlightRole === 'leaving') {
      return 'border-rose-600 bg-rose-100 text-rose-950 dark:border-rose-400 dark:bg-rose-900/50 dark:text-rose-100'
    }
  }
  if (value === null) {
    return 'border-dashed border-slate-300 bg-white text-slate-500 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-400'
  }
  return 'border-slate-300 bg-slate-100 text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100'
}

function CircularQueueView({ step, stepIndex, totalSteps }) {
  if (!step) {
    return null
  }

  const { slots, front, rear, count, capacity } = step.state
  const isError = step.highlightRole === 'error'
  const cx = 180
  const cy = 160
  const radius = 104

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
              Output: {step.output}
            </span>
          )}
          <span className="font-mono">front: {count > 0 ? front : '-'}</span>
          <span className="font-mono">rear: {count > 0 ? rear : '-'}</span>
          <span>
            Size: {count}/{capacity}
          </span>
          <span>
            Step {stepIndex + 1} / {totalSteps}
          </span>
        </div>
      </div>

      <div className="flex min-h-[200px] flex-1 flex-col overflow-y-auto rounded-xl border border-slate-200 bg-white p-3 sm:p-4 lg:min-h-0 dark:border-slate-800 dark:bg-slate-900">
        <div className="mb-3 flex shrink-0 flex-wrap items-center gap-3 text-xs text-slate-600 dark:text-slate-300">
          {LEGEND_ITEMS.map((item) => (
            <div key={item.label} className="flex items-center gap-1.5">
              <span className={`inline-block h-2.5 w-2.5 rounded-sm ${item.colorClass}`} />
              <span>{item.label}</span>
            </div>
          ))}
        </div>

        <div className="grid flex-1 gap-4 md:grid-cols-2 md:items-center lg:min-h-0">
          <div className="flex h-full min-h-[180px] items-center justify-center rounded-xl border border-slate-200 bg-slate-50 p-2 lg:min-h-0 dark:border-slate-800 dark:bg-slate-950">
            <svg
              viewBox="0 0 360 320"
              role="img"
              aria-label={`Circular queue ring buffer with capacity ${capacity}, ${count} occupied slots`}
              className="h-full max-h-[240px] w-full max-w-xs lg:max-h-full"
            >
              <circle
                cx={cx}
                cy={cy}
                r={radius}
                fill="none"
                strokeDasharray="5 5"
                strokeWidth="2"
                className="stroke-slate-300 dark:stroke-slate-700"
              />

              <text
                x={cx}
                y={cy - 6}
                textAnchor="middle"
                className="fill-slate-800 font-mono text-sm font-semibold dark:fill-slate-200"
              >
                {count}/{capacity}
              </text>
              <text
                x={cx}
                y={cy + 14}
                textAnchor="middle"
                className="fill-slate-600 text-[11px] font-semibold uppercase tracking-wider dark:fill-slate-400"
              >
                {count === 0 ? 'EMPTY' : count === capacity ? 'FULL' : 'ACTIVE'}
              </text>

              {slots.map((value, idx) => {
                const angle = -Math.PI / 2 + (2 * Math.PI * idx) / capacity
                const sx = cx + radius * Math.cos(angle)
                const sy = cy + radius * Math.sin(angle)
                const colors = getSvgSlotColors(idx, value, step)
                const isFront = count > 0 && front === idx
                const isRear = count > 0 && rear === idx
                const pointerLabel =
                  isFront && isRear ? 'F / R' : isFront ? 'F' : isRear ? 'R' : null

                return (
                  <g key={idx}>
                    <rect
                      x={sx - 27}
                      y={sy - 20}
                      width="54"
                      height="40"
                      rx="8"
                      strokeWidth="2"
                      strokeDasharray={value === null ? '4 3' : undefined}
                      className={colors.box}
                    />
                    <text
                      x={sx}
                      y={sy + 4}
                      textAnchor="middle"
                      className={`font-mono text-sm font-semibold ${colors.text}`}
                    >
                      {value === null ? '—' : value}
                    </text>
                    <text
                      x={sx}
                      y={sy + 33}
                      textAnchor="middle"
                      className="fill-slate-600 font-mono text-[10px] font-medium dark:fill-slate-400"
                    >
                      [{idx}]
                    </text>
                    {pointerLabel && (
                      <text
                        x={sx}
                        y={sy - 26}
                        textAnchor="middle"
                        className="fill-teal-800 font-mono text-[11px] font-bold dark:fill-teal-300"
                      >
                        {pointerLabel}
                      </text>
                    )}
                  </g>
                )
              })}
            </svg>
          </div>

          <div className="space-y-3">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400">
              Underlying Fixed Array (Modulo Indices)
            </p>
            <div className="flex flex-wrap items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950">
              {slots.map((value, idx) => {
                const isFront = count > 0 && front === idx
                const isRear = count > 0 && rear === idx
                return (
                  <div key={idx} className="flex flex-col items-center gap-1">
                    <div
                      className={`flex h-12 min-w-12 items-center justify-center rounded-lg border-2 px-2.5 font-mono text-sm font-semibold transition-colors duration-150 ${getArrayBoxClass(
                        idx,
                        value,
                        step
                      )}`}
                    >
                      {value === null ? '—' : value}
                    </div>
                    <span className="font-mono text-[11px] text-slate-600 dark:text-slate-400">
                      [{idx}]
                      {isFront && isRear ? ' F/R' : isFront ? ' F' : isRear ? ' R' : ''}
                    </span>
                  </div>
                )
              })}
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-400">
              Both <span className="font-mono font-semibold">front</span> and{' '}
              <span className="font-mono font-semibold">rear</span> advance via{' '}
              <span className="font-mono font-semibold">(idx + 1) % {capacity}</span>, avoiding{' '}
              <span className="font-mono font-semibold">O(n)</span> shifts cleanly.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default CircularQueueView
