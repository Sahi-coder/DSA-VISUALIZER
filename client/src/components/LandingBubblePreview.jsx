import { useMemo } from 'react'
import { bubbleSortSteps } from '../algorithms/sorting/bubbleSort'
import { useStepPlayer } from '../hooks/useStepPlayer'
import { getSortingBarColor } from '../utils/sortingColors'

const PREVIEW_ARRAY = [38, 27, 43, 12, 19, 52, 8, 31]

function LandingBubblePreview() {
  const steps = useMemo(() => bubbleSortSteps(PREVIEW_ARRAY), [])
  const player = useStepPlayer(steps, { autoPlay: true })
  const step = player.currentStep

  if (!step) {
    return null
  }

  const values = step.array
  const maxValue = Math.max(...values, 1)

  function handleStepClick() {
    if (player.isAtEnd) {
      player.reset()
      return
    }
    player.stepForward()
  }

  return (
    <section
      aria-label="Interactive Bubble Sort preview"
      className="rounded-2xl border border-slate-200 bg-slate-100 p-5 sm:p-6 dark:border-slate-800 dark:bg-slate-900"
    >
      <div>
        <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
          Bubble Sort
        </h2>
        <p className="mt-1 min-h-[1.25rem] text-sm text-slate-600 dark:text-slate-300">
          {step.description}
        </p>
      </div>

      <div
        role="img"
        aria-label={`Bubble Sort preview bars showing ${values.join(', ')}`}
        className="mt-6 flex h-52 items-end gap-1.5 sm:h-60 sm:gap-2.5"
      >
        {values.map((value, index) => {
          const heightPercent = Math.max(14, Math.round((value / maxValue) * 100))
          const barColor = getSortingBarColor(index, step)

          return (
            <div
              key={index}
              className="flex h-full min-w-0 flex-1 flex-col items-center justify-end"
            >
              <div
                style={{ height: `${heightPercent}%` }}
                className={`w-full rounded-md transition-all duration-150 ${barColor}`}
              />
              <span className="mt-2 font-mono text-xs font-semibold text-slate-800 sm:text-sm dark:text-slate-200">
                {value}
              </span>
            </div>
          )
        })}
      </div>

      <div className="mt-5 flex items-center gap-2.5">
        <button
          type="button"
          onClick={player.togglePlay}
          className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 dark:bg-teal-700 dark:hover:bg-teal-800"
        >
          {player.isPlaying ? 'Pause' : 'Play'}
        </button>
        <button
          type="button"
          onClick={handleStepClick}
          className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
        >
          Step
        </button>
      </div>
    </section>
  )
}

export default LandingBubblePreview
