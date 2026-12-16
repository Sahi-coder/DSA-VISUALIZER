import { useEffect, useMemo, useState } from 'react'
import {
  KNAPSACK_PRESETS,
  MAX_KNAPSACK_CAPACITY,
  MAX_KNAPSACK_ITEMS,
  knapsackSteps,
} from '../algorithms/dp/knapsack'
import { useStepPlayer } from '../hooks/useStepPlayer'
import KnapsackView from './KnapsackView'
import PlaybackControls from './PlaybackControls'
import SavedInputsPanel from './SavedInputsPanel'
import VisualizerPopup from './VisualizerPopup'

function KnapsackVisualizer({
  onOpenAuth,
  onCodeLineChange,
  savedInputsOpen = false,
  onCloseSavedInputs,
}) {
  const [presetId, setPresetId] = useState('classic')
  const [items, setItems] = useState(() =>
    KNAPSACK_PRESETS.classic.items.map((item) => ({ ...item }))
  )
  const [capacity, setCapacity] = useState(KNAPSACK_PRESETS.classic.capacity)
  const [capacityInput, setCapacityInput] = useState(String(KNAPSACK_PRESETS.classic.capacity))
  const [newName, setNewName] = useState('E')
  const [newWeight, setNewWeight] = useState('2')
  const [newValue, setNewValue] = useState('3')
  const [error, setError] = useState('')

  const steps = useMemo(() => knapsackSteps(items, capacity), [items, capacity])
  const player = useStepPlayer(steps)

  useEffect(() => {
    onCodeLineChange?.(player.currentStep?.codeLine ?? null)
  }, [onCodeLineChange, player.currentStep])

  function handlePresetChange(nextId) {
    const preset = KNAPSACK_PRESETS[nextId] ?? KNAPSACK_PRESETS.classic
    setPresetId(preset.id)
    setItems(preset.items.map((item) => ({ ...item })))
    setCapacity(preset.capacity)
    setCapacityInput(String(preset.capacity))
    setError('')
  }

  function handleApplyCapacity(event) {
    event.preventDefault()
    const trimmed = capacityInput.trim()
    const parsed = Number(trimmed)
    if (
      trimmed === '' ||
      !Number.isInteger(parsed) ||
      parsed < 0 ||
      parsed > MAX_KNAPSACK_CAPACITY
    ) {
      setError(`Capacity W must be an integer between 0 and ${MAX_KNAPSACK_CAPACITY}.`)
      return
    }
    setError('')
    setCapacity(parsed)
  }

  function handleAddItem(event) {
    event.preventDefault()
    if (items.length >= MAX_KNAPSACK_ITEMS) {
      setError(`Limit of ${MAX_KNAPSACK_ITEMS} items reached so the DP table stays readable.`)
      return
    }
    const wt = Number(newWeight.trim())
    const val = Number(newValue.trim())
    if (!Number.isInteger(wt) || wt < 1 || !Number.isInteger(val) || val < 0) {
      setError('Item weight must be an integer >= 1 and value an integer >= 0.')
      return
    }
    const cleanName = newName.trim() || `Item ${items.length + 1}`
    setError('')
    setItems((prev) => [...prev, { name: cleanName, weight: wt, value: val }])
    setNewName(String.fromCharCode(65 + items.length + 1))
  }

  function handleRemoveItem(index) {
    if (items.length <= 1) {
      setError('At least 1 item is required for 0/1 Knapsack.')
      return
    }
    setError('')
    setItems((prev) => prev.filter((_, idx) => idx !== index))
  }

  function handleLoadSaved(payload) {
    if (!payload) return
    const nextCap = Number(payload.capacity)
    if (
      Number.isInteger(nextCap) &&
      nextCap >= 0 &&
      nextCap <= MAX_KNAPSACK_CAPACITY &&
      Array.isArray(payload.items) &&
      payload.items.length > 0 &&
      payload.items.length <= MAX_KNAPSACK_ITEMS
    ) {
      setPresetId(payload.presetId && KNAPSACK_PRESETS[payload.presetId] ? payload.presetId : 'classic')
      setCapacity(nextCap)
      setCapacityInput(String(nextCap))
      setItems(
        payload.items.map((item, idx) => ({
          name: String(item.name || `Item ${idx + 1}`),
          weight: Number(item.weight) || 1,
          value: Number(item.value) || 0,
        }))
      )
      setError('')
    }
    onCloseSavedInputs?.()
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-2">
      <div className="shrink-0 space-y-2 rounded-xl border border-slate-200 bg-white px-3 py-2.5 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center gap-2">
          <label className="flex items-center gap-1.5 text-xs font-medium text-slate-700 dark:text-slate-300">
            <span>Preset</span>
            <select
              value={presetId}
              onChange={(event) => handlePresetChange(event.target.value)}
              className="rounded-lg border border-slate-300 bg-white px-2 py-1 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            >
              {Object.values(KNAPSACK_PRESETS).map((preset) => (
                <option key={preset.id} value={preset.id}>
                  {preset.label}
                </option>
              ))}
            </select>
          </label>

          <form onSubmit={handleApplyCapacity} className="flex items-center gap-1.5">
            <label className="flex items-center gap-1.5 text-xs font-medium text-slate-700 dark:text-slate-300">
              <span>Capacity W (0–{MAX_KNAPSACK_CAPACITY})</span>
              <input
                type="text"
                inputMode="numeric"
                aria-label="Knapsack capacity"
                value={capacityInput}
                onChange={(event) => setCapacityInput(event.target.value)}
                className="w-14 rounded-lg border border-slate-300 bg-white px-2 py-1 font-mono text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              />
            </label>
            <button
              type="submit"
              className="rounded-lg bg-teal-700 px-2.5 py-1 text-xs font-medium text-white hover:bg-teal-800 dark:bg-teal-700 dark:hover:bg-teal-800"
            >
              Set Capacity
            </button>
          </form>

          <button
            type="button"
            onClick={() => handlePresetChange(presetId)}
            className="ml-auto rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            Reset Preset
          </button>
        </div>

        <form
          onSubmit={handleAddItem}
          className="flex flex-wrap items-center gap-1.5 border-t border-slate-200 pt-2 dark:border-slate-800"
        >
          <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400">
            Add Item
          </span>
          <input
            type="text"
            aria-label="Item name"
            value={newName}
            onChange={(event) => setNewName(event.target.value)}
            placeholder="Name"
            className="w-16 rounded-lg border border-slate-300 bg-white px-2 py-1 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          />
          <label className="flex items-center gap-1 text-xs font-medium text-slate-700 dark:text-slate-300">
            <span>Wt</span>
            <input
              type="text"
              inputMode="numeric"
              aria-label="Item weight"
              value={newWeight}
              onChange={(event) => setNewWeight(event.target.value)}
              className="w-12 rounded-lg border border-slate-300 bg-white px-2 py-1 font-mono text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
          </label>
          <label className="flex items-center gap-1 text-xs font-medium text-slate-700 dark:text-slate-300">
            <span>Val</span>
            <input
              type="text"
              inputMode="numeric"
              aria-label="Item value"
              value={newValue}
              onChange={(event) => setNewValue(event.target.value)}
              className="w-12 rounded-lg border border-slate-300 bg-white px-2 py-1 font-mono text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
          </label>
          <button
            type="submit"
            className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            Add Item
          </button>

          <div className="flex flex-wrap items-center gap-1 pl-1">
            {items.map((item, idx) => (
              <button
                key={`${item.name}-${idx}`}
                type="button"
                onClick={() => handleRemoveItem(idx)}
                title={`Remove ${item.name}`}
                className="rounded border border-slate-200 bg-slate-50 px-1.5 py-0.5 font-mono text-[11px] text-slate-700 hover:bg-rose-50 hover:text-rose-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-rose-950/50 dark:hover:text-rose-300"
              >
                {item.name} ×
              </button>
            ))}
          </div>
        </form>

        {error && (
          <p role="alert" className="text-xs font-medium text-rose-700 dark:text-rose-400">
            {error}
          </p>
        )}
      </div>

      <KnapsackView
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
            algorithmId="knapsack-01"
            currentPayload={{ presetId, capacity, items }}
            onLoadPayload={handleLoadSaved}
            onOpenAuth={onOpenAuth}
          />
        </VisualizerPopup>
      )}
    </div>
  )
}

export default KnapsackVisualizer
