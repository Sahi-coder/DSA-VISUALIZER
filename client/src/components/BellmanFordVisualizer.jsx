import { useEffect, useMemo, useState } from 'react'
import { BELLMAN_PRESETS, bellmanFordSteps } from '../algorithms/graphs/bellmanFord'
import { useStepPlayer } from '../hooks/useStepPlayer'
import BellmanFordView from './BellmanFordView'
import PlaybackControls from './PlaybackControls'
import SavedInputsPanel from './SavedInputsPanel'
import VisualizerPopup from './VisualizerPopup'

function BellmanFordVisualizer({
  onOpenAuth,
  onCodeLineChange,
  savedInputsOpen = false,
  onCloseSavedInputs,
}) {
  const [presetId, setPresetId] = useState('negativeValid')
  const [edges, setEdges] = useState(() =>
    BELLMAN_PRESETS.negativeValid.edges.map((e) => [...e])
  )
  const [startNode, setStartNode] = useState('A')
  const [edgeFrom, setEdgeFrom] = useState('B')
  const [edgeTo, setEdgeTo] = useState('C')
  const [weightInput, setWeightInput] = useState('-3')
  const [notice, setNotice] = useState('')

  const preset = BELLMAN_PRESETS[presetId] ?? BELLMAN_PRESETS.negativeValid
  const nodes = preset.nodes

  const steps = useMemo(
    () => bellmanFordSteps(nodes, edges, startNode),
    [nodes, edges, startNode]
  )
  const player = useStepPlayer(steps)

  useEffect(() => {
    onCodeLineChange?.(player.currentStep?.codeLine ?? null)
  }, [onCodeLineChange, player.currentStep])

  function handlePresetChange(nextId) {
    const nextPreset = BELLMAN_PRESETS[nextId] ?? BELLMAN_PRESETS.negativeValid
    setPresetId(nextPreset.id)
    setEdges(nextPreset.edges.map((e) => [...e]))
    setStartNode(nextPreset.nodes[0]?.id ?? 'A')
    setNotice('')
  }

  function handleUpsertEdge(event) {
    event.preventDefault()
    if (edgeFrom === edgeTo) {
      setNotice('Choose two different vertices for a directed edge.')
      return
    }
    const w = Number(weightInput.trim())
    if (weightInput.trim() === '' || !Number.isInteger(w) || w < -99 || w > 99) {
      setNotice('Enter an integer edge weight between -99 and 99.')
      return
    }
    setNotice('')
    setEdges((prev) => {
      const idx = prev.findIndex(([u, v]) => u === edgeFrom && v === edgeTo)
      if (idx !== -1) {
        return prev.map((edge, i) => (i === idx ? [edgeFrom, edgeTo, w] : edge))
      }
      return [...prev, [edgeFrom, edgeTo, w]]
    })
  }

  function handleRemoveEdge() {
    const exists = edges.some(([u, v]) => u === edgeFrom && v === edgeTo)
    if (!exists) {
      setNotice(`No directed edge exists from ${edgeFrom} to ${edgeTo}.`)
      return
    }
    setNotice('')
    setEdges((prev) => prev.filter(([u, v]) => !(u === edgeFrom && v === edgeTo)))
  }

  function handleLoadSaved(payload) {
    if (!payload) return
    const nextId = payload.presetId && BELLMAN_PRESETS[payload.presetId] ? payload.presetId : 'negativeValid'
    setPresetId(nextId)
    if (Array.isArray(payload.edges)) {
      setEdges(payload.edges.map(([u, v, w]) => [u, v, Number(w)]))
    }
    if (payload.startNode) setStartNode(payload.startNode)
    setNotice('')
  }

  const edgeExists = edges.some(([u, v]) => u === edgeFrom && v === edgeTo)

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-2">
      <div className="shrink-0 space-y-2 rounded-xl border border-slate-200 bg-white px-3 py-2.5 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center gap-2.5">
          <label className="flex items-center gap-1.5 text-xs font-medium text-slate-700 dark:text-slate-300">
            <span>Preset</span>
            <select
              value={presetId}
              onChange={(event) => handlePresetChange(event.target.value)}
              className="rounded-lg border border-slate-300 bg-white px-2 py-1 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            >
              {Object.values(BELLMAN_PRESETS).map((item) => (
                <option key={item.id} value={item.id}>
                  {item.label}
                </option>
              ))}
            </select>
          </label>

          <label className="flex items-center gap-1.5 text-xs font-medium text-slate-700 dark:text-slate-300">
            <span>Source</span>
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
            Directed Edge
          </span>
          <select
            aria-label="Directed edge from"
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
          <span className="text-xs text-slate-600 dark:text-slate-400">→</span>
          <select
            aria-label="Directed edge to"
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
          <label className="flex items-center gap-1 text-xs font-medium text-slate-700 dark:text-slate-300">
            <span>Weight</span>
            <input
              type="text"
              aria-label="Directed edge weight"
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

      <BellmanFordView
        nodes={nodes}
        edges={edges}
        startNode={startNode}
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
            algorithmId="bellman-ford"
            currentPayload={{ presetId, edges, startNode }}
            onLoadPayload={handleLoadSaved}
            onOpenAuth={onOpenAuth}
          />
        </VisualizerPopup>
      )}
    </div>
  )
}

export default BellmanFordVisualizer
