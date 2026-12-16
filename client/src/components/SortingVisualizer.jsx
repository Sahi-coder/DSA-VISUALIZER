import { useMemo, useState } from 'react'
import { bubbleSortSteps } from '../algorithms/sorting/bubbleSort'
import { useStepPlayer } from '../hooks/useStepPlayer'
import PlaybackControls from './PlaybackControls'
import SortingBars from './SortingBars'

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

function SortingVisualizer() {
  const [array, setArray] = useState(DEFAULT_ARRAY)
  const [arraySize, setArraySize] = useState(8)
  const [inputText, setInputText] = useState(DEFAULT_ARRAY.join(', '))
  const [inputError, setInputError] = useState('')

  const steps = useMemo(() => bubbleSortSteps(array), [array])
  const player = useStepPlayer(steps)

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

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
        <form
          onSubmit={handleApplyCustomInput}
          className="flex flex-col gap-3 sm:flex-row sm:items-end"
        >
          <div className="flex-1">
            <label
              htmlFor="custom-array-input"
              className="block text-xs font-medium text-slate-600 dark:text-slate-300"
            >
              Custom Array (2–25 numbers)
            </label>
            <input
              id="custom-array-input"
              type="text"
              value={inputText}
              onChange={(event) => setInputText(event.target.value)}
              placeholder="e.g. 38, 27, 43, 12, 19"
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm text-slate-900 focus:border-teal-700 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:border-teal-500"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="submit"
              className="rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              Apply
            </button>

            <label className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-600 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-300">
              <span>Size</span>
              <input
                type="range"
                min="4"
                max="20"
                value={arraySize}
                onChange={(event) => setArraySize(Number(event.target.value))}
                aria-label="Random array size"
                className="w-16 accent-teal-700 dark:accent-teal-500"
              />
              <span className="w-5 text-right font-mono">{arraySize}</span>
            </label>

            <button
              type="button"
              onClick={handleRandomize}
              className="rounded-lg bg-slate-800 px-3.5 py-2 text-sm font-medium text-white hover:bg-slate-700 dark:bg-slate-700 dark:hover:bg-slate-600"
            >
              Randomize
            </button>
          </div>
        </form>

        {inputError && (
          <p className="mt-2 text-xs font-medium text-rose-700 dark:text-rose-400">
            {inputError}
          </p>
        )}
      </div>

      <SortingBars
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
    </div>
  )
}

export default SortingVisualizer
