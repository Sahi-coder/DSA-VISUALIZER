import { useEffect, useState } from 'react'
import {
  MAX_QUEENS_N,
  MIN_QUEENS_N,
  nQueensSteps,
} from '../algorithms/backtracking/nQueens'
import { useStepPlayer } from '../hooks/useStepPlayer'
import NQueensView from './NQueensView'
import PlaybackControls from './PlaybackControls'
import SavedInputsPanel from './SavedInputsPanel'
import VisualizerPopup from './VisualizerPopup'

function NQueensVisualizer({
  onOpenAuth,
  onCodeLineChange,
  savedInputsOpen = false,
  onCloseSavedInputs,
}) {
  const [boardSize, setBoardSize] = useState(4)
  const [sizeInput, setSizeInput] = useState('4')
  const [error, setError] = useState('')
  const [steps, setSteps] = useState(() => nQueensSteps(4))

  const player = useStepPlayer(steps)

  useEffect(() => {
    onCodeLineChange?.(player.currentStep?.codeLine ?? null)
  }, [onCodeLineChange, player.currentStep])

  function applyN(rawVal) {
    const trimmed = String(rawVal).trim()
    const num = Number(trimmed)
    if (
      trimmed === '' ||
      !Number.isInteger(num) ||
      num < MIN_QUEENS_N ||
      num > MAX_QUEENS_N
    ) {
      setError(`Enter an integer N between ${MIN_QUEENS_N} and ${MAX_QUEENS_N}.`)
      return
    }
    setError('')
    setBoardSize(num)
    setSizeInput(String(num))
    setSteps(nQueensSteps(num))
  }

  function handleSubmit(event) {
    event.preventDefault()
    applyN(sizeInput)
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
          <span>Board Size N ({MIN_QUEENS_N}–{MAX_QUEENS_N})</span>
          <input
            type="text"
            inputMode="numeric"
            aria-label="N-Queens board size"
            value={sizeInput}
            onChange={(event) => setSizeInput(event.target.value)}
            className="w-16 rounded-lg border border-slate-300 bg-white px-2.5 py-1 font-mono text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          />
        </label>

        <button
          type="submit"
          className="rounded-lg bg-teal-700 px-3 py-1 text-xs font-medium text-white hover:bg-teal-800 dark:bg-teal-700 dark:hover:bg-teal-800"
        >
          Solve N-Queens
        </button>

        <div className="flex flex-wrap gap-1.5 sm:ml-auto">
          {[3, 4, 5, 6].map((val) => (
            <button
              key={val}
              type="button"
              onClick={() => applyN(val)}
              className={`rounded-lg px-2.5 py-1 font-mono text-xs font-medium ${
                boardSize === val
                  ? 'bg-teal-700 text-white dark:bg-teal-700'
                  : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              N={val}
            </button>
          ))}
        </div>

        {error && (
          <p role="alert" className="w-full text-xs font-medium text-rose-700 dark:text-rose-400">
            {error}
          </p>
        )}
      </form>

      <NQueensView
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
            algorithmId="n-queens"
            currentPayload={{ n: boardSize }}
            onLoadPayload={handleLoadSaved}
            onOpenAuth={onOpenAuth}
          />
        </VisualizerPopup>
      )}
    </div>
  )
}

export default NQueensVisualizer
