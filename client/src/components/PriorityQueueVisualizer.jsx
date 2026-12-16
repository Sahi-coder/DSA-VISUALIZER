import { useEffect, useState } from 'react'
import {
  MAX_PQ_ITEMS,
  buildPriorityQueue,
  priorityQueueOperationSteps,
} from '../algorithms/linear/priorityQueue'
import { useStepPlayer } from '../hooks/useStepPlayer'
import PlaybackControls from './PlaybackControls'
import PriorityQueueView from './PriorityQueueView'
import SavedInputsPanel from './SavedInputsPanel'
import VisualizerPopup from './VisualizerPopup'

const SAMPLE_TASKS = [
  { label: 'Logs', priority: 4 },
  { label: 'Alert', priority: 1 },
  { label: 'Sync', priority: 3 },
  { label: 'Auth', priority: 2 },
]

function PriorityQueueVisualizer({
  onOpenAuth,
  onCodeLineChange,
  savedInputsOpen = false,
  onCloseSavedInputs,
}) {
  const [mode, setMode] = useState('min')
  const [liveItems, setLiveItems] = useState(() => buildPriorityQueue(SAMPLE_TASKS, 'min'))
  const [labelInput, setLabelInput] = useState('Patch')
  const [priorityInput, setPriorityInput] = useState('0')
  const [error, setError] = useState('')
  const [steps, setSteps] = useState(() =>
    priorityQueueOperationSteps(buildPriorityQueue(SAMPLE_TASKS, 'min'), null, 'min')
  )

  const player = useStepPlayer(steps, { autoPlay: true })

  useEffect(() => {
    onCodeLineChange?.(player.currentStep?.codeLine ?? null)
  }, [onCodeLineChange, player.currentStep])

  function handleModeChange(nextMode) {
    const rebuilt = buildPriorityQueue(liveItems, nextMode)
    setMode(nextMode)
    setLiveItems(rebuilt)
    setSteps(priorityQueueOperationSteps(rebuilt, null, nextMode))
    setError('')
  }

  function handleEnqueue(event) {
    event.preventDefault()
    const label = labelInput.trim()
    const trimmedPriority = priorityInput.trim()
    const priority = Number(trimmedPriority)
    if (!label) {
      setError('Enter a task/item label.')
      return
    }
    if (trimmedPriority === '' || !Number.isInteger(priority)) {
      setError('Priority must be a valid integer.')
      return
    }
    if (liveItems.length >= MAX_PQ_ITEMS) {
      setError(`Priority Queue limit (${MAX_PQ_ITEMS} items) reached.`)
      return
    }

    setError('')
    const opSteps = priorityQueueOperationSteps(
      liveItems,
      { type: 'enqueue', label, priority },
      mode
    )
    setSteps(opSteps)
    const last = opSteps[opSteps.length - 1]
    if (last && last.highlightRole !== 'error') {
      setLiveItems(last.items)
    }
  }

  function handleDequeue() {
    const opSteps = priorityQueueOperationSteps(liveItems, { type: 'dequeue' }, mode)
    setSteps(opSteps)
    const last = opSteps[opSteps.length - 1]
    if (last && last.highlightRole !== 'error') {
      setLiveItems(last.items)
      setError('')
    } else if (last?.highlightRole === 'error') {
      setError(last.description)
    }
  }

  function handlePeek() {
    const opSteps = priorityQueueOperationSteps(liveItems, { type: 'peek' }, mode)
    setSteps(opSteps)
    const last = opSteps[opSteps.length - 1]
    if (last?.highlightRole === 'error') {
      setError(last.description)
    } else {
      setError('')
    }
  }

  function handleSample() {
    const sample = buildPriorityQueue(SAMPLE_TASKS, mode)
    setLiveItems(sample)
    setSteps(priorityQueueOperationSteps(sample, null, mode))
    setError('')
  }

  function handleClear() {
    setLiveItems([])
    setSteps(priorityQueueOperationSteps([], null, mode))
    setError('')
  }

  function handleLoadSaved(payload) {
    if (!payload || !Array.isArray(payload.items)) return
    const nextMode = payload.mode === 'max' ? 'max' : 'min'
    const rebuilt = buildPriorityQueue(payload.items, nextMode)
    setMode(nextMode)
    setLiveItems(rebuilt)
    setSteps(priorityQueueOperationSteps(rebuilt, null, nextMode))
    setError('')
    onCloseSavedInputs?.()
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-2">
      <div className="shrink-0 space-y-2 rounded-xl border border-slate-200 bg-white px-3 py-2.5 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-1.5">
            {[
              { id: 'min', label: 'Min-Priority (Lower # First)' },
              { id: 'max', label: 'Max-Priority (Higher # First)' },
            ].map((opt) => {
              const active = mode === opt.id
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => handleModeChange(opt.id)}
                  aria-pressed={active}
                  className={`rounded-lg px-2.5 py-1 text-xs font-medium ${
                    active
                      ? 'bg-teal-700 text-white dark:bg-teal-700'
                      : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700'
                  }`}
                >
                  {opt.label}
                </button>
              )
            })}
          </div>

          <div className="flex gap-1.5">
            <button
              type="button"
              onClick={handleSample}
              className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              Sample Queue
            </button>
            <button
              type="button"
              onClick={handleClear}
              className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              Clear
            </button>
          </div>
        </div>

        <form
          onSubmit={handleEnqueue}
          className="flex flex-wrap items-center gap-2 border-t border-slate-200 pt-2 dark:border-slate-800"
        >
          <label className="flex items-center gap-1.5 text-xs font-medium text-slate-700 dark:text-slate-300">
            <span>Item Label</span>
            <input
              type="text"
              aria-label="Task label"
              maxLength={16}
              value={labelInput}
              onChange={(event) => setLabelInput(event.target.value)}
              className="w-24 rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
          </label>

          <label className="flex items-center gap-1.5 text-xs font-medium text-slate-700 dark:text-slate-300">
            <span>Priority</span>
            <input
              type="text"
              inputMode="numeric"
              aria-label="Priority number"
              value={priorityInput}
              onChange={(event) => setPriorityInput(event.target.value)}
              className="w-14 rounded-lg border border-slate-300 bg-white px-2 py-1 font-mono text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
          </label>

          <button
            type="submit"
            className="rounded-lg bg-teal-700 px-3 py-1 text-xs font-medium text-white hover:bg-teal-800 dark:bg-teal-700 dark:hover:bg-teal-800"
          >
            Enqueue
          </button>

          <button
            type="button"
            onClick={handleDequeue}
            className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            Dequeue Top
          </button>

          <button
            type="button"
            onClick={handlePeek}
            className="rounded-lg border border-slate-200 bg-white px-3 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            Peek Top
          </button>
        </form>

        {error && (
          <p role="alert" className="text-xs font-medium text-rose-700 dark:text-rose-400">
            {error}
          </p>
        )}
      </div>

      <PriorityQueueView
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
            algorithmId="priority-queue"
            currentPayload={{ mode, items: liveItems }}
            onLoadPayload={handleLoadSaved}
            onOpenAuth={onOpenAuth}
          />
        </VisualizerPopup>
      )}
    </div>
  )
}

export default PriorityQueueVisualizer
