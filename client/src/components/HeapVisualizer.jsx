import { useEffect, useState } from 'react'
import { buildHeapArray, heapOperationSteps } from '../algorithms/trees/heap'
import { useStepPlayer } from '../hooks/useStepPlayer'
import HeapView from './HeapView'
import PlaybackControls from './PlaybackControls'
import SavedInputsPanel from './SavedInputsPanel'
import VisualizerPopup from './VisualizerPopup'

const DEFAULT_VALUES = [10, 20, 15, 30, 40, 25]
const MAX_NODES = 15

function parseArrayInput(rawText) {
  const tokens = rawText
    .split(/[\s,]+/)
    .map((item) => item.trim())
    .filter(Boolean)

  if (tokens.length === 0) {
    return { error: 'Enter at least 1 number to build the heap.' }
  }
  if (tokens.length > MAX_NODES) {
    return { error: `Limit of ${MAX_NODES} nodes reached so the tree stays clear.` }
  }

  const parsed = tokens.map(Number)
  if (parsed.some((num) => !Number.isFinite(num))) {
    return { error: 'All heap entries must be valid numbers.' }
  }

  return { values: parsed, error: '' }
}

function HeapVisualizer({
  onOpenAuth,
  onCodeLineChange,
  savedInputsOpen = false,
  onCloseSavedInputs,
}) {
  const [mode, setMode] = useState('min')
  const [liveItems, setLiveItems] = useState(() => buildHeapArray(DEFAULT_VALUES, 'min'))
  const [valueInput, setValueInput] = useState('5')
  const [arrayInput, setArrayInput] = useState('35, 12, 42, 8, 25, 19')
  const [error, setError] = useState('')
  const [steps, setSteps] = useState(() =>
    heapOperationSteps(buildHeapArray(DEFAULT_VALUES, 'min'), null, 'min')
  )

  const player = useStepPlayer(steps, { autoPlay: true })

  useEffect(() => {
    onCodeLineChange?.(player.currentStep?.codeLine ?? null)
  }, [onCodeLineChange, player.currentStep])

  function handleModeChange(nextMode) {
    setMode(nextMode)
    setError('')
    const rebuilt = buildHeapArray(liveItems, nextMode)
    setLiveItems(rebuilt)
    setSteps(heapOperationSteps(rebuilt, null, nextMode))
  }

  function handleInsert(event) {
    event.preventDefault()
    const trimmed = valueInput.trim()
    const num = Number(trimmed)
    if (trimmed === '' || !Number.isFinite(num)) {
      setError('Enter a valid number to insert.')
      return
    }
    if (liveItems.length >= MAX_NODES) {
      setError(`Limit of ${MAX_NODES} nodes reached so the tree stays clear.`)
      return
    }
    setError('')
    const opSteps = heapOperationSteps(liveItems, { type: 'insert', value: num }, mode)
    setSteps(opSteps)
    setLiveItems(opSteps.at(-1).items)
  }

  function handleExtract() {
    setError('')
    const opSteps = heapOperationSteps(liveItems, { type: 'extract' }, mode)
    setSteps(opSteps)
    setLiveItems(opSteps.at(-1).items)
  }

  function handleBuildFromArray(event) {
    event.preventDefault()
    const parsed = parseArrayInput(arrayInput)
    if (parsed.error) {
      setError(parsed.error)
      return
    }
    setError('')
    const opSteps = heapOperationSteps([], { type: 'build', values: parsed.values }, mode)
    setSteps(opSteps)
    setLiveItems(opSteps.at(-1).items)
  }

  function handleClear() {
    setError('')
    setLiveItems([])
    setSteps(heapOperationSteps([], null, mode))
  }

  function handleReset() {
    setError('')
    const rebuilt = buildHeapArray(DEFAULT_VALUES, mode)
    setLiveItems(rebuilt)
    setSteps(heapOperationSteps(rebuilt, null, mode))
  }

  function handleLoadSaved(payload) {
    if (!Array.isArray(payload?.items)) return
    const nextMode = payload.mode === 'max' ? 'max' : 'min'
    const rebuilt = buildHeapArray(payload.items.slice(0, MAX_NODES), nextMode)
    setMode(nextMode)
    setLiveItems(rebuilt)
    setSteps(heapOperationSteps(rebuilt, null, nextMode))
    setError('')
    onCloseSavedInputs?.()
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-2">
      <div className="shrink-0 space-y-2 rounded-xl border border-slate-200 bg-white px-3 py-2.5 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400">
              Heap Type
            </span>
            {[
              { id: 'min', label: 'Min Heap' },
              { id: 'max', label: 'Max Heap' },
            ].map((item) => {
              const active = mode === item.id
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleModeChange(item.id)}
                  aria-pressed={active}
                  className={`rounded-lg px-2.5 py-1 text-xs font-medium transition-colors ${
                    active
                      ? 'bg-teal-700 text-white hover:bg-teal-800 dark:bg-teal-700 dark:hover:bg-teal-800'
                      : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700'
                  }`}
                >
                  {item.label}
                </button>
              )
            })}
          </div>

          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={handleClear}
              className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              Clear
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              Reset
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 border-t border-slate-100 pt-2 dark:border-slate-800">
          <form onSubmit={handleInsert} className="flex flex-wrap items-center gap-1.5">
            <label className="flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-300">
              <span>Value</span>
              <input
                id="heap-value-input"
                type="text"
                value={valueInput}
                onChange={(event) => setValueInput(event.target.value)}
                className="w-16 rounded-lg border border-slate-300 bg-white px-2 py-1 font-mono text-sm text-slate-900 focus:border-teal-700 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:border-teal-500"
              />
            </label>

            <button
              type="submit"
              className="rounded-lg bg-teal-700 px-2.5 py-1 text-xs font-medium text-white hover:bg-teal-800 sm:text-sm dark:bg-teal-700 dark:hover:bg-teal-800"
            >
              Insert
            </button>
          </form>

          <button
            type="button"
            onClick={handleExtract}
            className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100 sm:text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            Extract {mode === 'max' ? 'Max' : 'Min'}
          </button>

          <form onSubmit={handleBuildFromArray} className="ml-auto flex flex-wrap items-center gap-1.5">
            <label className="flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-300">
              <span className="shrink-0">Build From Array (max {MAX_NODES})</span>
              <input
                id="heap-build-input"
                type="text"
                value={arrayInput}
                onChange={(event) => setArrayInput(event.target.value)}
                className="w-36 rounded-lg border border-slate-300 bg-white px-2 py-1 font-mono text-xs text-slate-900 focus:border-teal-700 focus:outline-none sm:text-sm dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:border-teal-500"
              />
            </label>
            <button
              type="submit"
              className="rounded-lg bg-slate-800 px-2.5 py-1 text-xs font-medium text-white hover:bg-slate-700 sm:text-sm dark:bg-slate-700 dark:hover:bg-slate-600"
            >
              Build Heap
            </button>
          </form>
        </div>

        {error && (
          <p className="text-xs font-medium text-rose-700 dark:text-rose-400">
            {error}
          </p>
        )}
      </div>

      <HeapView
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
            algorithmId="binary-heap"
            currentPayload={{ mode, items: liveItems }}
            onLoadPayload={handleLoadSaved}
            onOpenAuth={onOpenAuth}
          />
        </VisualizerPopup>
      )}
    </div>
  )
}

export default HeapVisualizer
