import { useEffect, useState } from 'react'
import {
  createHashTableState,
  hashTableOperationSteps,
  hashTableSequenceSteps,
} from '../algorithms/hashing/hashTable'
import { useStepPlayer } from '../hooks/useStepPlayer'
import HashTableView from './HashTableView'
import PlaybackControls from './PlaybackControls'
import SavedInputsPanel from './SavedInputsPanel'
import VisualizerPopup from './VisualizerPopup'

const DEFAULT_SIZE = 7
const DEFAULT_KEYS = [14, 21, 10, 17]

function HashTableVisualizer({
  onOpenAuth,
  onCodeLineChange,
  savedInputsOpen = false,
  onCloseSavedInputs,
}) {
  const [strategy, setStrategy] = useState('chaining')
  const [tableSize, setTableSize] = useState(DEFAULT_SIZE)
  const [liveState, setLiveState] = useState(() =>
    createHashTableState(DEFAULT_SIZE, 'chaining', DEFAULT_KEYS)
  )
  const [keyInput, setKeyInput] = useState('28')
  const [error, setError] = useState('')
  const [history, setHistory] = useState([])
  const [steps, setSteps] = useState(() =>
    hashTableOperationSteps(
      createHashTableState(DEFAULT_SIZE, 'chaining', DEFAULT_KEYS),
      null
    )
  )

  const player = useStepPlayer(steps, { autoPlay: true })

  useEffect(() => {
    onCodeLineChange?.(player.currentStep?.codeLine ?? null)
  }, [onCodeLineChange, player.currentStep])

  function applySteps(label, opSteps) {
    const finalStep = opSteps.at(-1)
    setSteps(opSteps)
    setLiveState(finalStep.state)
    const entry =
      finalStep.output !== null && finalStep.output !== undefined
        ? `${label} -> ${finalStep.output}`
        : label
    setHistory((prev) => [entry, ...prev].slice(0, 8))
  }

  function parseKey() {
    const trimmed = keyInput.trim()
    const num = Number(trimmed)
    if (trimmed === '' || !Number.isInteger(num)) {
      setError('Enter a valid integer key.')
      return null
    }
    return num
  }

  function handleInsert(event) {
    event.preventDefault()
    const key = parseKey()
    if (key === null) return
    setError('')
    applySteps(
      `insert(${key})`,
      hashTableOperationSteps(liveState, { type: 'insert', key })
    )
  }

  function handleSearch() {
    const key = parseKey()
    if (key === null) return
    setError('')
    applySteps(
      `search(${key})`,
      hashTableOperationSteps(liveState, { type: 'search', key })
    )
  }

  function handleDelete() {
    const key = parseKey()
    if (key === null) return
    setError('')
    applySteps(
      `delete(${key})`,
      hashTableOperationSteps(liveState, { type: 'delete', key })
    )
  }

  function handleStrategyChange(nextStrategy) {
    setStrategy(nextStrategy)
    setError('')
    const fresh = createHashTableState(tableSize, nextStrategy, DEFAULT_KEYS)
    setLiveState(fresh)
    setSteps(hashTableOperationSteps(fresh, null))
    setHistory([`Mode: ${nextStrategy === 'chaining' ? 'Chaining' : 'Probing'}`])
  }

  function handleSizeChange(event) {
    const nextSize = Number(event.target.value)
    setTableSize(nextSize)
    setError('')
    const fresh = createHashTableState(nextSize, strategy, DEFAULT_KEYS)
    setLiveState(fresh)
    setSteps(hashTableOperationSteps(fresh, null))
    setHistory([`Buckets: ${nextSize}`])
  }

  function handleCollisionDemo() {
    setError('')
    const mod = tableSize
    const k1 = 2
    const k2 = 2 + mod
    const k3 = 2 + mod * 2
    const base = createHashTableState(mod, strategy, [])
    const demoSteps = hashTableSequenceSteps(base, [
      { type: 'insert', key: k1 },
      { type: 'insert', key: k2 },
      { type: 'insert', key: k3 },
      { type: 'delete', key: k2 },
      { type: 'search', key: k3 },
    ])
    applySteps('Collision Demo', demoSteps)
  }

  function handleClear() {
    setError('')
    const empty = createHashTableState(tableSize, strategy, [])
    setLiveState(empty)
    setSteps(hashTableOperationSteps(empty, null))
    setHistory(['Clear()'])
  }

  function handleReset() {
    setError('')
    const fresh = createHashTableState(tableSize, strategy, DEFAULT_KEYS)
    setLiveState(fresh)
    setSteps(hashTableOperationSteps(fresh, null))
    setHistory([])
  }

  function handleLoadSaved(payload) {
    if (!payload || !Number.isInteger(payload.size)) return
    const nextStrategy = payload.strategy === 'probing' ? 'probing' : 'chaining'
    const nextSize = Math.max(3, Math.min(13, payload.size))
    setStrategy(nextStrategy)
    setTableSize(nextSize)
    const loadedState = {
      size: nextSize,
      strategy: nextStrategy,
      buckets: Array.isArray(payload.buckets)
        ? payload.buckets.map((b) => [...b])
        : Array.from({ length: nextSize }, () => []),
      slots: Array.isArray(payload.slots) ? [...payload.slots] : Array(nextSize).fill(null),
    }
    setLiveState(loadedState)
    setSteps(hashTableOperationSteps(loadedState, null))
    setHistory([])
    setError('')
    onCloseSavedInputs?.()
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-2">
      <div className="shrink-0 space-y-2 rounded-xl border border-slate-200 bg-white px-3 py-2.5 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400">
              Collision
            </span>
            {[
              { id: 'chaining', label: 'Separate Chaining' },
              { id: 'probing', label: 'Linear Probing' },
            ].map((item) => {
              const active = strategy === item.id
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleStrategyChange(item.id)}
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

          <div className="flex flex-wrap items-center gap-1.5">
            <label htmlFor="hash-size-select" className="text-xs font-medium text-slate-600 dark:text-slate-300">
              Table Size
            </label>
            <select
              id="hash-size-select"
              value={tableSize}
              onChange={handleSizeChange}
              className="rounded-lg border border-slate-300 bg-white px-2 py-1 font-mono text-xs text-slate-900 focus:border-teal-700 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:border-teal-500"
            >
              {[5, 7, 11].map((s) => (
                <option key={s} value={s}>
                  {s} buckets
                </option>
              ))}
            </select>
          </div>
        </div>

        <form
          onSubmit={handleInsert}
          className="flex flex-wrap items-center gap-1.5 border-t border-slate-100 pt-2 dark:border-slate-800"
        >
          <label className="flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-300">
            <span>Integer Key</span>
            <input
              id="hash-key-input"
              type="text"
              value={keyInput}
              onChange={(event) => setKeyInput(event.target.value)}
              className="w-16 rounded-lg border border-slate-300 bg-white px-2 py-1 font-mono text-sm text-slate-900 focus:border-teal-700 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:border-teal-500"
            />
          </label>

          <button
            type="submit"
            className="rounded-lg bg-teal-700 px-2.5 py-1 text-xs font-medium text-white hover:bg-teal-800 sm:text-sm dark:bg-teal-700 dark:hover:bg-teal-800"
          >
            Insert
          </button>
          <button
            type="button"
            onClick={handleSearch}
            className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100 sm:text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            Search
          </button>
          <button
            type="button"
            onClick={handleDelete}
            className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100 sm:text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            Delete
          </button>

          <div className="ml-auto flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={handleCollisionDemo}
              className="rounded-lg bg-slate-800 px-2.5 py-1 text-xs font-medium text-white hover:bg-slate-700 sm:text-sm dark:bg-slate-700 dark:hover:bg-slate-600"
            >
              Collision Demo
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
        </form>

        {error && (
          <p className="text-xs font-medium text-rose-700 dark:text-rose-400">
            {error}
          </p>
        )}
      </div>

      <HashTableView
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
            algorithmId="hash-table"
            currentPayload={liveState}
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

export default HashTableVisualizer
