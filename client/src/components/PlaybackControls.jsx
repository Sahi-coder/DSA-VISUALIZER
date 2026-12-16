import { useEffect } from 'react'

function PlaybackControls({
  isPlaying,
  isAtStart,
  isAtEnd,
  totalSteps,
  speed,
  onTogglePlay,
  onStepBackward,
  onStepForward,
  onReset,
  onSpeedChange,
  compact = false,
}) {
  const hasMultipleSteps = totalSteps > 1

  useEffect(() => {
    function handleKeyDown(event) {
      const tag = event.target?.tagName
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') {
        return
      }
      if (document.querySelector('[role="dialog"]')) {
        return
      }

      if (event.key === ' ' && hasMultipleSteps) {
        event.preventDefault()
        onTogglePlay()
      } else if (event.key === 'ArrowLeft' && !isAtStart) {
        event.preventDefault()
        onStepBackward()
      } else if (event.key === 'ArrowRight' && !isAtEnd) {
        event.preventDefault()
        onStepForward()
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [hasMultipleSteps, isAtStart, isAtEnd, onTogglePlay, onStepBackward, onStepForward])

  return (
    <div
      className={`rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900 ${
        compact ? 'shrink-0 px-3 py-2.5 space-y-1' : 'space-y-2 p-4'
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 sm:gap-4">
        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={onTogglePlay}
            disabled={!hasMultipleSteps}
            className={`rounded-lg bg-teal-700 font-medium text-white hover:bg-teal-800 disabled:cursor-not-allowed disabled:bg-slate-300 dark:bg-teal-700 dark:hover:bg-teal-800 dark:disabled:bg-slate-700 ${
              compact ? 'px-3.5 py-1.5 text-xs sm:text-sm' : 'px-4 py-2 text-sm'
            }`}
          >
            {isPlaying ? 'Pause' : isAtEnd ? 'Replay' : 'Play'}
          </button>

          <button
            type="button"
            onClick={onStepBackward}
            disabled={isAtStart}
            className={`rounded-lg border border-slate-200 bg-slate-50 font-medium text-slate-700 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 ${
              compact ? 'px-2.5 py-1.5 text-xs sm:text-sm' : 'px-3 py-2 text-sm'
            }`}
          >
            Step Back
          </button>

          <button
            type="button"
            onClick={onStepForward}
            disabled={isAtEnd}
            className={`rounded-lg border border-slate-200 bg-slate-50 font-medium text-slate-700 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 ${
              compact ? 'px-2.5 py-1.5 text-xs sm:text-sm' : 'px-3 py-2 text-sm'
            }`}
          >
            Step Forward
          </button>

          <button
            type="button"
            onClick={onReset}
            disabled={isAtStart && !isPlaying}
            className={`rounded-lg border border-slate-200 bg-white font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 ${
              compact ? 'px-2.5 py-1.5 text-xs sm:text-sm' : 'px-3 py-2 text-sm'
            }`}
          >
            Reset
          </button>
        </div>

        <label className="flex items-center gap-2.5 text-xs text-slate-700 sm:text-sm dark:text-slate-300">
          <span className="font-medium">Speed</span>
          <input
            type="range"
            min="0.5"
            max="4"
            step="0.5"
            value={speed}
            onChange={(event) => onSpeedChange(Number(event.target.value))}
            aria-label="Playback speed"
            className="w-24 accent-teal-700 sm:w-28 dark:accent-teal-500"
          />
          <span className="w-9 text-right font-mono text-xs text-slate-600 dark:text-slate-400">
            {speed}x
          </span>
        </label>
      </div>

      {!compact && (
        <p className="hidden text-[11px] text-slate-600 sm:block dark:text-slate-400">
          Keyboard shortcuts: Space (Play / Pause) · Left / Right arrows (Step)
        </p>
      )}
    </div>
  )
}

export default PlaybackControls
