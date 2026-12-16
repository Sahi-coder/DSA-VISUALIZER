import { useEffect, useState } from 'react'
import {
  linkedListOperationSteps,
  linkedListSequenceSteps,
} from '../algorithms/linear/linkedList'
import { useStepPlayer } from '../hooks/useStepPlayer'
import LinkedListView from './LinkedListView'
import PlaybackControls from './PlaybackControls'
import SavedInputsPanel from './SavedInputsPanel'

const INITIAL_VALUES = [10, 24, 38, 52]
const MAX_NODES = 10

function toInitialNodes(values) {
  return values.map((value, index) => ({ id: `node-${index + 1}`, value }))
}

function LinkedListVisualizer({ onOpenAuth, onCodeLineChange }) {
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
  }

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-end gap-2">
          <div className="w-28">
            <label
              htmlFor="ll-value-input"
              className="block text-xs font-medium text-slate-600 dark:text-slate-300"
            >
              Value
            </label>
            <input
              id="ll-value-input"
              type="text"
              value={valueInput}
              onChange={(event) => setValueInput(event.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm text-slate-900 focus:border-teal-700 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:border-teal-500"
            />
          </div>

          <button
            type="button"
            onClick={handleInsertHead}
            className="rounded-lg bg-teal-700 px-3 py-2 text-sm font-medium text-white hover:bg-teal-800 dark:bg-teal-700 dark:hover:bg-teal-800"
          >
            Insert Head
          </button>

          <button
            type="button"
            onClick={handleInsertTail}
            className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            Insert Tail
          </button>

          <button
            type="button"
            onClick={handleDeleteValue}
            className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            Delete
          </button>

          <button
            type="button"
            onClick={handleSearch}
            className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            Search
          </button>

          <div className="ml-auto flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleDemoSequence}
              className="rounded-lg bg-slate-800 px-3 py-2 text-sm font-medium text-white hover:bg-slate-700 dark:bg-slate-700 dark:hover:bg-slate-600"
            >
              Run Demo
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
        </div>

        {error && (
          <p className="mt-2 text-xs font-medium text-rose-700 dark:text-rose-400">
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
        algorithmId="linked-list"
        currentPayload={{ values: liveNodes.map((node) => node.value) }}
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

export default LinkedListVisualizer
