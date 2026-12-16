import { useEffect, useState } from 'react'
import { MAX_FIB_N, fibonacciSteps } from '../algorithms/dp/fibonacci'
import { useStepPlayer } from '../hooks/useStepPlayer'
import FibonacciView from './FibonacciView'
import PlaybackControls from './PlaybackControls'
import SavedInputsPanel from './SavedInputsPanel'
import VisualizerPopup from './VisualizerPopup'

function FibonacciVisualizer({
  onOpenAuth,
  onCodeLineChange,
  savedInputsOpen = false,
  onCloseSavedInputs,
}) {
  const [nInput, setNInput] = useState('7')
  const [activeN, setActiveN] = useState(7)
  const [error, setError] = useState('')
  const [steps, setSteps] = useState(() => fibonacciSteps(7))

  const player = useStepPlayer(steps)

  useEffect(() => {
    onCodeLineChange?.(player.currentStep?.codeLine ?? null)
  }, [onCodeLineChange, player.currentStep])

  function applyN(rawValue) {
    const trimmed = String(rawValue).trim()
    const parsed = Number(trimmed)
    if (trimmed === '' || !Number.isInteger(parsed) || parsed < 0 || parsed > MAX_FIB_N) {
      setError(`Enter an integer n between 0 and ${MAX_FIB_N}.`)
      return
    }
    setError('')
    setActiveN(parsed)
    setNInput(String(parsed))
    setSteps(fibonacciSteps(parsed))
  }

  function handleSubmit(event) {
    event.preventDefault()
    applyN(nInput)
  }

  function handleLoadSaved(payload) {
    if (payload && payload.n !== undefined) {
      applyN(payload.n)
    }
    onCloseSavedInputs?.()
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-2">
      <form
        onSubmit={handleSubmit}
        className="flex shrink-0 flex-wrap items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2.5 dark:border-slate-800 dark:bg-slate-900"
      >
        <label className="flex items-center gap-1.5 text-xs font-medium text-slate-700 dark:text-slate-300">
          <span>Target n (0–{MAX_FIB_N})</span>
          <input
            type="text"
            inputMode="numeric"
            aria-label="Fibonacci n"
            value={nInput}
            onChange={(event) => setNInput(event.target.value)}
            className="w-16 rounded-lg border border-slate-300 bg-white px-2.5 py-1 font-mono text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          />
        </label>

        <button
          type="submit"
          className="rounded-lg bg-teal-700 px-3 py-1 text-xs font-medium text-white hover:bg-teal-800 dark:bg-teal-700 dark:hover:bg-teal-800"
        >
          Build DP Table
        </button>

        <div className="flex flex-wrap items-center gap-1.5 sm:ml-auto">
          {[5, 7, 10, 12].map((presetVal) => (
            <button
              key={presetVal}
              type="button"
              onClick={() => applyN(presetVal)}
              className={`rounded-lg px-2.5 py-1 font-mono text-xs font-medium ${
                activeN === presetVal
                  ? 'bg-teal-700 text-white dark:bg-teal-700'
                  : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              n={presetVal}
            </button>
          ))}
        </div>

        {error && (
          <p role="alert" className="w-full text-xs font-medium text-rose-700 dark:text-rose-400">
            {error}
          </p>
        )}
      </form>

      <FibonacciView
        step={player.currentStep}
        stepIndex={player.stepIndex}
        totalSteps={player.totalSteps}
      />

      <PlaybackControls
        compact
        isPlaying={player.isPlaying}
        isAtStart={player.isAtStart}
        isAtEnd={player.isAtEnd}
        totalSteps={player.totalSteps}
        speed={player.speed}
        onTogglePlay={player.togglePlay}
        onStepBackward={player.stepBackward}
        onStepForward={player.stepForward}
        onReset={player.reset}
        onSpeedChange={player.setSpeed}
      />

      {savedInputsOpen && (
        <VisualizerPopup title="Saved Inputs" onClose={() => onCloseSavedInputs?.()}>
          <SavedInputsPanel
            algorithmId="fibonacci"
            currentPayload={{ n: activeN }}
            onLoadPayload={handleLoadSaved}
            onOpenAuth={onOpenAuth}
          />
        </VisualizerPopup>
      )}
    </div>
  )
}

export default FibonacciVisualizer
