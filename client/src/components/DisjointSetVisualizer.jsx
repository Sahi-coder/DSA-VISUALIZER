import { useEffect, useState } from 'react'
import { createDsuState, disjointSetOperationSteps } from '../algorithms/graphs/disjointSet'
import { useStepPlayer } from '../hooks/useStepPlayer'
import DisjointSetView from './DisjointSetView'
import PlaybackControls from './PlaybackControls'
import SavedInputsPanel from './SavedInputsPanel'

function DisjointSetVisualizer({ onOpenAuth, onCodeLineChange }) {
  const [size, setSize] = useState(7)
  const [liveState, setLiveState] = useState(() => createDsuState(7))
  const [elemA, setElemA] = useState('0')
  const [elemB, setElemB] = useState('1')
  const [steps, setSteps] = useState(() => disjointSetOperationSteps(createDsuState(7), null))

  const player = useStepPlayer(steps, { autoPlay: true })

  useEffect(() => {
    onCodeLineChange?.(player.currentStep?.codeLine ?? null)
  }, [onCodeLineChange, player.currentStep])

  function runOp(op) {
    const opSteps = disjointSetOperationSteps(liveState, op)
    setSteps(opSteps)
    const last = opSteps[opSteps.length - 1]
    if (last && last.highlightRole !== 'error') {
      setLiveState(last.state)
    }
  }

  function handleSizeChange(nextSize) {
    const n = Number(nextSize)
    const fresh = createDsuState(n)
    setSize(n)
    setLiveState(fresh)
    setElemA('0')
    setElemB('1')
    setSteps(disjointSetOperationSteps(fresh, null))
  }

  function handleReset() {
    const fresh = createDsuState(size)
    setLiveState(fresh)
    setSteps(disjointSetOperationSteps(fresh, null))
  }

  function handleLoadSaved(payload) {
    if (!payload || !Array.isArray(payload.parent) || !Array.isArray(payload.rank)) return
    const nextState = {
      n: payload.parent.length,
      parent: [...payload.parent],
      rank: [...payload.rank],
    }
    setSize(nextState.n)
    setLiveState(nextState)
    setSteps(disjointSetOperationSteps(nextState, null))
  }

  const indices = Array.from({ length: size }, (_, i) => i)

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2 rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <label className="flex items-center gap-1.5 text-xs font-medium text-slate-700 dark:text-slate-300">
          <span>Elements</span>
          <select
            value={size}
            onChange={(event) => handleSizeChange(event.target.value)}
            className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 font-mono text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          >
            {[5, 6, 7, 8, 10].map((n) => (
              <option key={n} value={n}>
                {n} (0..{n - 1})
              </option>
            ))}
          </select>
        </label>

        <label className="flex items-center gap-1.5 text-xs font-medium text-slate-700 dark:text-slate-300">
          <span>A</span>
          <select
            aria-label="DSU element A"
            value={elemA}
            onChange={(event) => setElemA(event.target.value)}
            className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 font-mono text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          >
            {indices.map((i) => (
              <option key={i} value={String(i)}>
                {i}
              </option>
            ))}
          </select>
        </label>

        <label className="flex items-center gap-1.5 text-xs font-medium text-slate-700 dark:text-slate-300">
          <span>B</span>
          <select
            aria-label="DSU element B"
            value={elemB}
            onChange={(event) => setElemB(event.target.value)}
            className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 font-mono text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          >
            {indices.map((i) => (
              <option key={i} value={String(i)}>
                {i}
              </option>
            ))}
          </select>
        </label>

        <button
          type="button"
          onClick={() => runOp({ type: 'union', a: Number(elemA), b: Number(elemB) })}
          className="rounded-lg bg-teal-700 px-3 py-1.5 text-xs font-medium text-white hover:bg-teal-800 dark:bg-teal-700 dark:hover:bg-teal-800"
        >
          Union (A, B)
        </button>

        <button
          type="button"
          onClick={() => runOp({ type: 'find', a: Number(elemA) })}
          className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
        >
          Find Root (A)
        </button>

        <button
          type="button"
          onClick={() => runOp({ type: 'connected', a: Number(elemA), b: Number(elemB) })}
          className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
        >
          Connected?
        </button>

        <button
          type="button"
          onClick={handleReset}
          className="ml-auto rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
        >
          Reset Sets
        </button>
      </div>

      <DisjointSetView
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
        algorithmId="disjoint-set"
        currentPayload={liveState}
        onLoadPayload={handleLoadSaved}
        onOpenAuth={onOpenAuth}
      />
    </div>
  )
}

export default DisjointSetVisualizer
