import { useEffect, useMemo, useState } from 'react'
import {
  SUDOKU_PRESETS,
  cloneGrid,
  sudokuSolverSteps,
  validateSudokuBoard,
} from '../algorithms/backtracking/sudoku'
import { useStepPlayer } from '../hooks/useStepPlayer'
import PlaybackControls from './PlaybackControls'
import SavedInputsPanel from './SavedInputsPanel'
import SudokuView from './SudokuView'
import VisualizerPopup from './VisualizerPopup'

function formatGridText(board) {
  return board.map((row) => row.join(' ')).join('; ')
}

function parseGridText(rawText) {
  const rows = rawText
    .split(/[;\n]+/)
    .map((r) => r.trim())
    .filter(Boolean)

  if (rows.length !== 4 && rows.length !== 9) {
    return { error: 'Enter 4 rows (for 4x4) or 9 rows (for 9x9) separated by semicolons.' }
  }

  const parsed = rows.map((rowText) =>
    rowText
      .split(/[\s,]+/)
      .map((cell) => cell.trim())
      .filter(Boolean)
      .map(Number)
  )

  const err = validateSudokuBoard(parsed)
  if (err) return { error: err }
  return { board: parsed, error: '' }
}

function SudokuVisualizer({
  onOpenAuth,
  onCodeLineChange,
  savedInputsOpen = false,
  onCloseSavedInputs,
}) {
  const [presetId, setPresetId] = useState('mini4')
  const [board, setBoard] = useState(() => cloneGrid(SUDOKU_PRESETS.mini4.board))
  const [gridText, setGridText] = useState(() => formatGridText(SUDOKU_PRESETS.mini4.board))
  const [error, setError] = useState('')

  const steps = useMemo(() => sudokuSolverSteps(board), [board])
  const player = useStepPlayer(steps)

  useEffect(() => {
    onCodeLineChange?.(player.currentStep?.codeLine ?? null)
  }, [onCodeLineChange, player.currentStep])

  function handlePresetChange(nextId) {
    const preset = SUDOKU_PRESETS[nextId] ?? SUDOKU_PRESETS.mini4
    const nextBoard = cloneGrid(preset.board)
    setPresetId(preset.id)
    setBoard(nextBoard)
    setGridText(formatGridText(nextBoard))
    setError('')
  }

  function handleApplyGrid(event) {
    event.preventDefault()
    const result = parseGridText(gridText)
    if (result.error) {
      setError(result.error)
      return
    }
    setError('')
    setBoard(result.board)
  }

  function handleLoadSaved(payload) {
    if (!payload || !Array.isArray(payload.board)) return
    const err = validateSudokuBoard(payload.board)
    if (err) return
    const nextBoard = cloneGrid(payload.board)
    setBoard(nextBoard)
    setGridText(formatGridText(nextBoard))
    setError('')
    onCloseSavedInputs?.()
  }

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
              {Object.values(SUDOKU_PRESETS).map((preset) => (
                <option key={preset.id} value={preset.id}>
                  {preset.label}
                </option>
              ))}
            </select>
          </label>

          <button
            type="button"
            onClick={() => handlePresetChange(presetId)}
            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            Reset Puzzle
          </button>
        </div>

        <form
          onSubmit={handleApplyGrid}
          className="flex flex-wrap items-center gap-2 border-t border-slate-200 pt-2 dark:border-slate-800"
        >
          <label className="flex min-w-[200px] flex-1 items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300">
            <span className="shrink-0">Custom Grid (0 = blank)</span>
            <input
              type="text"
              aria-label="Sudoku grid input"
              value={gridText}
              onChange={(event) => setGridText(event.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1 font-mono text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
            />
          </label>

          <button
            type="submit"
            className="rounded-lg bg-teal-700 px-3 py-1 text-xs font-medium text-white hover:bg-teal-800 dark:bg-teal-700 dark:hover:bg-teal-800"
          >
            Load Grid
          </button>
        </form>

        {error && (
          <p role="alert" className="text-xs font-medium text-rose-700 dark:text-rose-400">
            {error}
          </p>
        )}
      </div>

      <SudokuView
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
            algorithmId="sudoku-solver"
            currentPayload={{ presetId, board }}
            onLoadPayload={handleLoadSaved}
            onOpenAuth={onOpenAuth}
          />
        </VisualizerPopup>
      )}
    </div>
  )
}

export default SudokuVisualizer
