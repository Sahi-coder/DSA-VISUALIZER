import { useEffect, useMemo, useState } from 'react'
import {
  addUndirectedEdge,
  buildAdjacencyList,
  GRAPH_PRESETS,
  hasUndirectedEdge,
  removeUndirectedEdge,
} from '../algorithms/graphs/graphData'
import { bfsSteps, dfsSteps } from '../algorithms/graphs/traversal'
import { useStepPlayer } from '../hooks/useStepPlayer'
import GraphSvgView from './GraphSvgView'
import PlaybackControls from './PlaybackControls'
import SavedInputsPanel from './SavedInputsPanel'
import VisualizerPopup from './VisualizerPopup'

function GraphVisualizer({
  onOpenAuth,
  onCodeLineChange,
  savedInputsOpen = false,
  onCloseSavedInputs,
}) {
  const [presetId, setPresetId] = useState('network')
  const [algorithm, setAlgorithm] = useState('bfs')
  const [edges, setEdges] = useState(() => GRAPH_PRESETS.network.edges)
  const [startNode, setStartNode] = useState('A')
  const [edgeFrom, setEdgeFrom] = useState('A')
  const [edgeTo, setEdgeTo] = useState('F')
  const [edgeNotice, setEdgeNotice] = useState('')

  const preset = GRAPH_PRESETS[presetId]
  const nodes = preset.nodes
  const adjacency = useMemo(
    () => buildAdjacencyList(nodes, edges),
    [nodes, edges]
  )

  const steps = useMemo(
    () =>
      algorithm === 'bfs'
        ? bfsSteps(adjacency, startNode)
        : dfsSteps(adjacency, startNode),
    [algorithm, adjacency, startNode]
  )
  const player = useStepPlayer(steps)

  useEffect(() => {
    onCodeLineChange?.(player.currentStep?.codeLine ?? null)
  }, [onCodeLineChange, player.currentStep])

  function handlePresetChange(nextId) {
    const nextPreset = GRAPH_PRESETS[nextId]
    setPresetId(nextId)
    setEdges(nextPreset.edges)
    setStartNode(nextPreset.nodes[0].id)
    setEdgeFrom(nextPreset.nodes[0].id)
    setEdgeTo(nextPreset.nodes[nextPreset.nodes.length - 1].id)
    setEdgeNotice('')
  }

  function handleToggleEdge() {
    if (edgeFrom === edgeTo) {
      setEdgeNotice('Pick two different nodes to connect or disconnect.')
      return
    }

    setEdgeNotice('')
    if (hasUndirectedEdge(edges, edgeFrom, edgeTo)) {
      setEdges((prev) => removeUndirectedEdge(prev, edgeFrom, edgeTo))
    } else {
      setEdges((prev) => addUndirectedEdge(prev, edgeFrom, edgeTo))
    }
  }

  function handleResetGraph() {
    setEdges(preset.edges)
    setEdgeNotice('')
  }

  function handleLoadSaved(payload) {
    const nextPreset = GRAPH_PRESETS[payload?.presetId]
    if (!nextPreset || !Array.isArray(payload?.edges)) return
    setPresetId(nextPreset.id)
    setEdges(payload.edges)
    if (payload.algorithm === 'bfs' || payload.algorithm === 'dfs') {
      setAlgorithm(payload.algorithm)
    }
    if (nextPreset.nodes.some((node) => node.id === payload.startNode)) {
      setStartNode(payload.startNode)
    } else {
      setStartNode(nextPreset.nodes[0].id)
    }
    setEdgeNotice('')
    onCloseSavedInputs?.()
  }

  const edgeExists = hasUndirectedEdge(edges, edgeFrom, edgeTo)

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-2">
      <div className="shrink-0 space-y-2 rounded-xl border border-slate-200 bg-white px-3 py-2.5 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            {[
              { id: 'bfs', label: 'BFS (Queue)' },
              { id: 'dfs', label: 'DFS (Stack)' },
            ].map((item) => {
              const active = algorithm === item.id
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setAlgorithm(item.id)}
                  aria-pressed={active}
                  className={`rounded-lg px-2.5 py-1 text-xs font-medium ${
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

          <div className="flex flex-wrap items-center gap-2">
            <label className="flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-300">
              <span>Preset</span>
              <select
                value={presetId}
                onChange={(event) => handlePresetChange(event.target.value)}
                className="rounded-lg border border-slate-300 bg-white px-2 py-1 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
              >
                {Object.values(GRAPH_PRESETS).map((item) => (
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
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 border-t border-slate-200 pt-2 dark:border-slate-800">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400">
            Edge
          </span>
          <select
            aria-label="Edge from node"
            value={edgeFrom}
            onChange={(event) => setEdgeFrom(event.target.value)}
            className="rounded-lg border border-slate-300 bg-white px-2 py-1 font-mono text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          >
            {nodes.map((node) => (
              <option key={node.id} value={node.id}>
                {node.id}
              </option>
            ))}
          </select>
          <span className="text-xs text-slate-500">—</span>
          <select
            aria-label="Edge to node"
            value={edgeTo}
            onChange={(event) => setEdgeTo(event.target.value)}
            className="rounded-lg border border-slate-300 bg-white px-2 py-1 font-mono text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          >
            {nodes.map((node) => (
              <option key={node.id} value={node.id}>
                {node.id}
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

          <button
            type="button"
            onClick={handleResetGraph}
            className="ml-auto rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            Reset Edges
          </button>
        </div>

        {edgeNotice && (
          <p className="text-xs font-medium text-rose-700 dark:text-rose-400">
            {edgeNotice}
          </p>
        )}
      </div>

      <GraphSvgView
        nodes={nodes}
        edges={edges}
        adjacency={adjacency}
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
            algorithmId="graph-traversal"
            currentPayload={{ presetId, edges, startNode, algorithm }}
            onLoadPayload={handleLoadSaved}
            onOpenAuth={onOpenAuth}
          />
        </VisualizerPopup>
      )}
    </div>
  )
}

export default GraphVisualizer
