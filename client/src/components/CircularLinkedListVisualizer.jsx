import { useEffect, useState } from 'react'
import { circularLinkedListOperationSteps } from '../algorithms/linear/circularLinkedList'
import { useStepPlayer } from '../hooks/useStepPlayer'
import CircularLinkedListView from './CircularLinkedListView'
import PlaybackControls from './PlaybackControls'
import SavedInputsPanel from './SavedInputsPanel'
import VisualizerPopup from './VisualizerPopup'

const INITIAL_LIST = [10, 20, 30]
const MAX_NODES = 8

function CircularLinkedListVisualizer({
  onOpenAuth,
  onCodeLineChange,
  savedInputsOpen = false,
  onCloseSavedInputs,
}) {
  const [liveNodes, setLiveNodes] = useState(INITIAL_LIST)
  const [valueInput, setValueInput] = useState('40')
  const [error, setError] = useState('')
  const [steps, setSteps] = useState(() => circularLinkedListOperationSteps(INITIAL_LIST, null))

  const player = useStepPlayer(steps, { autoPlay: true })

  useEffect(() => {
    onCodeLineChange?.(player.currentStep?.codeLine ?? null)
  }, [onCodeLineChange, player.currentStep])

  function runOp(operation) {
    const opSteps = circularLinkedListOperationSteps(liveNodes, operation)
    setSteps(opSteps)
    const last = opSteps[opSteps.length - 1]
    if (last && last.highlightRole !== 'error') {
      setLiveNodes(last.nodes.map((n) => n.value))
      setError('')
    } else if (last?.highlightRole === 'error') {
      setError(last.description)
    }
  }

  function parseIntegerInput() {
    const trimmed = valueInput.trim()
    const num = Number(trimmed)
    if (trimmed === '' || !Number.isInteger(num)) {
      setError('Enter a valid integer value.')
      return null
    }
    return num
  }

  function handleInsert(end) {
    if (liveNodes.length >= MAX_NODES) {
      setError(`Limit of ${MAX_NODES} nodes reached so the ring stays clear.`)
      return
    }
    const num = parseIntegerInput()
    if (num === null) return
    runOp({ type: end === 'head' ? 'insertHead' : 'insertTail', value: num })
  }

  function handleSearch() {
    const num = parseIntegerInput()
    if (num === null) return
    runOp({ type: 'search', value: num })
  }

  function handleDelete() {
    const num = parseIntegerInput()
    if (num === null) return
    runOp({ type: 'deleteValue', value: num })
  }

  function handleSample() {
    setLiveNodes(INITIAL_LIST)
    setSteps(circularLinkedListOperationSteps(INITIAL_LIST, null))
    setError('')
  }

  function handleClear() {
    setLiveNodes([])
    setSteps(circularLinkedListOperationSteps([], null))
    setError('')
  }

  function handleLoadSaved(payload) {
    if (!payload || !Array.isArray(payload.nodes)) return
    const vals = payload.nodes.slice(0, MAX_NODES).map(Number).filter(Number.isFinite)
    setLiveNodes(vals)
    setSteps(circularLinkedListOperationSteps(vals, null))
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
              aria-label="Circular linked list value"
              value={valueInput}
              onChange={(event) => setValueInput(event.target.value)}
              className="w-20 rounded-lg border border-slate-300 bg-white px-2.5 py-1 font-mono text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
          </label>

          <button
            type="button"
            onClick={() => handleInsert('head')}
            className="rounded-lg bg-teal-700 px-2.5 py-1 text-xs font-medium text-white hover:bg-teal-800 dark:bg-teal-700 dark:hover:bg-teal-800"
          >
            Insert Head
          </button>

          <button
            type="button"
            onClick={() => handleInsert('tail')}
            className="rounded-lg bg-teal-700 px-2.5 py-1 text-xs font-medium text-white hover:bg-teal-800 dark:bg-teal-700 dark:hover:bg-teal-800"
          >
            Insert Tail
          </button>

          <button
            type="button"
            onClick={handleDelete}
            className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            Delete Value
          </button>

          <button
            type="button"
            onClick={handleSearch}
            className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            Search
          </button>

          <button
            type="button"
            onClick={() => runOp({ type: 'traverseCycle' })}
            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            Cycle Walk
          </button>

          <button
            type="button"
            onClick={handleSample}
            className="ml-auto rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            Sample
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

      <CircularLinkedListView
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
            algorithmId="circular-linked-list"
            currentPayload={{ nodes: liveNodes }}
            onLoadPayload={handleLoadSaved}
            onOpenAuth={onOpenAuth}
          />
        </VisualizerPopup>
      )}
    </div>
  )
}

export default CircularLinkedListVisualizer
