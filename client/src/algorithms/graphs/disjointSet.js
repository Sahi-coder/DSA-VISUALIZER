export const MAX_DSU_SIZE = 10

const DSU_LINES = {
  findCompress: { cpp: 5, java: 5, python: 5 },
  findRet: { cpp: 6, java: 6, python: 6 },
  unionFind: { cpp: 9, java: 9, python: 8 },
  unionSame: { cpp: 10, java: 10, python: 9 },
  unionMerge: { cpp: 12, java: 12, python: [11, 12] },
  connected: { cpp: 15, java: 15, python: 14 },
}

export function createDsuState(size = 7) {
  const n = Math.max(2, Math.min(MAX_DSU_SIZE, Number(size) || 7))
  return {
    n,
    parent: Array.from({ length: n }, (_, i) => i),
    rank: new Array(n).fill(0),
  }
}

export function dsuGroups(parent) {
  const groups = new Map()
  for (let i = 0; i < parent.length; i += 1) {
    let r = i
    while (parent[r] !== r) r = parent[r]
    if (!groups.has(r)) groups.set(r, [])
    groups.get(r).push(i)
  }
  return Array.from(groups.entries()).map(([root, members]) => ({ root, members }))
}

function createDsuStep({
  state,
  activeNodes = [],
  highlightRole = 'neutral',
  output = null,
  codeLine = null,
  description = '',
}) {
  return {
    state: {
      n: state.n,
      parent: [...state.parent],
      rank: [...state.rank],
    },
    activeNodes: [...activeNodes],
    highlightRole,
    output,
    codeLine,
    description,
  }
}

/**
 * Generates step-by-step snapshots for Disjoint Set (Union-Find) with Path Compression & Union by Rank.
 */
export function disjointSetOperationSteps(initialState, operation) {
  const state = initialState
    ? {
        n: initialState.n,
        parent: [...initialState.parent],
        rank: [...initialState.rank],
      }
    : createDsuState(7)

  if (!operation) {
    return [
      createDsuStep({
        state,
        description: `Disjoint Set ready (${state.n} elements, ${dsuGroups(state.parent).length} disjoint set(s)).`,
      }),
    ]
  }

  const a = Number(operation.a)
  const b = operation.b !== undefined ? Number(operation.b) : 0
  if (!Number.isInteger(a) || a < 0 || a >= state.n) {
    return [
      createDsuStep({
        state,
        highlightRole: 'error',
        description: `Element must be an integer between 0 and ${state.n - 1}.`,
      }),
    ]
  }

  function findWithSteps(x, steps, compress = true) {
    const path = []
    let cur = x
    while (state.parent[cur] !== cur) {
      path.push(cur)
      cur = state.parent[cur]
    }
    const root = cur
    if (compress && path.some((node) => state.parent[node] !== root)) {
      for (const node of path) {
        state.parent[node] = root
      }
      steps.push(
        createDsuStep({
          state,
          activeNodes: [...path, root],
          highlightRole: 'peeking',
          codeLine: DSU_LINES.findCompress,
          description: `Path compression on find(${x}): pointed [${path.join(', ')}] directly to root ${root}.`,
        })
      )
    }
    return root
  }

  if (operation.type === 'find') {
    const steps = []
    const root = findWithSteps(a, steps, true)
    steps.push(
      createDsuStep({
        state,
        activeNodes: [a, root],
        highlightRole: 'entering',
        output: root,
        codeLine: DSU_LINES.findRet,
        description: `find(${a}) = ${root}.`,
      })
    )
    return steps
  }

  if (!Number.isInteger(b) || b < 0 || b >= state.n) {
    return [
      createDsuStep({
        state,
        highlightRole: 'error',
        description: `Second element must be an integer between 0 and ${state.n - 1}.`,
      }),
    ]
  }

  if (operation.type === 'connected') {
    const steps = []
    const ra = findWithSteps(a, steps, true)
    const rb = findWithSteps(b, steps, true)
    const same = ra === rb
    steps.push(
      createDsuStep({
        state,
        activeNodes: [a, b, ra, rb],
        highlightRole: same ? 'entering' : 'neutral',
        output: same ? 'Yes' : 'No',
        codeLine: DSU_LINES.connected,
        description: same
          ? `connected(${a}, ${b}) = true (both share root ${ra}).`
          : `connected(${a}, ${b}) = false (roots ${ra} vs ${rb}).`,
      })
    )
    return steps
  }

  if (operation.type === 'union') {
    const steps = []
    let ra = findWithSteps(a, steps, true)
    let rb = findWithSteps(b, steps, true)

    steps.push(
      createDsuStep({
        state,
        activeNodes: [a, b, ra, rb],
        highlightRole: 'peeking',
        codeLine: DSU_LINES.unionFind,
        description: `Found roots: find(${a}) = ${ra}, find(${b}) = ${rb}.`,
      })
    )

    if (ra === rb) {
      steps.push(
        createDsuStep({
          state,
          activeNodes: [a, b, ra],
          highlightRole: 'neutral',
          output: 'Already united',
          codeLine: DSU_LINES.unionSame,
          description: `${a} and ${b} are already in the same set (root ${ra}) — skipping union.`,
        })
      )
      return steps
    }

    if (state.rank[ra] < state.rank[rb]) {
      ;[ra, rb] = [rb, ra]
    }
    state.parent[rb] = ra
    if (state.rank[ra] === state.rank[rb]) {
      state.rank[ra] += 1
    }

    steps.push(
      createDsuStep({
        state,
        activeNodes: [ra, rb],
        highlightRole: 'entering',
        output: `root ${ra}`,
        codeLine: DSU_LINES.unionMerge,
        description: `Union by rank: attached root ${rb} under root ${ra} (rank[${ra}] = ${state.rank[ra]}).`,
      })
    )
    return steps
  }

  return [createDsuStep({ state, description: 'Unknown DSU operation.' })]
}
