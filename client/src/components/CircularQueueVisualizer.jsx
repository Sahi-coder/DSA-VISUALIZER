import { useEffect, useState } from 'react'
import {
  circularQueueOperationSteps,
  circularQueueSequenceSteps,
  createCircularQueueState,
} from '../algorithms/linear/circularQueue'
import { useStepPlayer } from '../hooks/useStepPlayer'
import CircularQueueView from './CircularQueueView'
import PlaybackControls from './PlaybackControls'
import SavedInputsPanel from './SavedInputsPanel'

const DEFAULT_CAPACITY = 6
const DEFAULT_VALUES = [14, 28, 42]

function CircularQueueVisualizer({ onOpenAuth, onCodeLineChange }) {
  const [liveState, setLiveState] = useState(() =>
    createCircularQueueState(DEFAULT_CAPACITY, DEFAULT_VALUES)
  )
  const [valueInput, setValueInput] = useState('56')
  const [error, setError] = useState('')
  const [history, setHistory] = useState([])
  const [steps, setSteps] = useState(() =>
    circularQueueOperationSteps(
      createCircularQueueState(DEFAULT_CAPACITY, DEFAULT_VALUES),
      null
    )
  )

  const player = useStepPlayer(steps, { autoPlay: true })

  useEffect(() => {
    onCodeLineChange?.(player.currentStep?.codeLine ?? null)
  }, [onCodeLineChange, player.currentStep])

  function applyResult(label, opSteps) {
    const finalStep = opSteps.at(-1)
    setSteps(opSteps)
    setLiveState(finalStep.state)
    const entry =
      finalStep.output !== null && finalStep.output !== undefined
        ? `${label} -> ${finalStep.output}`
        : label
    setHistory((prev) => [entry, ...prev].slice(0, 8))
  }

  function handleEnqueue(event) {
    event.preventDefault()
    const trimmed = valueInput.trim()
    const num = Number(trimmed)
    if (trimmed === '' || !Number.isFinite(num)) {
      setError('Enter a valid number to enqueue.')
      return
    }
    setError('')
    applyResult(
      `enqueue(${num})`,
      circularQueueOperationSteps(liveState, { type: 'enqueue', value: num })
    )
  }

  function handleDequeue() {
    setError('')
    applyResult(
      'dequeue()',
      circularQueueOperationSteps(liveState, { type: 'dequeue' })
    )
  }

  function handleFront() {
    setError('')
    applyResult(
      'front()',
      circularQueueOperationSteps(liveState, { type: 'front' })
    )
  }

  function handleCapacityChange(event) {
    const nextCap = Number(event.target.value)
    const nextState = createCircularQueueState(nextCap, [])
    setError('')
    setLiveState(nextState)
    setSteps(circularQueueOperationSteps(nextState, null))
    setHistory([`Capacity = ${nextCap}`])
  }

  function handleDemoWrapAround() {
    setError('')
    const startState = createCircularQueueState(4, [10, 20, 30, 40])
    const demoSteps = circularQueueSequenceSteps(startState, [
      { type: 'dequeue' },
      { type: 'dequeue' },
      { type: 'enqueue', value: 50 },
      { type: 'enqueue', value: 60 },
      { type: 'front' },
    ])
    applyResult('Wrap-Around Demo', demoSteps)
  }

  function handleClear() {
    setError('')
    const emptyState = createCircularQueueState(liveState.capacity, [])
    setLiveState(emptyState)
    setSteps(circularQueueOperationSteps(emptyState, null))
    setHistory((prev) => ['Clear()', ...prev].slice(0, 8))
  }

  function handleReset() {
    setError('')
    const initialState = createCircularQueueState(DEFAULT_CAPACITY, DEFAULT_VALUES)
    setLiveState(initialState)
    setSteps(circularQueueOperationSteps(initialState, null))
    setHistory([])
  }

  function handleLoadSaved(payload) {
    if (!Array.isArray(payload?.slots)) return
    const cap = Math.max(2, Math.min(10, Number(payload.capacity) || payload.slots.length))
    const loadedState = {
      slots: payload.slots.slice(0, cap),
      front: Number.isInteger(payload.front) ? payload.front : 0,
      rear: Number.isInteger(payload.rear) ? payload.rear : -1,
      count: Number.isInteger(payload.count) ? payload.count : 0,
      capacity: cap,
    }
    setLiveState(loadedState)
    setSteps(circularQueueOperationSteps(loadedState, null))
    setHistory([])
    setError('')
  }

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
        <form onSubmit={handleEnqueue} className="flex flex-wrap items-end gap-2.5">
          <div>
            <label
              htmlFor="cq-capacity-select"
              className="block text-xs font-medium text-slate-600 dark:text-slate-300"
            >
              Capacity
            </label>
            <select
              id="cq-capacity-select"
              value={liveState.capacity}
              onChange={handleCapacityChange}
              className="mt-1 rounded-lg border border-slate-300 bg-white px-2.5 py-2 font-mono text-sm text-slate-900 focus:border-teal-700 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:border-teal-500"
            >
              {[4, 5, 6, 8].map((cap) => (
                <option key={cap} value={cap}>
                  {cap} slots
                </option>
              ))}
            </select>
          </div>

          <div className="w-24">
            <label
              htmlFor="cq-value-input"
              className="block text-xs font-medium text-slate-600 dark:text-slate-300"
            >
              Value
            </label>
            <input
              id="cq-value-input"
              type="text"
              value={valueInput}
              onChange={(event) => setValueInput(event.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm text-slate-900 focus:border-teal-700 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:border-teal-500"
            />
          </div>

          <button
            type="submit"
            className="rounded-lg bg-teal-700 px-3.5 py-2 text-sm font-medium text-white hover:bg-teal-800 dark:bg-teal-700 dark:hover:bg-teal-800"
          >
            Enqueue
          </button>

          <button
            type="button"
            onClick={handleDequeue}
            className="rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            Dequeue
          </button>

          <button
            type="button"
            onClick={handleFront}
            className="rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            Front
          </button>

          <div className="ml-auto flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleDemoWrapAround}
              className="rounded-lg bg-slate-800 px-3.5 py-2 text-sm font-medium text-white hover:bg-slate-700 dark:bg-slate-700 dark:hover:bg-slate-600"
            >
              Wrap-Around Demo
            </button>
            <button
              type="button"
              onClick={handleClear}
              className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              Clear
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              Reset
            </button>
          </div>
        </form>

        {error && (
          <p className="mt-2 text-xs font-medium text-rose-700 dark:text-rose-400">
            {error}
          </p>
        )}
      </div>

      <CircularQueueView
        step={player.currentStep}
        stepIndex={player.stepIndex}
        totalSteps={player.totalSteps}
      />

      <PlaybackControls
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

      <SavedInputsPanel
        algorithmId="circular-queue"
        currentPayload={liveState}
        onLoadPayload={handleLoadSaved}
        onOpenAuth={onOpenAuth}
      />

      {history.length > 0 && (
        <section className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Recent Operations
          </h2>
          <div className="mt-2 flex flex-wrap gap-2">
            {history.map((item, idx) => (
              <span
                key={`${item}-${idx}`}
                className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 font-mono text-xs text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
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

export default CircularQueueVisualizer
