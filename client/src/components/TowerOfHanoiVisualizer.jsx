import { useEffect, useState } from 'react'
import { MAX_HANOI_DISKS, towerOfHanoiSteps } from '../algorithms/backtracking/towerOfHanoi'
import { useStepPlayer } from '../hooks/useStepPlayer'
import PlaybackControls from './PlaybackControls'
import SavedInputsPanel from './SavedInputsPanel'
import TowerOfHanoiView from './TowerOfHanoiView'
import VisualizerPopup from './VisualizerPopup'

function TowerOfHanoiVisualizer({
  onOpenAuth,
  onCodeLineChange,
  savedInputsOpen = false,
  onCloseSavedInputs,
}) {
  const [disks, setDisks] = useState(3)
  const [diskInput, setDiskInput] = useState('3')
  const [error, setError] = useState('')
  const [steps, setSteps] = useState(() => towerOfHanoiSteps(3))

  const player = useStepPlayer(steps)

  useEffect(() => {
    onCodeLineChange?.(player.currentStep?.codeLine ?? null)
  }, [onCodeLineChange, player.currentStep])

  function applyDisks(rawVal) {
    const trimmed = String(rawVal).trim()
    const num = Number(trimmed)
    if (trimmed === '' || !Number.isInteger(num) || num < 1 || num > MAX_HANOI_DISKS) {
      setError(`Enter an integer disk count between 1 and ${MAX_HANOI_DISKS}.`)
      return
    }
    setError('')
    setDisks(num)
    setDiskInput(String(num))
    setSteps(towerOfHanoiSteps(num))
  }

  function handleSubmit(event) {
    event.preventDefault()
    applyDisks(diskInput)
  }

  function handleLoadSaved(payload) {
    if (payload && payload.disks !== undefined) {
      applyDisks(payload.disks)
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
          <span>Disks (1–{MAX_HANOI_DISKS})</span>
          <input
            type="text"
            inputMode="numeric"
            aria-label="Hanoi disk count"
            value={diskInput}
            onChange={(event) => setDiskInput(event.target.value)}
            className="w-16 rounded-lg border border-slate-300 bg-white px-2.5 py-1 font-mono text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          />
        </label>

        <button
          type="submit"
          className="rounded-lg bg-teal-700 px-3 py-1 text-xs font-medium text-white hover:bg-teal-800 dark:bg-teal-700 dark:hover:bg-teal-800"
        >
          Generate Moves
        </button>

        <div className="flex flex-wrap gap-1.5 sm:ml-auto">
          {[3, 4, 5].map((count) => (
            <button
              key={count}
              type="button"
              onClick={() => applyDisks(count)}
              className={`rounded-lg px-2.5 py-1 font-mono text-xs font-medium ${
                disks === count
                  ? 'bg-teal-700 text-white dark:bg-teal-700'
                  : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              {count} Disks ({2 ** count - 1})
            </button>
          ))}
        </div>

        {error && (
          <p role="alert" className="w-full text-xs font-medium text-rose-700 dark:text-rose-400">
            {error}
          </p>
        )}
      </form>

      <TowerOfHanoiView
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
            algorithmId="tower-of-hanoi"
            currentPayload={{ disks }}
            onLoadPayload={handleLoadSaved}
            onOpenAuth={onOpenAuth}
          />
        </VisualizerPopup>
      )}
    </div>
  )
}

export default TowerOfHanoiVisualizer
