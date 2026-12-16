import { useEffect, useMemo, useState } from 'react'
import { SORTING_ALGORITHMS } from '../algorithms/sorting'
import { useStepPlayer } from '../hooks/useStepPlayer'
import PlaybackControls from './PlaybackControls'
import SavedInputsPanel from './SavedInputsPanel'
import SortingBars from './SortingBars'
import VisualizerPopup from './VisualizerPopup'

const DEFAULT_ARRAY = [38, 27, 43, 12, 19, 52, 8, 31]

function generateRandomArray(size = 8) {
  return Array.from({ length: size }, () => Math.floor(Math.random() * 85) + 10)
}

function parseArrayInput(rawText) {
  const tokens = rawText
    .split(/[\s,]+/)
    .map((item) => item.trim())
    .filter(Boolean)

  if (tokens.length < 2) {
    return { error: 'Enter at least 2 numbers separated by commas or spaces.' }
  }
  if (tokens.length > 25) {
    return { error: 'Please enter at most 25 numbers so bars remain easy to read.' }
  }

  const parsed = tokens.map(Number)
  if (parsed.some((num) => !Number.isFinite(num))) {
    return { error: 'All entries must be valid numbers.' }
  }

  return { values: parsed, error: '' }
}

function SortingVisualizer({
  algorithmId,
  onSelectAlgorithm,
  onOpenAuth,
  onCodeLineChange,
  compact = false,
  savedInputsOpen = false,
  onCloseSavedInputs,
}) {
  const [array, setArray] = useState(DEFAULT_ARRAY)
  const [arraySize, setArraySize] = useState(8)
  const [inputText, setInputText] = useState(DEFAULT_ARRAY.join(', '))
  const [inputError, setInputError] = useState('')

  const activeAlgorithm = SORTING_ALGORITHMS[algorithmId] ?? SORTING_ALGORITHMS['bubble-sort']
  const steps = useMemo(
    () => activeAlgorithm.generateSteps(array),
    [activeAlgorithm, array]
  )
  const player = useStepPlayer(steps)

  useEffect(() => {
    onCodeLineChange?.(player.currentStep?.codeLine ?? null)
  }, [onCodeLineChange, player.currentStep])

  function handleRandomize() {
    const next = generateRandomArray(arraySize)
    setArray(next)
    setInputText(next.join(', '))
    setInputError('')
  }

  function handleApplyCustomInput(event) {
    event.preventDefault()
    const result = parseArrayInput(inputText)
    if (result.error) {
      setInputError(result.error)
      return
    }
    setArray(result.values)
    setArraySize(result.values.length)
    setInputError('')
  }

  function handleLoadSaved(payload) {
    if (!Array.isArray(payload?.array) || payload.array.length < 2) return
    setArray(payload.array)
    setArraySize(Math.min(Math.max(payload.array.length, 4), 20))
    setInputText(payload.array.join(', '))
    setInputError('')
    onCloseSavedInputs?.()
  }

  return (
    <div className={compact ? 'flex min-h-0 flex-1 flex-col gap-2.5' : 'space-y-4'}>
      {!compact && (
        <div className="flex flex-wrap items-center gap-2 rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-slate-900">
          <span className="px-1 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Algorithm
          </span>
          {Object.entries(SORTING_ALGORITHMS).map(([id, entry]) => {
            const isCurrent = id === algorithmId
            return (
              <button
                key={id}
                type="button"
                onClick={() => onSelectAlgorithm(id)}
                aria-pressed={isCurrent}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors sm:text-sm ${
                  isCurrent
                    ? 'bg-teal-700 text-white dark:bg-teal-700'
                    : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                {entry.label}
              </button>
            )
          })}
        </div>
      )}

      <div
        className={`rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900 ${
          compact ? 'shrink-0 px-3 py-2.5' : 'p-4'
        }`}
      >
        <form
          onSubmit={handleApplyCustomInput}
          className={
            compact
              ? 'flex flex-wrap items-center gap-2 sm:flex-nowrap'
              : 'flex flex-col gap-3 sm:flex-row sm:items-end'
          }
        >
          <div className={compact ? 'flex min-w-[180px] flex-1 items-center gap-2' : 'flex-1'}>
            <label
              htmlFor="custom-array-input"
              className={
                compact
                  ? 'shrink-0 text-xs font-medium text-slate-600 dark:text-slate-300'
                  : 'block text-xs font-medium text-slate-600 dark:text-slate-300'
              }
            >
              {compact ? 'Custom Array' : 'Custom Array (2–25 numbers)'}
            </label>
            <input
              id="custom-array-input"
              type="text"
              value={inputText}
              onChange={(event) => setInputText(event.target.value)}
              placeholder="e.g. 38, 27, 43, 12, 19"
              className={`w-full rounded-lg border border-slate-300 bg-white font-mono text-sm text-slate-900 focus:border-teal-700 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:border-teal-500 ${
                compact ? 'min-w-0 px-2.5 py-1.5' : 'mt-1 px-3 py-2'
              }`}
            />
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-2">
            <button
              type="submit"
              className={`rounded-lg border border-slate-200 bg-slate-50 font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 ${
                compact ? 'px-3 py-1.5 text-xs sm:text-sm' : 'px-3.5 py-2 text-sm'
              }`}
            >
              Apply
            </button>

            <label className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-600 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-300">
              <span>Size</span>
              <input
                type="range"
                min="4"
                max="20"
                value={arraySize}
                onChange={(event) => setArraySize(Number(event.target.value))}
                aria-label="Random array size"
                className="w-14 accent-teal-700 dark:accent-teal-500"
              />
              <span className="w-4 text-right font-mono">{arraySize}</span>
            </label>

            <button
              type="button"
              onClick={handleRandomize}
              className={`rounded-lg bg-slate-800 font-medium text-white hover:bg-slate-700 dark:bg-slate-700 dark:hover:bg-slate-600 ${
                compact ? 'px-3 py-1.5 text-xs sm:text-sm' : 'px-3.5 py-2 text-sm'
              }`}
            >
              Randomize
            </button>
          </div>
        </form>

        {inputError && (
          <p className="mt-1.5 text-xs font-medium text-rose-700 dark:text-rose-400">
            {inputError}
          </p>
        )}
      </div>

      <SortingBars
        step={player.currentStep}
        stepIndex={player.stepIndex}
        totalSteps={player.totalSteps}
        compact={compact}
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
        compact={compact}
      />

      {!compact && (
        <SavedInputsPanel
          algorithmId={algorithmId}
          currentPayload={{ array }}
          onLoadPayload={handleLoadSaved}
          onOpenAuth={onOpenAuth}
        />
      )}

      {compact && savedInputsOpen && (
        <VisualizerPopup title="Saved Inputs" onClose={() => onCloseSavedInputs?.()}>
          <SavedInputsPanel
            algorithmId={algorithmId}
            currentPayload={{ array }}
            onLoadPayload={handleLoadSaved}
            onOpenAuth={onOpenAuth}
          />
        </VisualizerPopup>
      )}
    </div>
  )
}

export default SortingVisualizer
