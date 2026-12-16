import { useEffect, useMemo, useState } from 'react'
import { MAZE_PRESETS, ratInMazeSteps } from '../algorithms/backtracking/ratInMaze'
import { useStepPlayer } from '../hooks/useStepPlayer'
import PlaybackControls from './PlaybackControls'
import RatInMazeView from './RatInMazeView'
import SavedInputsPanel from './SavedInputsPanel'

function cloneMaze(grid) {
  return grid.map((row) => [...row])
}

function RatInMazeVisualizer({ onOpenAuth, onCodeLineChange }) {
  const [presetId, setPresetId] = useState('classic4')
  const [grid, setGrid] = useState(() => cloneMaze(MAZE_PRESETS.classic4.grid))

  const steps = useMemo(() => ratInMazeSteps(grid), [grid])
  const player = useStepPlayer(steps)

  useEffect(() => {
    onCodeLineChange?.(player.currentStep?.codeLine ?? null)
  }, [onCodeLineChange, player.currentStep])

  function handlePresetChange(nextId) {
    const preset = MAZE_PRESETS[nextId] ?? MAZE_PRESETS.classic4
    setPresetId(preset.id)
    setGrid(cloneMaze(preset.grid))
  }

  function handleToggleCell(r, c) {
    const n = grid.length
    if ((r === 0 && c === 0) || (r === n - 1 && c === n - 1)) return
    setGrid((prev) =>
      prev.map((row, rIdx) =>
        rIdx === r ? row.map((val, cIdx) => (cIdx === c ? (val === 1 ? 0 : 1) : val)) : row
      )
    )
  }

  function handleLoadSaved(payload) {
    if (!payload || !Array.isArray(payload.grid)) return
    if (payload.grid.length >= 2 && payload.grid.length <= 6) {
      setGrid(cloneMaze(payload.grid))
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <label className="flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300">
          <span>Maze Preset</span>
          <select
            value={presetId}
            onChange={(event) => handlePresetChange(event.target.value)}
            className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
          >
            {Object.values(MAZE_PRESETS).map((preset) => (
              <option key={preset.id} value={preset.id}>
                {preset.label}
              </option>
            ))}
          </select>
        </label>

        <button
          type="button"
          onClick={() => handlePresetChange(presetId)}
          className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
        >
          Reset Maze
        </button>
      </div>

      <RatInMazeView
        step={player.currentStep}
        stepIndex={player.stepIndex}
        totalSteps={player.totalSteps}
        onToggleCell={handleToggleCell}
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
        algorithmId="rat-in-maze"
        currentPayload={{ presetId, grid }}
        onLoadPayload={handleLoadSaved}
        onOpenAuth={onOpenAuth}
      />
    </div>
  )
}

export default RatInMazeVisualizer
