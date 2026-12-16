import { useEffect, useState } from 'react'
import { queueOperationSteps, queueSequenceSteps } from '../algorithms/linear/queue'
import { stackOperationSteps, stackSequenceSteps } from '../algorithms/linear/stack'
import { useStepPlayer } from '../hooks/useStepPlayer'
import PlaybackControls from './PlaybackControls'
import SavedInputsPanel from './SavedInputsPanel'
import StackQueueView from './StackQueueView'
import VisualizerPopup from './VisualizerPopup'

const INITIAL_ITEMS = [12, 27, 45]
const MAX_ITEMS = 10

function StackQueueVisualizer({
  mode,
  onOpenAuth,
  onCodeLineChange,
  savedInputsOpen = false,
  onCloseSavedInputs,
}) {
  const isStack = mode === 'stack'
  const [liveItems, setLiveItems] = useState(INITIAL_ITEMS)
  const [valueInput, setValueInput] = useState('64')
  const [error, setError] = useState('')
  const [history, setHistory] = useState([])
  const [steps, setSteps] = useState(() =>
    isStack
      ? stackOperationSteps(INITIAL_ITEMS, null)
      : queueOperationSteps(INITIAL_ITEMS, null)
  )

  const player = useStepPlayer(steps, { autoPlay: true })

  useEffect(() => {
    onCodeLineChange?.(player.currentStep?.codeLine ?? null)
  }, [onCodeLineChange, player.currentStep])

  function recordOperation(label, opSteps, nextItems) {
    setSteps(opSteps)
    setLiveItems(nextItems)
    const last = opSteps.at(-1)
    const entry = last?.output !== null && last?.output !== undefined
      ? `${label} -> ${last.output}`
      : label
    setHistory((prev) => [entry, ...prev].slice(0, 8))
  }

  function handleAdd(event) {
    event.preventDefault()
    const trimmed = valueInput.trim()
    const num = Number(trimmed)
    if (trimmed === '' || !Number.isFinite(num)) {
      setError('Enter a valid number to add.')
      return
    }
    if (liveItems.length >= MAX_ITEMS) {
      setError(`Limit of ${MAX_ITEMS} items reached so the view stays clean.`)
      return
    }

    setError('')
    const op = isStack ? { type: 'push', value: num } : { type: 'enqueue', value: num }
    const opSteps = isStack
      ? stackOperationSteps(liveItems, op)
      : queueOperationSteps(liveItems, op)
    recordOperation(isStack ? `Push(${num})` : `Enqueue(${num})`, opSteps, opSteps.at(-1).items)
  }

  function handleRemove() {
    setError('')
    const op = isStack ? { type: 'pop' } : { type: 'dequeue' }
    const opSteps = isStack
      ? stackOperationSteps(liveItems, op)
      : queueOperationSteps(liveItems, op)
    recordOperation(isStack ? 'Pop()' : 'Dequeue()', opSteps, opSteps.at(-1).items)
  }

  function handleInspect() {
    setError('')
    const op = isStack ? { type: 'peek' } : { type: 'front' }
    const opSteps = isStack
      ? stackOperationSteps(liveItems, op)
      : queueOperationSteps(liveItems, op)
    recordOperation(isStack ? 'Peek()' : 'Front()', opSteps, opSteps.at(-1).items)
  }

  function handleDemoSequence() {
    setError('')
    const demoOps = isStack
      ? [
          { type: 'push', value: 60 },
          { type: 'peek' },
          { type: 'pop' },
          { type: 'push', value: 85 },
        ]
      : [
          { type: 'enqueue', value: 60 },
          { type: 'front' },
          { type: 'dequeue' },
          { type: 'enqueue', value: 85 },
        ]

    const demoSteps = isStack
      ? stackSequenceSteps(INITIAL_ITEMS, demoOps)
      : queueSequenceSteps(INITIAL_ITEMS, demoOps)

    recordOperation('Demo Sequence', demoSteps, demoSteps.at(-1).items)
  }

  function handleClear() {
    setError('')
    const emptySteps = isStack
      ? stackOperationSteps([], null)
      : queueOperationSteps([], null)
    setSteps(emptySteps)
    setLiveItems([])
    setHistory((prev) => ['Clear()', ...prev].slice(0, 8))
  }

  function handleResetDefaults() {
    setError('')
    const initialSteps = isStack
      ? stackOperationSteps(INITIAL_ITEMS, null)
      : queueOperationSteps(INITIAL_ITEMS, null)
    setSteps(initialSteps)
    setLiveItems(INITIAL_ITEMS)
    setHistory([])
  }

  function handleLoadSaved(payload) {
    if (!Array.isArray(payload?.items)) return
    const loaded = payload.items.slice(0, MAX_ITEMS)
    const nextSteps = isStack
      ? stackOperationSteps(loaded, null)
      : queueOperationSteps(loaded, null)
    setSteps(nextSteps)
    setLiveItems(loaded)
    setHistory([])
    setError('')
    onCloseSavedInputs?.()
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-2">
      <div className="shrink-0 rounded-xl border border-slate-200 bg-white px-3 py-2.5 dark:border-slate-800 dark:bg-slate-900">
        <form
          onSubmit={handleAdd}
          className="flex flex-wrap items-center gap-2"
        >
          <label className="flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-300">
            <span>Value</span>
            <input
              id="linear-value-input"
              type="text"
              value={valueInput}
              onChange={(event) => setValueInput(event.target.value)}
              className="w-20 rounded-lg border border-slate-300 bg-white px-2.5 py-1 font-mono text-sm text-slate-900 focus:border-teal-700 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:border-teal-500"
            />
          </label>

          <button
            type="submit"
            className="rounded-lg bg-teal-700 px-3 py-1 text-xs font-medium text-white hover:bg-teal-800 sm:text-sm dark:bg-teal-700 dark:hover:bg-teal-800"
          >
            {isStack ? 'Push' : 'Enqueue'}
          </button>

          <button
            type="button"
            onClick={handleRemove}
            className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100 sm:text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            {isStack ? 'Pop' : 'Dequeue'}
          </button>

          <button
            type="button"
            onClick={handleInspect}
            className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100 sm:text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            {isStack ? 'Peek' : 'Front'}
          </button>

          <div className="ml-auto flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={handleDemoSequence}
              className="rounded-lg bg-slate-800 px-3 py-1 text-xs font-medium text-white hover:bg-slate-700 sm:text-sm dark:bg-slate-700 dark:hover:bg-slate-600"
            >
              Run Demo
            </button>
            <button
              type="button"
              onClick={handleClear}
              className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-600 hover:bg-slate-50 sm:text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              Clear
            </button>
            <button
              type="button"
              onClick={handleResetDefaults}
              className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-600 hover:bg-slate-50 sm:text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              Reset
            </button>
          </div>
        </form>

        {error && (
          <p className="mt-1.5 text-xs font-medium text-rose-700 dark:text-rose-400">
            {error}
          </p>
        )}
      </div>

      <StackQueueView
        mode={mode}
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
            algorithmId={mode}
            currentPayload={{ items: liveItems }}
            onLoadPayload={handleLoadSaved}
            onOpenAuth={onOpenAuth}
          />
        </VisualizerPopup>
      )}

      {history.length > 0 && (
        <section className="flex shrink-0 items-center gap-2 overflow-x-auto rounded-xl border border-slate-200 bg-white px-3 py-1.5 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="shrink-0 text-[11px] font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400">
            Recent
          </h2>
          <div className="flex items-center gap-1.5">
            {history.map((item, idx) => (
              <span
                key={`${item}-${idx}`}
                className="shrink-0 rounded border border-slate-200 bg-slate-50 px-2 py-0.5 font-mono text-xs text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
              >
                {item}
              </span>
            ))}
          </div>
        </section>
      )}
    </div>
  )
}

export default StackQueueVisualizer
