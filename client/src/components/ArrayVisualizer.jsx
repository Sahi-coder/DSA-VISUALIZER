import { useEffect, useState } from 'react'
import { arrayOperationSteps, arraySequenceSteps } from '../algorithms/linear/arrayOps'
import { useStepPlayer } from '../hooks/useStepPlayer'
import ArrayView from './ArrayView'
import PlaybackControls from './PlaybackControls'
import SavedInputsPanel from './SavedInputsPanel'

const INITIAL_ITEMS = [12, 27, 45, 64]
const MAX_ITEMS = 12

function parseCustomItems(rawText) {
  const tokens = rawText
    .split(/[\s,]+/)
    .map((item) => item.trim())
    .filter(Boolean)

  if (tokens.length === 0) {
    return { values: [], error: '' }
  }
  if (tokens.length > MAX_ITEMS) {
    return { error: `Limit of ${MAX_ITEMS} items reached so cells stay readable.` }
  }

  const parsed = tokens.map(Number)
  if (parsed.some((num) => !Number.isFinite(num))) {
    return { error: 'All array entries must be valid numbers.' }
  }

  return { values: parsed, error: '' }
}

function ArrayVisualizer({ onOpenAuth, onCodeLineChange }) {
  const [liveItems, setLiveItems] = useState(INITIAL_ITEMS)
  const [arrayText, setArrayText] = useState(INITIAL_ITEMS.join(', '))
  const [indexInput, setIndexInput] = useState('1')
  const [valueInput, setValueInput] = useState('99')
  const [error, setError] = useState('')
  const [history, setHistory] = useState([])
  const [steps, setSteps] = useState(() => arrayOperationSteps(INITIAL_ITEMS, null))

  const player = useStepPlayer(steps, { autoPlay: true })

  useEffect(() => {
    onCodeLineChange?.(player.currentStep?.codeLine ?? null)
  }, [onCodeLineChange, player.currentStep])

  function applyResult(label, opSteps) {
    const nextItems = opSteps.at(-1).items
    setSteps(opSteps)
    setLiveItems(nextItems)
    setArrayText(nextItems.join(', '))
    setHistory((prev) => [label, ...prev].slice(0, 8))
  }

  function parseIndex() {
    const trimmed = indexInput.trim()
    const idx = Number(trimmed)
    if (trimmed === '' || !Number.isInteger(idx)) {
      setError('Enter a valid integer index.')
      return null
    }
    return idx
  }

  function parseValue() {
    const trimmed = valueInput.trim()
    const num = Number(trimmed)
    if (trimmed === '' || !Number.isFinite(num)) {
      setError('Enter a valid numeric value.')
      return null
    }
    return num
  }

  function handleApplyArray(event) {
    event.preventDefault()
    const parsed = parseCustomItems(arrayText)
    if (parsed.error) {
      setError(parsed.error)
      return
    }
    setError('')
    setLiveItems(parsed.values)
    setSteps(arrayOperationSteps(parsed.values, null))
    setHistory([])
  }

  function handleInsert() {
    const idx = parseIndex()
    const num = parseValue()
    if (idx === null || num === null) return
    if (liveItems.length >= MAX_ITEMS) {
      setError(`Limit of ${MAX_ITEMS} items reached so cells stay readable.`)
      return
    }
    setError('')
    const opSteps = arrayOperationSteps(liveItems, { type: 'insert', index: idx, value: num })
    applyResult(`insert(${idx}, ${num})`, opSteps)
  }

  function handleDelete() {
    const idx = parseIndex()
    if (idx === null) return
    setError('')
    const opSteps = arrayOperationSteps(liveItems, { type: 'delete', index: idx })
    applyResult(`delete(${idx})`, opSteps)
  }

  function handleUpdate() {
    const idx = parseIndex()
    const num = parseValue()
    if (idx === null || num === null) return
    setError('')
    const opSteps = arrayOperationSteps(liveItems, { type: 'update', index: idx, value: num })
    applyResult(`update(${idx}, ${num})`, opSteps)
  }

  function handleTraverse() {
    setError('')
    const opSteps = arrayOperationSteps(liveItems, { type: 'traverse' })
    applyResult('traverse()', opSteps)
  }

  function handleDemoSequence() {
    setError('')
    const demoSteps = arraySequenceSteps(INITIAL_ITEMS, [
      { type: 'insert', index: 1, value: 99 },
      { type: 'update', index: 2, value: 33 },
      { type: 'delete', index: 0 },
      { type: 'traverse' },
    ])
    applyResult('Demo Sequence', demoSteps)
  }

  function handleReset() {
    setError('')
    setLiveItems(INITIAL_ITEMS)
    setArrayText(INITIAL_ITEMS.join(', '))
    setSteps(arrayOperationSteps(INITIAL_ITEMS, null))
    setHistory([])
  }

  function handleLoadSaved(payload) {
    if (!Array.isArray(payload?.items)) return
    const loaded = payload.items.slice(0, MAX_ITEMS)
    setLiveItems(loaded)
    setArrayText(loaded.join(', '))
    setSteps(arrayOperationSteps(loaded, null))
    setHistory([])
    setError('')
  }

  return (
    <div className="space-y-4">
      <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
        <form onSubmit={handleApplyArray} className="flex flex-wrap items-end gap-2.5">
          <div className="min-w-48 flex-1">
            <label
              htmlFor="array-custom-input"
              className="block text-xs font-medium text-slate-600 dark:text-slate-300"
            >
              Custom Array (up to {MAX_ITEMS} numbers)
            </label>
            <input
              id="array-custom-input"
              type="text"
              value={arrayText}
              onChange={(event) => setArrayText(event.target.value)}
              placeholder="e.g. 12, 27, 45, 64"
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm text-slate-900 focus:border-teal-700 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:border-teal-500"
            />
          </div>
          <button
            type="submit"
            className="rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            Apply Array
          </button>
        </form>

        <div className="flex flex-wrap items-end gap-2.5 border-t border-slate-100 pt-3 dark:border-slate-800">
          <div className="w-24">
            <label
              htmlFor="array-index-input"
              className="block text-xs font-medium text-slate-600 dark:text-slate-300"
            >
              Index
            </label>
            <input
              id="array-index-input"
              type="text"
              value={indexInput}
              onChange={(event) => setIndexInput(event.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm text-slate-900 focus:border-teal-700 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:border-teal-500"
            />
          </div>

          <div className="w-28">
            <label
              htmlFor="array-value-input"
              className="block text-xs font-medium text-slate-600 dark:text-slate-300"
            >
              Value
            </label>
            <input
              id="array-value-input"
              type="text"
              value={valueInput}
              onChange={(event) => setValueInput(event.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm text-slate-900 focus:border-teal-700 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:border-teal-500"
            />
          </div>

          <button
            type="button"
            onClick={handleInsert}
            className="rounded-lg bg-teal-700 px-3.5 py-2 text-sm font-medium text-white hover:bg-teal-800 dark:bg-teal-700 dark:hover:bg-teal-800"
          >
            Insert
          </button>
          <button
            type="button"
            onClick={handleDelete}
            className="rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            Delete
          </button>
          <button
            type="button"
            onClick={handleUpdate}
            className="rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            Update
          </button>
          <button
            type="button"
            onClick={handleTraverse}
            className="rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            Traverse
          </button>

          <div className="ml-auto flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleDemoSequence}
              className="rounded-lg bg-slate-800 px-3.5 py-2 text-sm font-medium text-white hover:bg-slate-700 dark:bg-slate-700 dark:hover:bg-slate-600"
            >
              Run Demo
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
          <p className="text-xs font-medium text-rose-700 dark:text-rose-400">
            {error}
          </p>
        )}
      </div>

      <ArrayView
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
        algorithmId="array-operations"
        currentPayload={{ items: liveItems }}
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

export default ArrayVisualizer
