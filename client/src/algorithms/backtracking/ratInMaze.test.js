import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import { MAZE_PRESETS, ratInMazeSteps } from './ratInMaze.js'

describe('ratInMazeSteps', () => {
  it('finds valid contiguous paths with backtracking on classic4 and detour5 mazes', () => {
    for (const preset of [MAZE_PRESETS.classic4, MAZE_PRESETS.detour5]) {
      const steps = ratInMazeSteps(preset.grid)
      const last = steps[steps.length - 1]
      assert.equal(last.solved, true)
      assert.equal(last.done, true)
      assert.deepEqual(last.path[0], [0, 0])
      assert.deepEqual(last.path.at(-1), [preset.grid.length - 1, preset.grid.length - 1])
      assert.ok(last.backtracks >= 1)

      for (const [r, c] of last.path) {
        assert.equal(preset.grid[r][c], 1)
      }
    }
  })

  it('reports unsolvable and blocked-start mazes cleanly', () => {
    const blocked = ratInMazeSteps(MAZE_PRESETS.blocked4.grid).at(-1)
    assert.equal(blocked.solved, false)
    assert.equal(blocked.done, true)

    const wallStart = ratInMazeSteps([
      [0, 1],
      [1, 1],
    ])[0]
    assert.equal(wallStart.highlightRole, 'error')
  })
})
