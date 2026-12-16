import { useEffect, useMemo, useState } from 'react'
import { SEARCHING_ALGORITHMS } from '../algorithms/searching'
import { isSortedAscending } from '../algorithms/searching/stepHelpers'
import { useStepPlayer } from '../hooks/useStepPlayer'
import PlaybackControls from './PlaybackControls'
import SavedInputsPanel from './SavedInputsPanel'
import SearchingArrayView from './SearchingArrayView'
import VisualizerPopup from './VisualizerPopup'

const DEFAULT_ARRAY = [4, 9, 13, 18, 25, 31, 42, 56, 68, 74]
const DEFAULT_TARGET = 31

function generateRandomArray(size = 10, sorted = false) {
  const arr = Array.from({ length: size }, () => Math.floor(Math.random() * 90) + 5)
  return sorted ? arr.sort((a, b) => a - b) : arr
}

function parseArrayInput(rawText) {
  const tokens = rawText
    .split(/[\s,]+/)
    .map((item) => item.trim())
    .filter(Boolean)

  if (tokens.length < 2) {
    return { error: 'Enter at least 2 numbers separated by commas or spaces.' }
  }
  if (tokens.length > 20) {
    return { error: 'Please enter at most 20 numbers so cells stay readable.' }
  }

  const parsed = tokens.map(Number)
  if (parsed.some((num) => !Number.isFinite(num))) {
    return { error: 'All array entries must be valid numbers.' }
  }

  return { values: parsed, error: '' }
}

function SearchingVisualizer({
  algorithmId,
  onSelectAlgorithm,
  onOpenAuth,
  onCodeLineChange,
  compact = false,
  savedInputsOpen = false,
  onCloseSavedInputs,
}) {
  const [array, setArray] = useState(DEFAULT_ARRAY)
  const [inputText, setInputText] = useState(DEFAULT_ARRAY.join(', '))
  const [target, setTarget] = useState(DEFAULT_TARGET)
  const [targetText, setTargetText] = useState(String(DEFAULT_TARGET))
  const [inputError, setInputError] = useState('')

  const activeAlgorithm =
    SEARCHING_ALGORITHMS[algorithmId] ?? SEARCHING_ALGORITHMS['linear-search']
  const sorted = isSortedAscending(array)
  const needsSort = activeAlgorithm.requiresSorted && !sorted

  const steps = useMemo(
    () => activeAlgorithm.generateSteps(array, target),
    [activeAlgorithm, array, target]
  )
  const player = useStepPlayer(steps)

  useEffect(() => {
    onCodeLineChange?.(player.currentStep?.codeLine ?? null)
  }, [onCodeLineChange, player.currentStep])

  function handleApplyInputs(event) {
    event.preventDefault()
    const arrayResult = parseArrayInput(inputText)
    if (arrayResult.error) {
      setInputError(arrayResult.error)
      return
    }

    const parsedTarget = Number(targetText.trim())
    if (targetText.trim() === '' || !Number.isFinite(parsedTarget)) {
      setInputError('Enter a valid target number.')
      return
    }

    setArray(arrayResult.values)
    setTarget(parsedTarget)
    setInputError('')
  }

  function handleRandomize() {
    const next = generateRandomArray(10, activeAlgorithm.requiresSorted)
    const pickExisting = Math.random() < 0.75
    const nextTarget = pickExisting
      ? next[Math.floor(Math.random() * next.length)]
      : Math.floor(Math.random() * 90) + 5

    setArray(next)
    setInputText(next.join(', '))
    setTarget(nextTarget)
    setTargetText(String(nextTarget))
    setInputError('')
  }

  function handleSortAscending() {
    const sortedCopy = [...array].sort((a, b) => a - b)
    setArray(sortedCopy)
    setInputText(sortedCopy.join(', '))
    setInputError('')
  }

  function handleLoadSaved(payload) {
    if (!Array.isArray(payload?.array) || payload.array.length < 2) return
    setArray(payload.array)
    setInputText(payload.array.join(', '))
    if (Number.isFinite(payload.target)) {
      setTarget(payload.target)
      setTargetText(String(payload.target))
    }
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
          {Object.entries(SEARCHING_ALGORITHMS).map(([id, entry]) => {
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

      <div className="shrink-0 rounded-xl border border-slate-200 bg-white px-3 py-2.5 dark:border-slate-800 dark:bg-slate-900">
        <form
          onSubmit={handleApplyInputs}
          className="flex flex-wrap items-center gap-2 sm:flex-nowrap"
        >
          <div className="flex min-w-[170px] flex-1 items-center gap-2">
            <label
              htmlFor="search-array-input"
              className="shrink-0 text-xs font-medium text-slate-600 dark:text-slate-300"
            >
              Array (2–20 numbers)
            </label>
            <input
              id="search-array-input"
              type="text"
              value={inputText}
              onChange={(event) => setInputText(event.target.value)}
              className="min-w-0 flex-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 font-mono text-sm text-slate-900 focus:border-teal-700 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:border-teal-500"
            />
          </div>

          <div className="flex w-28 shrink-0 items-center gap-1.5">
            <label
              htmlFor="search-target-input"
              className="shrink-0 text-xs font-medium text-slate-600 dark:text-slate-300"
            >
              Target
            </label>
            <input
              id="search-target-input"
              type="text"
              value={targetText}
              onChange={(event) => setTargetText(event.target.value)}
              className="min-w-0 flex-1 rounded-lg border border-slate-300 bg-white px-2 py-1.5 font-mono text-sm text-slate-900 focus:border-teal-700 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:border-teal-500"
            />
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <button
              type="submit"
              className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 sm:text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              Apply
            </button>

            <button
              type="button"
              onClick={handleRandomize}
              className="rounded-lg bg-slate-800 px-3 py-1.5 text-xs font-medium text-white hover:bg-slate-700 sm:text-sm dark:bg-slate-700 dark:hover:bg-slate-600"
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

        {needsSort && (
          <div className="mt-2 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-amber-300 bg-amber-50 px-3 py-1.5 text-xs text-amber-900 dark:border-amber-700 dark:bg-amber-950/60 dark:text-amber-200">
            <span>
              Binary Search requires the array to be sorted in ascending order.
            </span>
            <button
              type="button"
              onClick={handleSortAscending}
              className="rounded-md bg-amber-600 px-2.5 py-1 font-medium text-white hover:bg-amber-700 dark:bg-amber-500 dark:text-slate-950 dark:hover:bg-amber-400"
            >
              Sort Array Ascending
            </button>
          </div>
        )}
      </div>

      <SearchingArrayView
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
            algorithmId={algorithmId}
            currentPayload={{ array, target }}
            onLoadPayload={handleLoadSaved}
            onOpenAuth={onOpenAuth}
          />
        </VisualizerPopup>
      )}
    </div>
  )
}

export default SearchingVisualizer
