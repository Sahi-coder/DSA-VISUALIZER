import { useEffect, useState } from 'react'
import { bstOperationSteps, buildBstFromValues } from '../algorithms/trees/bst'
import { useStepPlayer } from '../hooks/useStepPlayer'
import BstSvgView from './BstSvgView'
import PlaybackControls from './PlaybackControls'
import SavedInputsPanel from './SavedInputsPanel'
import VisualizerPopup from './VisualizerPopup'

const DEFAULT_VALUES = [40, 20, 60, 10, 30, 50, 70]
const MAX_NODES = 15

function countNodes(node) {
  if (!node) return 0
  return 1 + countNodes(node.left) + countNodes(node.right)
}

function extractPreorderValues(node, out = []) {
  if (!node) return out
  out.push(node.value)
  extractPreorderValues(node.left, out)
  extractPreorderValues(node.right, out)
  return out
}

function BstVisualizer({
  onOpenAuth,
  onCodeLineChange,
  savedInputsOpen = false,
  onCloseSavedInputs,
}) {
  const [liveRoot, setLiveRoot] = useState(() => buildBstFromValues(DEFAULT_VALUES))
  const [valueInput, setValueInput] = useState('25')
  const [error, setError] = useState('')
  const [steps, setSteps] = useState(() =>
    bstOperationSteps(buildBstFromValues(DEFAULT_VALUES), null)
  )

  const player = useStepPlayer(steps, { autoPlay: true })

  useEffect(() => {
    onCodeLineChange?.(player.currentStep?.codeLine ?? null)
  }, [onCodeLineChange, player.currentStep])

  function parseValue() {
    const trimmed = valueInput.trim()
    const num = Number(trimmed)
    if (trimmed === '' || !Number.isFinite(num)) {
      setError('Enter a valid number.')
      return null
    }
    return num
  }

  function handleInsert() {
    const num = parseValue()
    if (num === null) return
    if (countNodes(liveRoot) >= MAX_NODES) {
      setError(`Limit of ${MAX_NODES} nodes reached so the tree stays clear.`)
      return
    }
    setError('')
    const opSteps = bstOperationSteps(liveRoot, { type: 'insert', value: num })
    setSteps(opSteps)
    setLiveRoot(opSteps.at(-1).root)
  }

  function handleSearch() {
    const num = parseValue()
    if (num === null) return
    setError('')
    setSteps(bstOperationSteps(liveRoot, { type: 'search', value: num }))
  }

  function handleTraverse(order) {
    setError('')
    setSteps(bstOperationSteps(liveRoot, { type: 'traverse', order }))
  }

  function handleClear() {
    setError('')
    setLiveRoot(null)
    setSteps(bstOperationSteps(null, null))
  }

  function handleReset() {
    setError('')
    const freshRoot = buildBstFromValues(DEFAULT_VALUES)
    setLiveRoot(freshRoot)
    setSteps(bstOperationSteps(freshRoot, null))
  }

  function handleLoadSaved(payload) {
    if (!Array.isArray(payload?.values)) return
    const loadedRoot = buildBstFromValues(payload.values.slice(0, MAX_NODES))
    setLiveRoot(loadedRoot)
    setSteps(bstOperationSteps(loadedRoot, null))
    setError('')
    onCloseSavedInputs?.()
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-2">
      <div className="shrink-0 space-y-2 rounded-xl border border-slate-200 bg-white px-3 py-2.5 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center gap-2">
          <label className="flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-300">
            <span>Value</span>
            <input
              id="bst-value-input"
              type="text"
              value={valueInput}
              onChange={(event) => setValueInput(event.target.value)}
              className="w-16 rounded-lg border border-slate-300 bg-white px-2.5 py-1 font-mono text-sm text-slate-900 focus:border-teal-700 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:border-teal-500"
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
            onClick={handleSearch}
            className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100 sm:text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            Search
          </button>

          <div className="flex flex-wrap items-center gap-1.5 border-l border-slate-200 pl-2 dark:border-slate-800">
            {['inorder', 'preorder', 'postorder'].map((order) => (
              <button
                key={order}
                type="button"
                onClick={() => handleTraverse(order)}
                className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium capitalize text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
              >
                {order}
              </button>
            ))}
          </div>

          <div className="ml-auto flex flex-wrap gap-1.5">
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
          <p className="text-xs font-medium text-rose-700 dark:text-rose-400">
            {error}
          </p>
        )}
      </div>

      <BstSvgView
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
            algorithmId="bst"
            currentPayload={{ values: extractPreorderValues(liveRoot) }}
            onLoadPayload={handleLoadSaved}
            onOpenAuth={onOpenAuth}
          />
        </VisualizerPopup>
      )}
    </div>
  )
}

export default BstVisualizer
