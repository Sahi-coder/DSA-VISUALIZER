export const MAX_FIB_N = 15

const FIB_LINES = {
  init: { cpp: 3, java: 3, python: 3 },
  base0: { cpp: 4, java: 4, python: 4 },
  base1: { cpp: 5, java: 5, python: 5 },
  transition: { cpp: 7, java: 7, python: 7 },
  done: { cpp: 9, java: 9, python: 9 },
}

function createFibStep({
  n = 0,
  dp = [],
  currentIndex = null,
  dependencyIndices = [],
  highlightRole = 'neutral',
  result = null,
  done = false,
  codeLine = null,
  description = '',
}) {
  return {
    n,
    dp: [...dp],
    currentIndex,
    dependencyIndices: [...dependencyIndices],
    highlightRole,
    result,
    done,
    codeLine,
    description,
  }
}

/**
 * Generates bottom-up dynamic programming snapshots for Fibonacci F(n).
 */
export function fibonacciSteps(rawN = 7) {
  const n = Number(rawN)
  if (!Number.isInteger(n) || n < 0 || n > MAX_FIB_N) {
    return [
      createFibStep({
        n: 0,
        dp: [],
        highlightRole: 'error',
        done: true,
        description: `Enter an integer n between 0 and ${MAX_FIB_N}.`,
      }),
    ]
  }

  const dp = new Array(n + 1).fill(null)
  const steps = [
    createFibStep({
      n,
      dp,
      codeLine: FIB_LINES.init,
      description: `Allocated 1D DP table dp[0..${n}] for F(${n}).`,
    }),
  ]

  dp[0] = 0
  steps.push(
    createFibStep({
      n,
      dp,
      currentIndex: 0,
      highlightRole: 'entering',
      codeLine: FIB_LINES.base0,
      description: 'Base case: set dp[0] = 0.',
    })
  )

  if (n >= 1) {
    dp[1] = 1
    steps.push(
      createFibStep({
        n,
        dp,
        currentIndex: 1,
        highlightRole: 'entering',
        codeLine: FIB_LINES.base1,
        description: 'Base case: set dp[1] = 1.',
      })
    )
  }

  for (let i = 2; i <= n; i += 1) {
    dp[i] = dp[i - 1] + dp[i - 2]
    steps.push(
      createFibStep({
        n,
        dp,
        currentIndex: i,
        dependencyIndices: [i - 1, i - 2],
        highlightRole: 'entering',
        codeLine: FIB_LINES.transition,
        description: `Computed dp[${i}] = dp[${i - 1}] (${dp[i - 1]}) + dp[${i - 2}] (${dp[i - 2]}) = ${dp[i]}.`,
      })
    )
  }

  steps.push(
    createFibStep({
      n,
      dp,
      currentIndex: n,
      result: dp[n],
      highlightRole: 'entering',
      done: true,
      codeLine: FIB_LINES.done,
      description: `Fibonacci complete! F(${n}) = ${dp[n]}.`,
    })
  )

  return steps
}
