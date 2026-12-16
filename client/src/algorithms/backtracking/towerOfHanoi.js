export const MAX_HANOI_DISKS = 6

const HANOI_LINES = {
  baseMove: { cpp: 4, java: 4, python: 4 },
  recurseFirst: { cpp: 7, java: 7, python: 6 },
  moveDisk: { cpp: 8, java: 8, python: 7 },
  recurseSecond: { cpp: 9, java: 9, python: 8 },
  done: { cpp: 10, java: 10, python: 8 },
}

function clonePegs(pegs) {
  return {
    A: [...pegs.A],
    B: [...pegs.B],
    C: [...pegs.C],
  }
}

function createHanoiStep({
  n = 3,
  pegs,
  movingDisk = null,
  fromPeg = null,
  toPeg = null,
  moveCount = 0,
  callStack = [],
  done = false,
  highlightRole = 'neutral',
  codeLine = null,
  description = '',
}) {
  return {
    n,
    pegs: clonePegs(pegs),
    movingDisk,
    fromPeg,
    toPeg,
    moveCount,
    callStack: [...callStack],
    done,
    highlightRole,
    codeLine,
    description,
  }
}

/**
 * Generates recursive Tower of Hanoi step snapshots (2^n - 1 moves) for 1..6 disks.
 */
export function towerOfHanoiSteps(rawDisks = 3) {
  const n = Number(rawDisks)
  if (!Number.isInteger(n) || n < 1 || n > MAX_HANOI_DISKS) {
    return [
      createHanoiStep({
        n: 0,
        pegs: { A: [], B: [], C: [] },
        done: true,
        highlightRole: 'error',
        description: `Enter an integer disk count between 1 and ${MAX_HANOI_DISKS}.`,
      }),
    ]
  }

  const pegs = {
    A: Array.from({ length: n }, (_, idx) => n - idx),
    B: [],
    C: [],
  }
  const callStack = []
  let moveCount = 0

  const steps = [
    createHanoiStep({
      n,
      pegs,
      moveCount,
      description: `Initialized ${n} disk${n === 1 ? '' : 's'} on peg A; goal is to transfer all disks to peg C in ${2 ** n - 1} moves.`,
    }),
  ]

  function solve(k, from, aux, to) {
    callStack.push(`hanoi(${k}, ${from}->${to})`)
    if (k === 1) {
      const disk = pegs[from].pop()
      pegs[to].push(disk)
      moveCount += 1
      steps.push(
        createHanoiStep({
          n,
          pegs,
          movingDisk: disk,
          fromPeg: from,
          toPeg: to,
          moveCount,
          callStack,
          highlightRole: 'entering',
          codeLine: HANOI_LINES.baseMove,
          description: `Move #${moveCount}: moved disk ${disk} from peg ${from} to peg ${to} (base case).`,
        })
      )
      callStack.pop()
      return
    }

    steps.push(
      createHanoiStep({
        n,
        pegs,
        moveCount,
        callStack,
        highlightRole: 'peeking',
        codeLine: HANOI_LINES.recurseFirst,
        description: `Recursively moving top ${k - 1} disks from ${from} to ${aux} using ${to}.`,
      })
    )
    solve(k - 1, from, to, aux)

    const disk = pegs[from].pop()
    pegs[to].push(disk)
    moveCount += 1
    steps.push(
      createHanoiStep({
        n,
        pegs,
        movingDisk: disk,
        fromPeg: from,
        toPeg: to,
        moveCount,
        callStack,
        highlightRole: 'entering',
        codeLine: HANOI_LINES.moveDisk,
        description: `Move #${moveCount}: moved disk ${disk} from peg ${from} to peg ${to}.`,
      })
    )

    steps.push(
      createHanoiStep({
        n,
        pegs,
        moveCount,
        callStack,
        highlightRole: 'peeking',
        codeLine: HANOI_LINES.recurseSecond,
        description: `Recursively moving ${k - 1} disks from ${aux} to ${to} using ${from}.`,
      })
    )
    solve(k - 1, aux, from, to)
    callStack.pop()
  }

  solve(n, 'A', 'B', 'C')

  steps.push(
    createHanoiStep({
      n,
      pegs,
      moveCount,
      done: true,
      highlightRole: 'entering',
      codeLine: HANOI_LINES.done,
      description: `Tower of Hanoi complete! Moved ${n} disk${n === 1 ? '' : 's'} to peg C in ${moveCount} moves.`,
    })
  )

  return steps
}
