import { useEffect, useMemo, useState } from 'react'
import {
  TREE_PRESETS,
  buildBinaryTreeFromLevelOrder,
  treeTraversalSteps,
} from '../algorithms/trees/treeTraversals'
import { useStepPlayer } from '../hooks/useStepPlayer'
import PlaybackControls from './PlaybackControls'
import SavedInputsPanel from './SavedInputsPanel'
import TreeTraversalsView from './TreeTraversalsView'

const TRAVERSAL_MODES = [
  { id: 'preorder', label: 'Preorder (N-L-R)' },
  { id: 'inorder', label: 'Inorder (L-N-R)' },
  { id: 'postorder', label: 'Postorder (L-R-N)' },
  { id: 'levelorder', label: 'Level-Order (BFS)' },
]

function parseTreeTokens(rawText) {
  const parts = rawText
    .split(/[\s,]+/)
    .map((s) => s.trim())
    .filter(Boolean)

  if (parts.length === 0) {
    return { error: 'Enter at least one integer node value (or comma-separated level-order list).' }
  }

  const tokens = []
  for (const part of parts) {
    if (part.toLowerCase() === 'null' || part.toLowerCase() === 'none') {
      tokens.push(null)
    } else {
      const num = Number(part)
      if (!Number.isInteger(num)) {
        return { error: `Invalid token "${part}": use integers or "null".` }
      }
      tokens.push(num)
    }
  }

  return buildBinaryTreeFromLevelOrder(tokens)
}

function TreeTraversalsVisualizer({ onOpenAuth, onCodeLineChange }) {
  const [presetId, setPresetId] = useState('balanced')
  const [treeInput, setTreeInput] = useState(TREE_PRESETS.balanced.input)
  const [root, setRoot] = useState(
    () => parseTreeTokens(TREE_PRESETS.balanced.input).root
  )
  const [mode, setMode] = useState('inorder')
  const [error, setError] = useState('')

  const steps = useMemo(() => treeTraversalSteps(root, mode), [root, mode])
  const player = useStepPlayer(steps)

  useEffect(() => {
    onCodeLineChange?.(player.currentStep?.codeLine ?? null)
  }, [onCodeLineChange, player.currentStep])

  function handlePresetChange(nextId) {
    const preset = TREE_PRESETS[nextId] ?? TREE_PRESETS.balanced
    setPresetId(preset.id)
    setTreeInput(preset.input)
    const built = parseTreeTokens(preset.input)
    if (!built.error) {
      setRoot(built.root)
      setError('')
    }
  }

  function handleBuildTree(event) {
    event.preventDefault()
    const built = parseTreeTokens(treeInput)
    if (built.error) {
      setError(built.error)
      return
    }
    setError('')
    setRoot(built.root)
  }

  function handleLoadSaved(payload) {
    if (!payload) return
    if (payload.mode && TRAVERSAL_MODES.some((m) => m.id === payload.mode)) {
      setMode(payload.mode)
    }
    if (typeof payload.treeInput === 'string') {
      setTreeInput(payload.treeInput)
      const built = parseTreeTokens(payload.treeInput)
      if (!built.error) {
        setRoot(built.root)
        setError('')
      }
    }
  }

  return (
    <div className="space-y-4">
      <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            {TRAVERSAL_MODES.map((item) => {
              const active = mode === item.id
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setMode(item.id)}
                  aria-pressed={active}
                  className={`rounded-lg px-3 py-1.5 text-xs font-medium sm:text-sm ${
                    active
                      ? 'bg-teal-700 text-white dark:bg-teal-700'
                      : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700'
                  }`}
                >
                  {item.label}
                </button>
              )
            })}
          </div>

          <label className="flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300">
            <span>Preset</span>
            <select
              value={presetId}
              onChange={(event) => handlePresetChange(event.target.value)}
              className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            >
              {Object.values(TREE_PRESETS).map((preset) => (
                <option key={preset.id} value={preset.id}>
                  {preset.label}
                </option>
              ))}
            </select>
          </label>
        </div>

        <form
          onSubmit={handleBuildTree}
          className="flex flex-wrap items-center gap-2 border-t border-slate-200 pt-3 dark:border-slate-800"
        >
          <label className="flex min-w-[220px] flex-1 items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300">
            <span className="shrink-0">Level-Order Nodes</span>
            <input
              type="text"
              aria-label="Level-order tree input"
              value={treeInput}
              onChange={(event) => setTreeInput(event.target.value)}
              placeholder="e.g. 10, 20, 30, null, 50"
              className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 font-mono text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
          </label>

          <button
            type="submit"
            className="rounded-lg bg-teal-700 px-3 py-1.5 text-xs font-medium text-white hover:bg-teal-800 dark:bg-teal-700 dark:hover:bg-teal-800"
          >
            Build Tree
          </button>
        </form>

        {error && (
          <p role="alert" className="text-xs font-medium text-rose-700 dark:text-rose-400">
            {error}
          </p>
        )}
      </div>

      <TreeTraversalsView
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
        algorithmId="tree-traversals"
        currentPayload={{ treeInput, mode }}
        onLoadPayload={handleLoadSaved}
        onOpenAuth={onOpenAuth}
      />
    </div>
  )
}

export default TreeTraversalsVisualizer
