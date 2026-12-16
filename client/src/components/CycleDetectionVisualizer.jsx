import { useEffect, useMemo, useState } from 'react'
import { CYCLE_PRESETS, cycleDetectionSteps } from '../algorithms/graphs/cycleDetection'
import { useStepPlayer } from '../hooks/useStepPlayer'
import CycleDetectionView from './CycleDetectionView'
import PlaybackControls from './PlaybackControls'
import SavedInputsPanel from './SavedInputsPanel'
import VisualizerPopup from './VisualizerPopup'

function CycleDetectionVisualizer({
  onOpenAuth,
  onCodeLineChange,
  savedInputsOpen = false,
  onCloseSavedInputs,
}) {
  const [presetId, setPresetId] = useState('directedCycle')
  const [edges, setEdges] = useState(() =>
    CYCLE_PRESETS.directedCycle.edges.map((e) => [...e])
  )
  const [edgeFrom, setEdgeFrom] = useState('A')
  const [edgeTo, setEdgeTo] = useState('B')
  const [notice, setNotice] = useState('')

  const preset = CYCLE_PRESETS[presetId] ?? CYCLE_PRESETS.directedCycle
  const nodes = preset.nodes
  const directed = preset.directed

  const steps = useMemo(
    () => cycleDetectionSteps(nodes, edges, directed),
    [nodes, edges, directed]
  )
  const player = useStepPlayer(steps)

  useEffect(() => {
    onCodeLineChange?.(player.currentStep?.codeLine ?? null)
  }, [onCodeLineChange, player.currentStep])

  function handlePresetChange(nextId) {
    const nextPreset = CYCLE_PRESETS[nextId] ?? CYCLE_PRESETS.directedCycle
    setPresetId(nextPreset.id)
    setEdges(nextPreset.edges.map((e) => [...e]))
    setEdgeFrom(nextPreset.nodes[0]?.id ?? 'A')
    setEdgeTo(nextPreset.nodes[1]?.id ?? 'B')
    setNotice('')
  }

  function handleToggleEdge() {
    if (edgeFrom === edgeTo) {
      setNotice('Choose two different vertices for an edge.')
      return
    }
    setNotice('')
    const exists = edges.some(
      ([u, v]) => (u === edgeFrom && v === edgeTo) || (!directed && u === edgeTo && v === edgeFrom)
    )
    if (exists) {
      setEdges((prev) =>
        prev.filter(
          ([u, v]) => !((u === edgeFrom && v === edgeTo) || (!directed && u === edgeTo && v === edgeFrom))
        )
      )
    } else {
      setEdges((prev) => [...prev, [edgeFrom, edgeTo]])
    }
  }

  function handleLoadSaved(payload) {
    if (!payload) return
    const nextId = payload.presetId && CYCLE_PRESETS[payload.presetId] ? payload.presetId : 'directedCycle'
    setPresetId(nextId)
    if (Array.isArray(payload.edges)) setEdges(payload.edges.map(([u, v]) => [u, v]))
    setNotice('')
    onCloseSavedInputs?.()
  }

  const edgeExists = edges.some(
    ([u, v]) => (u === edgeFrom && v === edgeTo) || (!directed && u === edgeTo && v === edgeFrom)
  )

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-2">
      <div className="shrink-0 space-y-2 rounded-xl border border-slate-200 bg-white px-3 py-2.5 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label className="flex items-center gap-1.5 text-xs font-medium text-slate-700 dark:text-slate-300">
            <span>Preset</span>
            <select
              value={presetId}
              onChange={(event) => handlePresetChange(event.target.value)}
              className="rounded-lg border border-slate-300 bg-white px-2 py-1 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            >
              {Object.values(CYCLE_PRESETS).map((item) => (
                <option key={item.id} value={item.id}>
                  {item.label}
                </option>
              ))}
            </select>
          </label>

          <button
            type="button"
            onClick={() => handlePresetChange(presetId)}
            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            Reset Edges
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 border-t border-slate-200 pt-2 dark:border-slate-800">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400">
            {directed ? 'Directed Edge' : 'Undirected Edge'}
          </span>
          <select
            aria-label="Cycle edge from"
            value={edgeFrom}
            onChange={(event) => setEdgeFrom(event.target.value)}
            className="rounded-lg border border-slate-300 bg-white px-2 py-1 font-mono text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          >
            {nodes.map((n) => (
              <option key={n.id} value={n.id}>
                {n.id}
              </option>
            ))}
          </select>
          <span className="text-xs text-slate-600 dark:text-slate-400">
            {directed ? '→' : '—'}
          </span>
          <select
            aria-label="Cycle edge to"
            value={edgeTo}
            onChange={(event) => setEdgeTo(event.target.value)}
            className="rounded-lg border border-slate-300 bg-white px-2 py-1 font-mono text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          >
            {nodes.map((n) => (
              <option key={n.id} value={n.id}>
                {n.id}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={handleToggleEdge}
            className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            {edgeExists ? 'Remove Edge' : 'Add Edge'}
          </button>
        </div>

        {notice && (
          <p role="alert" className="text-xs font-medium text-rose-700 dark:text-rose-400">
            {notice}
          </p>
        )}
      </div>

      <CycleDetectionView
        nodes={nodes}
        edges={edges}
        directed={directed}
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
            algorithmId="cycle-detection"
            currentPayload={{ presetId, edges }}
            onLoadPayload={handleLoadSaved}
            onOpenAuth={onOpenAuth}
          />
        </VisualizerPopup>
      )}
    </div>
  )
}

export default CycleDetectionVisualizer
