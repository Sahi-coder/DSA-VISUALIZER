import { useEffect, useMemo, useState } from 'react'
import { MST_PRESETS, kruskalMstSteps, primMstSteps } from '../algorithms/graphs/primKruskalMst'
import { useStepPlayer } from '../hooks/useStepPlayer'
import MstView from './MstView'
import PlaybackControls from './PlaybackControls'
import SavedInputsPanel from './SavedInputsPanel'
import VisualizerPopup from './VisualizerPopup'

function MstVisualizer({
  algorithmId,
  mode = 'prim',
  onOpenAuth,
  onCodeLineChange,
  savedInputsOpen = false,
  onCloseSavedInputs,
}) {
  const [presetId, setPresetId] = useState('network')
  const [edges, setEdges] = useState(() => MST_PRESETS.network.edges.map((e) => [...e]))
  const [startNode, setStartNode] = useState('A')
  const [edgeFrom, setEdgeFrom] = useState('A')
  const [edgeTo, setEdgeTo] = useState('B')
  const [weightInput, setWeightInput] = useState('4')
  const [notice, setNotice] = useState('')

  const preset = MST_PRESETS[presetId] ?? MST_PRESETS.network
  const nodes = preset.nodes

  const steps = useMemo(
    () =>
      mode === 'kruskal'
        ? kruskalMstSteps(nodes, edges)
        : primMstSteps(nodes, edges, startNode),
    [mode, nodes, edges, startNode]
  )
  const player = useStepPlayer(steps)

  useEffect(() => {
    onCodeLineChange?.(player.currentStep?.codeLine ?? null)
  }, [onCodeLineChange, player.currentStep])

  function handlePresetChange(nextId) {
    const nextPreset = MST_PRESETS[nextId] ?? MST_PRESETS.network
    setPresetId(nextPreset.id)
    setEdges(nextPreset.edges.map((e) => [...e]))
    setStartNode(nextPreset.nodes[0]?.id ?? 'A')
    setNotice('')
  }

  function handleUpsertEdge(event) {
    event.preventDefault()
    if (edgeFrom === edgeTo) {
      setNotice('Choose two different vertices for an edge.')
      return
    }
    const w = Number(weightInput.trim())
    if (weightInput.trim() === '' || !Number.isInteger(w) || w < 1 || w > 999) {
      setNotice('Enter a positive integer edge weight between 1 and 999.')
      return
    }
    setNotice('')
    setEdges((prev) => {
      const idx = prev.findIndex(
        ([u, v]) => (u === edgeFrom && v === edgeTo) || (u === edgeTo && v === edgeFrom)
      )
      if (idx !== -1) return prev.map((e, i) => (i === idx ? [edgeFrom, edgeTo, w] : e))
      return [...prev, [edgeFrom, edgeTo, w]]
    })
  }

  function handleRemoveEdge() {
    const exists = edges.some(
      ([u, v]) => (u === edgeFrom && v === edgeTo) || (u === edgeTo && v === edgeFrom)
    )
    if (!exists) {
      setNotice(`No edge exists between ${edgeFrom} and ${edgeTo}.`)
      return
    }
    setNotice('')
    setEdges((prev) =>
      prev.filter(([u, v]) => !((u === edgeFrom && v === edgeTo) || (u === edgeTo && v === edgeFrom)))
    )
  }

  function handleLoadSaved(payload) {
    if (!payload) return
    const nextId = payload.presetId && MST_PRESETS[payload.presetId] ? payload.presetId : 'network'
    setPresetId(nextId)
    if (Array.isArray(payload.edges)) setEdges(payload.edges.map(([u, v, w]) => [u, v, Number(w)]))
    if (payload.startNode) setStartNode(payload.startNode)
    setNotice('')
    onCloseSavedInputs?.()
  }

  const edgeExists = edges.some(
    ([u, v]) => (u === edgeFrom && v === edgeTo) || (u === edgeTo && v === edgeFrom)
  )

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
              {Object.values(MST_PRESETS).map((item) => (
                <option key={item.id} value={item.id}>
                  {item.label}
                </option>
              ))}
            </select>
          </label>

          {mode === 'prim' && (
            <label className="flex items-center gap-1.5 text-xs font-medium text-slate-700 dark:text-slate-300">
              <span>Start</span>
              <select
                value={startNode}
                onChange={(event) => setStartNode(event.target.value)}
                className="rounded-lg border border-slate-300 bg-white px-2 py-1 font-mono text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              >
                {nodes.map((node) => (
                  <option key={node.id} value={node.id}>
                    {node.id}
                  </option>
                ))}
              </select>
            </label>
          )}

          <button
            type="button"
            onClick={() => handlePresetChange(presetId)}
            className="ml-auto rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            Reset Edges
          </button>
        </div>

        <form
          onSubmit={handleUpsertEdge}
          className="flex flex-wrap items-center gap-1.5 border-t border-slate-200 pt-2 dark:border-slate-800"
        >
          <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400">
            Edge
          </span>
          <select
            aria-label="MST edge from"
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
          <span className="text-xs text-slate-600 dark:text-slate-400">—</span>
          <select
            aria-label="MST edge to"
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
          <label className="flex items-center gap-1 text-xs font-medium text-slate-700 dark:text-slate-300">
            <span>Weight</span>
            <input
              type="text"
              inputMode="numeric"
              aria-label="MST edge weight"
              value={weightInput}
              onChange={(event) => setWeightInput(event.target.value)}
              className="w-14 rounded-lg border border-slate-300 bg-white px-2 py-1 font-mono text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
          </label>
          <button
            type="submit"
            className="rounded-lg bg-teal-700 px-2.5 py-1 text-xs font-medium text-white hover:bg-teal-800 dark:bg-teal-700 dark:hover:bg-teal-800"
          >
            {edgeExists ? 'Update Edge' : 'Add Edge'}
          </button>
          <button
            type="button"
            onClick={handleRemoveEdge}
            className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            Remove Edge
          </button>
        </form>

        {notice && (
          <p role="alert" className="text-xs font-medium text-rose-700 dark:text-rose-400">
            {notice}
          </p>
        )}
      </div>

      <MstView
        nodes={nodes}
        edges={edges}
        mode={mode}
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
            currentPayload={{ presetId, edges, startNode }}
            onLoadPayload={handleLoadSaved}
            onOpenAuth={onOpenAuth}
          />
        </VisualizerPopup>
      )}
    </div>
  )
}

export default MstVisualizer
