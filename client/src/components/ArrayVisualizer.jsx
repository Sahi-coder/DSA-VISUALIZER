import { useEffect, useState } from 'react'
import { arrayOperationSteps, arraySequenceSteps } from '../algorithms/linear/arrayOps'
import { useStepPlayer } from '../hooks/useStepPlayer'
import ArrayView from './ArrayView'
import PlaybackControls from './PlaybackControls'
import SavedInputsPanel from './SavedInputsPanel'
import VisualizerPopup from './VisualizerPopup'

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

function ArrayVisualizer({
  onOpenAuth,
  onCodeLineChange,
  savedInputsOpen = false,
  onCloseSavedInputs,
}) {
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
    onCloseSavedInputs?.()
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-2">
      <div className="shrink-0 space-y-2 rounded-xl border border-slate-200 bg-white px-3 py-2.5 dark:border-slate-800 dark:bg-slate-900">
        <form onSubmit={handleApplyArray} className="flex flex-wrap items-center gap-2 sm:flex-nowrap">
          <label
            htmlFor="array-custom-input"
            className="shrink-0 text-xs font-medium text-slate-600 dark:text-slate-300"
          >
            Custom Array (up to {MAX_ITEMS} numbers)
          </label>
          <input
            id="array-custom-input"
            type="text"
            value={arrayText}
            onChange={(event) => setArrayText(event.target.value)}
            placeholder="e.g. 12, 27, 45, 64"
            className="min-w-[140px] flex-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1 font-mono text-sm text-slate-900 focus:border-teal-700 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:border-teal-500"
          />
          <button
            type="submit"
            className="shrink-0 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100 sm:text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            Apply Array
          </button>
        </form>

        <div className="flex flex-wrap items-center gap-2 border-t border-slate-100 pt-2 dark:border-slate-800">
          <label className="flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-300">
            <span>Index</span>
            <input
              id="array-index-input"
              type="text"
              value={indexInput}
              onChange={(event) => setIndexInput(event.target.value)}
              className="w-14 rounded-lg border border-slate-300 bg-white px-2 py-1 font-mono text-sm text-slate-900 focus:border-teal-700 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:border-teal-500"
            />
          </label>

          <label className="flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-300">
            <span>Value</span>
            <input
              id="array-value-input"
              type="text"
              value={valueInput}
              onChange={(event) => setValueInput(event.target.value)}
              className="w-16 rounded-lg border border-slate-300 bg-white px-2 py-1 font-mono text-sm text-slate-900 focus:border-teal-700 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:border-teal-500"
            />
          </label>

          <button
            type="button"
            onClick={handleInsert}
            className="rounded-lg bg-teal-700 px-3 py-1 text-xs font-medium text-white hover:bg-teal-800 sm:text-sm dark:bg-teal-700 dark:hover:bg-teal-800"
          >
            Insert
          </button>
          <button
            type="button"
            onClick={handleDelete}
            className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100 sm:text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            Delete
          </button>
          <button
            type="button"
            onClick={handleUpdate}
            className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100 sm:text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            Update
          </button>
          <button
            type="button"
            onClick={handleTraverse}
            className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100 sm:text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            Traverse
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
              onClick={handleReset}
              className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-600 hover:bg-slate-50 sm:text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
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
            algorithmId="array-operations"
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

export default ArrayVisualizer
