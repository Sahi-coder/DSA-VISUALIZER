import { useEffect, useState } from 'react'
import { createDequeState, dequeOperationSteps } from '../algorithms/linear/deque'
import { useStepPlayer } from '../hooks/useStepPlayer'
import DequeView from './DequeView'
import PlaybackControls from './PlaybackControls'
import SavedInputsPanel from './SavedInputsPanel'
import VisualizerPopup from './VisualizerPopup'

const DEFAULT_DEQUE = [12, 24, 36]

function DequeVisualizer({
  onOpenAuth,
  onCodeLineChange,
  savedInputsOpen = false,
  onCloseSavedInputs,
}) {
  const [capacity, setCapacity] = useState(6)
  const [liveState, setLiveState] = useState(() => createDequeState(6, DEFAULT_DEQUE))
  const [valueInput, setValueInput] = useState('15')
  const [error, setError] = useState('')
  const [steps, setSteps] = useState(() =>
    dequeOperationSteps(createDequeState(6, DEFAULT_DEQUE), null)
  )

  const player = useStepPlayer(steps, { autoPlay: true })

  useEffect(() => {
    onCodeLineChange?.(player.currentStep?.codeLine ?? null)
  }, [onCodeLineChange, player.currentStep])

  function runOp(operation) {
    const opSteps = dequeOperationSteps(liveState, operation)
    setSteps(opSteps)
    const last = opSteps[opSteps.length - 1]
    if (last && last.highlightRole !== 'error') {
      setLiveState(last.state)
      setError('')
    } else if (last?.highlightRole === 'error') {
      setError(last.description)
    }
  }

  function handlePush(end) {
    const trimmed = valueInput.trim()
    const num = Number(trimmed)
    if (trimmed === '' || !Number.isFinite(num) || !Number.isInteger(num)) {
      setError('Enter a valid integer value to push.')
      return
    }
    setError('')
    runOp({ type: end === 'front' ? 'pushFront' : 'pushBack', value: num })
  }

  function handleCapacityChange(nextCap) {
    const cap = Number(nextCap)
    const fresh = createDequeState(cap, DEFAULT_DEQUE)
    setCapacity(cap)
    setLiveState(fresh)
    setSteps(dequeOperationSteps(fresh, null))
    setError('')
  }

  function handleResetSample() {
    const fresh = createDequeState(capacity, DEFAULT_DEQUE)
    setLiveState(fresh)
    setSteps(dequeOperationSteps(fresh, null))
    setError('')
  }

  function handleClear() {
    const empty = createDequeState(capacity, [])
    setLiveState(empty)
    setSteps(dequeOperationSteps(empty, null))
    setError('')
  }

  function handleLoadSaved(payload) {
    if (!payload || !Array.isArray(payload.slots)) return
    const nextState = {
      slots: [...payload.slots],
      front: Number.isInteger(payload.front) ? payload.front : 0,
      rear: Number.isInteger(payload.rear) ? payload.rear : -1,
      count: Number.isInteger(payload.count) ? payload.count : 0,
      capacity: Number.isInteger(payload.capacity) ? payload.capacity : payload.slots.length,
    }
    setCapacity(nextState.capacity)
    setLiveState(nextState)
    setSteps(dequeOperationSteps(nextState, null))
    setError('')
    onCloseSavedInputs?.()
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-2">
      <div className="shrink-0 space-y-2 rounded-xl border border-slate-200 bg-white px-3 py-2.5 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center gap-1.5">
          <label className="flex items-center gap-1.5 text-xs font-medium text-slate-700 dark:text-slate-300">
            <span>Integer Value</span>
            <input
              type="text"
              inputMode="numeric"
              aria-label="Deque value"
              value={valueInput}
              onChange={(event) => setValueInput(event.target.value)}
              className="w-20 rounded-lg border border-slate-300 bg-white px-2.5 py-1 font-mono text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
          </label>

          <button
            type="button"
            onClick={() => handlePush('front')}
            className="rounded-lg bg-teal-700 px-2.5 py-1 text-xs font-medium text-white hover:bg-teal-800 dark:bg-teal-700 dark:hover:bg-teal-800"
          >
            Push Front
          </button>

          <button
            type="button"
            onClick={() => handlePush('back')}
            className="rounded-lg bg-teal-700 px-2.5 py-1 text-xs font-medium text-white hover:bg-teal-800 dark:bg-teal-700 dark:hover:bg-teal-800"
          >
            Push Back
          </button>

          <button
            type="button"
            onClick={() => runOp({ type: 'popFront' })}
            className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            Pop Front
          </button>

          <button
            type="button"
            onClick={() => runOp({ type: 'popBack' })}
            className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            Pop Back
          </button>

          <button
            type="button"
            onClick={() => runOp({ type: 'peekFront' })}
            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            Peek Front
          </button>

          <button
            type="button"
            onClick={() => runOp({ type: 'peekBack' })}
            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            Peek Back
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2 border-t border-slate-200 pt-2 dark:border-slate-800">
          <label className="flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300">
            <span>Capacity</span>
            <select
              value={capacity}
              onChange={(event) => handleCapacityChange(event.target.value)}
              className="rounded-lg border border-slate-300 bg-white px-2 py-1 font-mono text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            >
              {[4, 6, 8, 10].map((cap) => (
                <option key={cap} value={cap}>
                  {cap}
                </option>
              ))}
            </select>
          </label>

          <button
            type="button"
            onClick={handleResetSample}
            className="ml-auto rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            Sample Deque
          </button>

          <button
            type="button"
            onClick={handleClear}
            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            Clear
          </button>
        </div>

        {error && (
          <p role="alert" className="text-xs font-medium text-rose-700 dark:text-rose-400">
            {error}
          </p>
        )}
      </div>

      <DequeView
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
            algorithmId="deque"
            currentPayload={liveState}
            onLoadPayload={handleLoadSaved}
            onOpenAuth={onOpenAuth}
          />
        </VisualizerPopup>
      )}
    </div>
  )
}

export default DequeVisualizer
