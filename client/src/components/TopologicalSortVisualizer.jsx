import { useEffect, useMemo, useState } from 'react'
import { DAG_PRESETS, topologicalSortSteps } from '../algorithms/graphs/topologicalSort'
import { useStepPlayer } from '../hooks/useStepPlayer'
import PlaybackControls from './PlaybackControls'
import SavedInputsPanel from './SavedInputsPanel'
import TopologicalSortView from './TopologicalSortView'

function TopologicalSortVisualizer({ onOpenAuth, onCodeLineChange }) {
  const [presetId, setPresetId] = useState('buildPipeline')
  const [edges, setEdges] = useState(() => DAG_PRESETS.buildPipeline.edges.map((e) => [...e]))
  const [edgeFrom, setEdgeFrom] = useState('A')
  const [edgeTo, setEdgeTo] = useState('C')
  const [notice, setNotice] = useState('')

  const preset = DAG_PRESETS[presetId] ?? DAG_PRESETS.buildPipeline
  const nodes = preset.nodes

  const steps = useMemo(() => topologicalSortSteps(nodes, edges), [nodes, edges])
  const player = useStepPlayer(steps)

  useEffect(() => {
    onCodeLineChange?.(player.currentStep?.codeLine ?? null)
  }, [onCodeLineChange, player.currentStep])

  function handlePresetChange(nextId) {
    const nextPreset = DAG_PRESETS[nextId] ?? DAG_PRESETS.buildPipeline
    setPresetId(nextPreset.id)
    setEdges(nextPreset.edges.map((e) => [...e]))
    setEdgeFrom(nextPreset.nodes[0]?.id ?? 'A')
    setEdgeTo(nextPreset.nodes[1]?.id ?? 'B')
    setNotice('')
  }

  function handleToggleEdge() {
    if (edgeFrom === edgeTo) {
      setNotice('Choose two different vertices for a directed edge.')
      return
    }
    setNotice('')
    const exists = edges.some(([u, v]) => u === edgeFrom && v === edgeTo)
    if (exists) {
      setEdges((prev) => prev.filter(([u, v]) => !(u === edgeFrom && v === edgeTo)))
    } else {
      setEdges((prev) => [...prev, [edgeFrom, edgeTo]])
    }
  }

  function handleLoadSaved(payload) {
    if (!payload) return
    const nextId = payload.presetId && DAG_PRESETS[payload.presetId] ? payload.presetId : 'buildPipeline'
    setPresetId(nextId)
    if (Array.isArray(payload.edges)) setEdges(payload.edges.map(([u, v]) => [u, v]))
    setNotice('')
  }

  const edgeExists = edges.some(([u, v]) => u === edgeFrom && v === edgeTo)

  return (
    <div className="space-y-4">
      <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label className="flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300">
            <span>Preset</span>
            <select
              value={presetId}
              onChange={(event) => handlePresetChange(event.target.value)}
              className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            >
              {Object.values(DAG_PRESETS).map((item) => (
                <option key={item.id} value={item.id}>
                  {item.label}
                </option>
              ))}
            </select>
          </label>

          <button
            type="button"
            onClick={() => handlePresetChange(presetId)}
            className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            Reset Edges
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2 border-t border-slate-200 pt-3 dark:border-slate-800">
          <span className="text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400">
            Directed Edge
          </span>
          <select
            aria-label="Topo edge from"
            value={edgeFrom}
            onChange={(event) => setEdgeFrom(event.target.value)}
            className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 font-mono text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          >
            {nodes.map((n) => (
              <option key={n.id} value={n.id}>
                {n.id}
              </option>
            ))}
          </select>
          <span className="text-xs text-slate-600 dark:text-slate-400">→</span>
          <select
            aria-label="Topo edge to"
            value={edgeTo}
            onChange={(event) => setEdgeTo(event.target.value)}
            className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 font-mono text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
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
            className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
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

      <TopologicalSortView
        nodes={nodes}
        edges={edges}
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
        algorithmId="topological-sort"
        currentPayload={{ presetId, edges }}
        onLoadPayload={handleLoadSaved}
        onOpenAuth={onOpenAuth}
      />
    </div>
  )
}

export default TopologicalSortVisualizer
