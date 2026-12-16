import { useEffect, useState } from 'react'
import {
  linkedListOperationSteps,
  linkedListSequenceSteps,
} from '../algorithms/linear/linkedList'
import { useStepPlayer } from '../hooks/useStepPlayer'
import LinkedListView from './LinkedListView'
import PlaybackControls from './PlaybackControls'
import SavedInputsPanel from './SavedInputsPanel'
import VisualizerPopup from './VisualizerPopup'

const INITIAL_VALUES = [10, 24, 38, 52]
const MAX_NODES = 10

function toInitialNodes(values) {
  return values.map((value, index) => ({ id: `node-${index + 1}`, value }))
}

function LinkedListVisualizer({
  onOpenAuth,
  onCodeLineChange,
  savedInputsOpen = false,
  onCloseSavedInputs,
}) {
  const [liveNodes, setLiveNodes] = useState(() => toInitialNodes(INITIAL_VALUES))
  const [valueInput, setValueInput] = useState('45')
  const [error, setError] = useState('')
  const [history, setHistory] = useState([])
  const [steps, setSteps] = useState(() =>
    linkedListOperationSteps(toInitialNodes(INITIAL_VALUES), null)
  )

  const player = useStepPlayer(steps, { autoPlay: true })

  useEffect(() => {
    onCodeLineChange?.(player.currentStep?.codeLine ?? null)
  }, [onCodeLineChange, player.currentStep])

  function parseInputValue() {
    const trimmed = valueInput.trim()
    const num = Number(trimmed)
    if (trimmed === '' || !Number.isFinite(num)) {
      setError('Enter a valid number.')
      return null
    }
    return num
  }

  function runOperation(label, opSteps) {
    setSteps(opSteps)
    setLiveNodes(opSteps.at(-1).nodes)
    setHistory((prev) => [label, ...prev].slice(0, 8))
  }

  function handleInsertHead() {
    const num = parseInputValue()
    if (num === null) return
    if (liveNodes.length >= MAX_NODES) {
      setError(`Limit of ${MAX_NODES} nodes reached so the diagram stays readable.`)
      return
    }
    setError('')
    runOperation(
      `insertHead(${num})`,
      linkedListOperationSteps(liveNodes, { type: 'insertHead', value: num })
    )
  }

  function handleInsertTail() {
    const num = parseInputValue()
    if (num === null) return
    if (liveNodes.length >= MAX_NODES) {
      setError(`Limit of ${MAX_NODES} nodes reached so the diagram stays readable.`)
      return
    }
    setError('')
    runOperation(
      `insertTail(${num})`,
      linkedListOperationSteps(liveNodes, { type: 'insertTail', value: num })
    )
  }

  function handleDeleteValue() {
    const num = parseInputValue()
    if (num === null) return
    setError('')
    runOperation(
      `delete(${num})`,
      linkedListOperationSteps(liveNodes, { type: 'deleteValue', value: num })
    )
  }

  function handleSearch() {
    const num = parseInputValue()
    if (num === null) return
    setError('')
    runOperation(
      `search(${num})`,
      linkedListOperationSteps(liveNodes, { type: 'search', value: num })
    )
  }

  function handleDemoSequence() {
    setError('')
    const startNodes = toInitialNodes(INITIAL_VALUES)
    const demoSteps = linkedListSequenceSteps(startNodes, [
      { type: 'insertHead', value: 5 },
      { type: 'insertTail', value: 70 },
      { type: 'search', value: 38 },
      { type: 'deleteValue', value: 24 },
    ])
    runOperation('Demo Sequence', demoSteps)
  }

  function handleClear() {
    setError('')
    setSteps(linkedListOperationSteps([], null))
    setLiveNodes([])
    setHistory((prev) => ['clear()', ...prev].slice(0, 8))
  }

  function handleReset() {
    setError('')
    const defaults = toInitialNodes(INITIAL_VALUES)
    setSteps(linkedListOperationSteps(defaults, null))
    setLiveNodes(defaults)
    setHistory([])
  }

  function handleLoadSaved(payload) {
    if (!Array.isArray(payload?.values)) return
    const loadedNodes = toInitialNodes(payload.values.slice(0, MAX_NODES))
    setSteps(linkedListOperationSteps(loadedNodes, null))
    setLiveNodes(loadedNodes)
    setHistory([])
    setError('')
    onCloseSavedInputs?.()
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-2">
      <div className="shrink-0 rounded-xl border border-slate-200 bg-white px-3 py-2.5 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center gap-1.5">
          <label className="flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-300">
            <span>Value</span>
            <input
              id="ll-value-input"
              type="text"
              value={valueInput}
              onChange={(event) => setValueInput(event.target.value)}
              className="w-20 rounded-lg border border-slate-300 bg-white px-2.5 py-1 font-mono text-sm text-slate-900 focus:border-teal-700 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:border-teal-500"
            />
          </label>

          <button
            type="button"
            onClick={handleInsertHead}
            className="rounded-lg bg-teal-700 px-2.5 py-1 text-xs font-medium text-white hover:bg-teal-800 sm:text-sm dark:bg-teal-700 dark:hover:bg-teal-800"
          >
            Insert Head
          </button>

          <button
            type="button"
            onClick={handleInsertTail}
            className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100 sm:text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            Insert Tail
          </button>

          <button
            type="button"
            onClick={handleDeleteValue}
            className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100 sm:text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            Delete
          </button>

          <button
            type="button"
            onClick={handleSearch}
            className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100 sm:text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            Search
          </button>

          <div className="ml-auto flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={handleDemoSequence}
              className="rounded-lg bg-slate-800 px-2.5 py-1 text-xs font-medium text-white hover:bg-slate-700 sm:text-sm dark:bg-slate-700 dark:hover:bg-slate-600"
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
              onClick={handleReset}
              className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-600 hover:bg-slate-50 sm:text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              Reset
            </button>
          </div>
        </div>

        {error && (
          <p className="mt-1.5 text-xs font-medium text-rose-700 dark:text-rose-400">
            {error}
          </p>
        )}
      </div>

      <LinkedListView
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
            algorithmId="linked-list"
            currentPayload={{ values: liveNodes.map((node) => node.value) }}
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

export default LinkedListVisualizer
