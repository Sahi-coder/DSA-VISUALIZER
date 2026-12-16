import { useEffect, useMemo, useState } from 'react'
import { WEIGHTED_GRAPH_PRESETS, dijkstraSteps } from '../algorithms/graphs/dijkstra'
import { useStepPlayer } from '../hooks/useStepPlayer'
import DijkstraView from './DijkstraView'
import PlaybackControls from './PlaybackControls'
import SavedInputsPanel from './SavedInputsPanel'
import VisualizerPopup from './VisualizerPopup'

function findEdgeWeight(edges, u, v) {
  const found = edges.find(([a, b]) => (a === u && b === v) || (a === v && b === u))
  return found ? String(found[2]) : '1'
}

function DijkstraVisualizer({
  onOpenAuth,
  onCodeLineChange,
  savedInputsOpen = false,
  onCloseSavedInputs,
}) {
  const [presetId, setPresetId] = useState('city')
  const [edges, setEdges] = useState(() =>
    WEIGHTED_GRAPH_PRESETS.city.edges.map((edge) => [...edge])
  )
  const [startNode, setStartNode] = useState('A')
  const [targetNode, setTargetNode] = useState('F')
  const [edgeFrom, setEdgeFrom] = useState('A')
  const [edgeTo, setEdgeTo] = useState('B')
  const [weightInput, setWeightInput] = useState('4')
  const [edgeNotice, setEdgeNotice] = useState('')

  const preset = WEIGHTED_GRAPH_PRESETS[presetId] ?? WEIGHTED_GRAPH_PRESETS.city
  const nodes = preset.nodes

  const steps = useMemo(
    () => dijkstraSteps(nodes, edges, startNode, targetNode),
    [nodes, edges, startNode, targetNode]
  )

  const player = useStepPlayer(steps)

  useEffect(() => {
    onCodeLineChange?.(player.currentStep?.codeLine ?? null)
  }, [onCodeLineChange, player.currentStep])

  function handlePresetChange(nextId) {
    const nextPreset = WEIGHTED_GRAPH_PRESETS[nextId] ?? WEIGHTED_GRAPH_PRESETS.city
    const nextEdges = nextPreset.edges.map((edge) => [...edge])
    setPresetId(nextPreset.id)
    setEdges(nextEdges)
    setStartNode(nextPreset.nodes[0]?.id ?? 'A')
    setTargetNode(nextPreset.nodes[nextPreset.nodes.length - 1]?.id ?? 'F')
    setWeightInput(findEdgeWeight(nextEdges, edgeFrom, edgeTo))
    setEdgeNotice('')
  }

  function handleEdgeEndpointChange(nextFrom, nextTo) {
    setEdgeFrom(nextFrom)
    setEdgeTo(nextTo)
    setWeightInput(findEdgeWeight(edges, nextFrom, nextTo))
    setEdgeNotice('')
  }

  function handleUpsertEdge(event) {
    event.preventDefault()
    if (edgeFrom === edgeTo) {
      setEdgeNotice('Choose two different nodes for an edge.')
      return
    }

    const trimmed = weightInput.trim()
    const w = Number(trimmed)
    if (trimmed === '' || !Number.isFinite(w) || w < 0) {
      setEdgeNotice('Edge weight must be a non-negative number (>= 0) for Dijkstra.')
      return
    }
    if (w > 999) {
      setEdgeNotice('Edge weight must be 999 or less so badges remain readable.')
      return
    }

    setEdgeNotice('')
    setEdges((prev) => {
      const idx = prev.findIndex(
        ([u, v]) => (u === edgeFrom && v === edgeTo) || (u === edgeTo && v === edgeFrom)
      )
      if (idx !== -1) {
        return prev.map((edge, i) => (i === idx ? [edgeFrom, edgeTo, w] : edge))
      }
      return [...prev, [edgeFrom, edgeTo, w]]
    })
  }

  function handleRemoveEdge() {
    const exists = edges.some(
      ([u, v]) => (u === edgeFrom && v === edgeTo) || (u === edgeTo && v === edgeFrom)
    )
    if (!exists) {
      setEdgeNotice(`No edge exists between ${edgeFrom} and ${edgeTo}.`)
      return
    }
    setEdgeNotice('')
    setEdges((prev) =>
      prev.filter(
        ([u, v]) => !((u === edgeFrom && v === edgeTo) || (u === edgeTo && v === edgeFrom))
      )
    )
  }

  function handleResetGraph() {
    const resetEdges = preset.edges.map((edge) => [...edge])
    setEdges(resetEdges)
    setWeightInput(findEdgeWeight(resetEdges, edgeFrom, edgeTo))
    setEdgeNotice('')
  }

  function handleLoadSaved(payload) {
    if (!payload) return
    const nextId = payload.presetId && WEIGHTED_GRAPH_PRESETS[payload.presetId] ? payload.presetId : 'city'
    const nextPreset = WEIGHTED_GRAPH_PRESETS[nextId]
    const validIds = new Set(nextPreset.nodes.map((n) => n.id))
    const nextEdges = Array.isArray(payload.edges)
      ? payload.edges.filter(
          (edge) =>
            Array.isArray(edge) &&
            edge.length === 3 &&
            validIds.has(edge[0]) &&
            validIds.has(edge[1]) &&
            Number.isFinite(Number(edge[2])) &&
            Number(edge[2]) >= 0
        )
      : nextPreset.edges.map((e) => [...e])

    setPresetId(nextId)
    setEdges(nextEdges.map(([u, v, w]) => [u, v, Number(w)]))
    setStartNode(validIds.has(payload.startNode) ? payload.startNode : 'A')
    setTargetNode(validIds.has(payload.targetNode) ? payload.targetNode : 'F')
    setEdgeNotice('')
    onCloseSavedInputs?.()
  }

  const edgeExists = edges.some(
    ([u, v]) => (u === edgeFrom && v === edgeTo) || (u === edgeTo && v === edgeFrom)
  )

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-2">
      <div className="shrink-0 space-y-2 rounded-xl border border-slate-200 bg-white px-3 py-2.5 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <label className="flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-300">
              <span>Preset</span>
              <select
                value={presetId}
                onChange={(event) => handlePresetChange(event.target.value)}
                className="rounded-lg border border-slate-300 bg-white px-2 py-1 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              >
                {Object.values(WEIGHTED_GRAPH_PRESETS).map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.label}
                  </option>
                ))}
              </select>
            </label>

            <label className="flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-300">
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

            <label className="flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-300">
              <span>Target</span>
              <select
                value={targetNode}
                onChange={(event) => setTargetNode(event.target.value)}
                className="rounded-lg border border-slate-300 bg-white px-2 py-1 font-mono text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              >
                {nodes.map((node) => (
                  <option key={node.id} value={node.id}>
                    {node.id}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>

        <form
          onSubmit={handleUpsertEdge}
          className="flex flex-wrap items-center gap-1.5 border-t border-slate-200 pt-2 dark:border-slate-800"
        >
          <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400">
            Weighted Edge
          </span>

          <select
            aria-label="Edge from node"
            value={edgeFrom}
            onChange={(event) => handleEdgeEndpointChange(event.target.value, edgeTo)}
            className="rounded-lg border border-slate-300 bg-white px-2 py-1 font-mono text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          >
            {nodes.map((node) => (
              <option key={node.id} value={node.id}>
                {node.id}
              </option>
            ))}
          </select>

          <span className="text-xs text-slate-600 dark:text-slate-400">—</span>

          <select
            aria-label="Edge to node"
            value={edgeTo}
            onChange={(event) => handleEdgeEndpointChange(edgeFrom, event.target.value)}
            className="rounded-lg border border-slate-300 bg-white px-2 py-1 font-mono text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          >
            {nodes.map((node) => (
              <option key={node.id} value={node.id}>
                {node.id}
              </option>
            ))}
          </select>

          <label className="flex items-center gap-1 text-xs font-medium text-slate-600 dark:text-slate-300">
            <span>Weight</span>
            <input
              type="text"
              inputMode="numeric"
              aria-label="Edge weight"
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

          <button
            type="button"
            onClick={handleResetGraph}
            className="ml-auto rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            Reset Edges
          </button>
        </form>

        {edgeNotice && (
          <p role="alert" className="text-xs font-medium text-rose-700 dark:text-rose-400">
            {edgeNotice}
          </p>
        )}
      </div>

      <DijkstraView
        nodes={nodes}
        edges={edges}
        startNode={startNode}
        targetNode={targetNode}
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
            algorithmId="dijkstra"
            currentPayload={{ presetId, edges, startNode, targetNode }}
            onLoadPayload={handleLoadSaved}
            onOpenAuth={onOpenAuth}
          />
        </VisualizerPopup>
      )}
    </div>
  )
}

export default DijkstraVisualizer
