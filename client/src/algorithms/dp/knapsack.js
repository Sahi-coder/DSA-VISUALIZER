export const MAX_KNAPSACK_ITEMS = 6
export const MAX_KNAPSACK_CAPACITY = 12

export const KNAPSACK_PRESETS = {
  classic: {
    id: 'classic',
    label: 'Classic 4 Items (W = 7)',
    capacity: 7,
    items: [
      { name: 'A', weight: 1, value: 1 },
      { name: 'B', weight: 3, value: 4 },
      { name: 'C', weight: 4, value: 5 },
      { name: 'D', weight: 5, value: 7 },
    ],
  },
  gems: {
    id: 'gems',
    label: 'Treasure Bag (W = 6)',
    capacity: 6,
    items: [
      { name: 'Ruby', weight: 2, value: 6 },
      { name: 'Coin', weight: 3, value: 10 },
      { name: 'Crown', weight: 4, value: 12 },
    ],
  },
}

const KNAPSACK_LINES = {
  init: { cpp: 3, java: 3, python: 3 },
  skip: { cpp: 6, java: 6, python: 6 },
  choose: { cpp: [6, 8], java: [6, 8], python: [6, 8] },
  done: { cpp: 12, java: 12, python: 9 },
}

function createKnapsackStep({
  items = [],
  capacity = 0,
  dp = [],
  currentCell = null,
  dependencyCells = [],
  decision = 'init',
  selectedIndices = [],
  maxValue = null,
  highlightRole = 'neutral',
  done = false,
  codeLine = null,
  description = '',
}) {
  return {
    items: items.map((item) => ({ ...item })),
    capacity,
    dp: dp.map((row) => [...row]),
    currentCell: currentCell ? [...currentCell] : null,
    dependencyCells: dependencyCells.map((cell) => [...cell]),
    decision,
    selectedIndices: [...selectedIndices],
    maxValue,
    highlightRole,
    done,
    codeLine,
    description,
  }
}

/**
 * Generates step-by-step 2D DP snapshots and item selection traceback for 0/1 Knapsack.
 */
export function knapsackSteps(rawItems = [], rawCapacity = 7) {
  const capacity = Number(rawCapacity)
  if (!Number.isInteger(capacity) || capacity < 0 || capacity > MAX_KNAPSACK_CAPACITY) {
    return [
      createKnapsackStep({
        decision: 'error',
        highlightRole: 'error',
        done: true,
        description: `Capacity W must be an integer between 0 and ${MAX_KNAPSACK_CAPACITY}.`,
      }),
    ]
  }

  if (!Array.isArray(rawItems) || rawItems.length === 0 || rawItems.length > MAX_KNAPSACK_ITEMS) {
    return [
      createKnapsackStep({
        capacity,
        decision: 'error',
        highlightRole: 'error',
        done: true,
        description: `Provide between 1 and ${MAX_KNAPSACK_ITEMS} items for 0/1 Knapsack.`,
      }),
    ]
  }

  const items = rawItems.map((item, idx) => ({
    name: String(item?.name ?? `Item ${idx + 1}`).trim() || `Item ${idx + 1}`,
    weight: Number(item?.weight),
    value: Number(item?.value),
  }))

  const hasInvalidItem = items.some(
    (item) =>
      !Number.isInteger(item.weight) ||
      item.weight < 1 ||
      !Number.isInteger(item.value) ||
      item.value < 0
  )
  if (hasInvalidItem) {
    return [
      createKnapsackStep({
        items,
        capacity,
        decision: 'error',
        highlightRole: 'error',
        done: true,
        description: 'Each item requires an integer weight >= 1 and integer value >= 0.',
      }),
    ]
  }

  const n = items.length
  const dp = Array.from({ length: n + 1 }, (_, rowIdx) =>
    new Array(capacity + 1).fill(rowIdx === 0 ? 0 : null)
  )

  const steps = [
    createKnapsackStep({
      items,
      capacity,
      dp,
      decision: 'init',
      codeLine: KNAPSACK_LINES.init,
      description: `Initialized (${n + 1} x ${capacity + 1}) DP table; row 0 (0 items) is all 0.`,
    }),
  ]

  for (let i = 1; i <= n; i += 1) {
    const item = items[i - 1]
    for (let w = 0; w <= capacity; w += 1) {
      const skipVal = dp[i - 1][w]
      if (item.weight > w) {
        dp[i][w] = skipVal
        steps.push(
          createKnapsackStep({
            items,
            capacity,
            dp,
            currentCell: [i, w],
            dependencyCells: [[i - 1, w]],
            decision: 'skip',
            highlightRole: 'neutral',
            codeLine: KNAPSACK_LINES.skip,
            description:
              w === 0
                ? `Capacity 0 cannot hold ${item.name} (wt=${item.weight}): dp[${i}][0] = 0.`
                : `Item ${item.name} (wt=${item.weight}) exceeds capacity ${w}: skip and copy dp[${i - 1}][${w}] = ${skipVal}.`,
          })
        )
      } else {
        const remainderVal = dp[i - 1][w - item.weight]
        const takeVal = item.value + remainderVal
        const take = takeVal > skipVal
        dp[i][w] = take ? takeVal : skipVal
        steps.push(
          createKnapsackStep({
            items,
            capacity,
            dp,
            currentCell: [i, w],
            dependencyCells: [
              [i - 1, w],
              [i - 1, w - item.weight],
            ],
            decision: take ? 'take' : 'skip',
            highlightRole: take ? 'entering' : 'neutral',
            codeLine: KNAPSACK_LINES.choose,
            description: `At dp[${i}][${w}] for ${item.name} (wt=${item.weight}, val=${item.value}): max(skip=${skipVal}, take=${item.value}+${remainderVal}=${takeVal}) = ${dp[i][w]} (${take ? 'Take' : 'Skip'}).`,
          })
        )
      }
    }
  }

  let rem = capacity
  const selectedIndices = []
  for (let i = n; i >= 1; i -= 1) {
    if (dp[i][rem] !== dp[i - 1][rem]) {
      selectedIndices.push(i - 1)
      rem -= items[i - 1].weight
    }
  }
  selectedIndices.reverse()

  const chosenNames = selectedIndices.map((idx) => items[idx].name)
  steps.push(
    createKnapsackStep({
      items,
      capacity,
      dp,
      currentCell: [n, capacity],
      decision: 'done',
      selectedIndices,
      maxValue: dp[n][capacity],
      highlightRole: 'entering',
      done: true,
      codeLine: KNAPSACK_LINES.done,
      description: `0/1 Knapsack complete! Max value = ${dp[n][capacity]} using items: ${chosenNames.join(', ') || 'none'}.`,
    })
  )

  return steps
}
