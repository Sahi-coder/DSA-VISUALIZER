export const TOMBSTONE = 'DEL'

const HASH_LINES = {
  chainHash: { cpp: 7, java: 9, python: 7 },
  chainWalk: { cpp: 8, java: 10, python: 8 },
  chainInsert: { cpp: 9, java: 10, python: 8 },
  chainFound: { cpp: 13, java: 14, python: 11 },
  chainDelete: { cpp: 20, java: 18, python: 14 },
  chainMissing: { cpp: 14, java: 14, python: 11 },
  probeStart: { cpp: 30, java: 26, python: 20 },
  probeStep: { cpp: 32, java: 28, python: 22 },
  probeInsert: { cpp: 37, java: 33, python: 27 },
  probeFull: { cpp: 41, java: 37, python: 29 },
  probeSearchStep: { cpp: 46, java: 42, python: 33 },
  probeFound: { cpp: 48, java: 44, python: 35 },
  probeMissing: { cpp: 47, java: 43, python: 35 - 1 },
  probeDelete: { cpp: 57, java: 53, python: 43 },
}

export function hashKey(key, size) {
  return ((key % size) + size) % size
}

export function createHashTableState(size = 7, strategy = 'chaining', initialKeys = []) {
  const tableSize = Math.max(3, Math.min(13, Number(size) || 7))
  const mode = strategy === 'probing' ? 'probing' : 'chaining'
  const buckets = Array.from({ length: tableSize }, () => [])
  const slots = Array(tableSize).fill(null)

  let state = {
    size: tableSize,
    strategy: mode,
    buckets,
    slots,
  }

  for (const key of initialKeys) {
    const steps = hashTableOperationSteps(state, { type: 'insert', key })
    state = steps.at(-1).state
  }
  return state
}

function cloneState(state) {
  return {
    size: state.size,
    strategy: state.strategy,
    buckets: state.buckets.map((b) => [...b]),
    slots: [...state.slots],
  }
}

function createHashStep({
  state,
  hashIndex = null,
  activeSlot = null,
  activeChainPos = null,
  highlightRole = 'neutral',
  output = null,
  codeLine = null,
  description = '',
}) {
  return {
    state: cloneState(state),
    hashIndex,
    activeSlot,
    activeChainPos,
    highlightRole,
    output,
    codeLine,
    description,
  }
}

/**
 * Generates step-by-step snapshots for Hash Table operations (insert, search, delete)
 * supporting Separate Chaining and Linear Probing (with TOMBSTONE markers).
 */
export function hashTableOperationSteps(initialState, operation) {
  const state = cloneState(initialState ?? createHashTableState(7, 'chaining'))
  const { size, strategy } = state

  if (!operation) {
    return [
      createHashStep({
        state,
        description: `Hash Table ready (${
          strategy === 'chaining' ? 'Separate Chaining' : 'Linear Probing'
        }, mod ${size}).`,
      }),
    ]
  }

  const key = operation.key
  const idx = hashKey(key, size)

  if (strategy === 'chaining') {
    if (operation.type === 'insert') {
      const bucket = state.buckets[idx]
      const steps = [
        createHashStep({
          state,
          hashIndex: idx,
          activeSlot: idx,
          highlightRole: 'peeking',
          codeLine: HASH_LINES.chainHash,
          description: `Computed hash(${key}) = ${idx} (mod ${size}). Checking bucket [${idx}].`,
        }),
      ]

      for (let pos = 0; pos < bucket.length; pos++) {
        steps.push(
          createHashStep({
            state,
            hashIndex: idx,
            activeSlot: idx,
            activeChainPos: pos,
            highlightRole: 'peeking',
            codeLine: HASH_LINES.chainWalk,
            description: `Scanning bucket [${idx}] node ${pos}: key ${bucket[pos]}.`,
          })
        )
        if (bucket[pos] === key) {
          steps.push(
            createHashStep({
              state,
              hashIndex: idx,
              activeSlot: idx,
              activeChainPos: pos,
              highlightRole: 'error',
              codeLine: HASH_LINES.chainWalk,
              description: `Key ${key} already exists in bucket [${idx}] — skipped duplicate.`,
            })
          )
          return steps
        }
      }

      const nextState = cloneState(state)
      nextState.buckets[idx].push(key)
      const chainPos = nextState.buckets[idx].length - 1
      steps.push(
        createHashStep({
          state: nextState,
          hashIndex: idx,
          activeSlot: idx,
          activeChainPos: chainPos,
          highlightRole: 'entering',
          codeLine: HASH_LINES.chainInsert,
          description: `Inserted ${key} into bucket [${idx}]${
            chainPos > 0 ? ` (collision chained at position ${chainPos})` : ''
          }.`,
        })
      )
      return steps
    }

    if (operation.type === 'search') {
      const bucket = state.buckets[idx]
      const steps = [
        createHashStep({
          state,
          hashIndex: idx,
          activeSlot: idx,
          highlightRole: 'peeking',
          codeLine: HASH_LINES.chainHash,
          description: `Computed hash(${key}) = ${idx}. Inspecting bucket [${idx}].`,
        }),
      ]

      for (let pos = 0; pos < bucket.length; pos++) {
        steps.push(
          createHashStep({
            state,
            hashIndex: idx,
            activeSlot: idx,
            activeChainPos: pos,
            highlightRole: 'peeking',
            codeLine: HASH_LINES.chainWalk,
            description: `Checking bucket [${idx}] node ${pos} (${bucket[pos]} == ${key}?).`,
          })
        )
        if (bucket[pos] === key) {
          steps.push(
            createHashStep({
              state,
              hashIndex: idx,
              activeSlot: idx,
              activeChainPos: pos,
              highlightRole: 'entering',
              output: `Found at [${idx}]`,
              codeLine: HASH_LINES.chainFound,
              description: `Found ${key} in bucket [${idx}]!`,
            })
          )
          return steps
        }
      }

      steps.push(
        createHashStep({
          state,
          hashIndex: idx,
          activeSlot: idx,
          highlightRole: 'error',
          output: 'Not found',
          codeLine: HASH_LINES.chainMissing,
          description: `Key ${key} was not found in bucket [${idx}].`,
        })
      )
      return steps
    }

    if (operation.type === 'delete') {
      const bucket = state.buckets[idx]
      const steps = [
        createHashStep({
          state,
          hashIndex: idx,
          activeSlot: idx,
          highlightRole: 'peeking',
          codeLine: HASH_LINES.chainHash,
          description: `Computed hash(${key}) = ${idx}. Searching bucket [${idx}] to delete ${key}.`,
        }),
      ]

      for (let pos = 0; pos < bucket.length; pos++) {
        if (bucket[pos] === key) {
          steps.push(
            createHashStep({
              state,
              hashIndex: idx,
              activeSlot: idx,
              activeChainPos: pos,
              highlightRole: 'leaving',
              codeLine: HASH_LINES.chainDelete,
              description: `Matched ${key} in bucket [${idx}] — unlinking node.`,
            })
          )
          const nextState = cloneState(state)
          nextState.buckets[idx].splice(pos, 1)
          steps.push(
            createHashStep({
              state: nextState,
              hashIndex: idx,
              activeSlot: idx,
              highlightRole: 'neutral',
              output: key,
              codeLine: HASH_LINES.chainDelete,
              description: `Deleted ${key} from bucket [${idx}].`,
            })
          )
          return steps
        }
      }

      steps.push(
        createHashStep({
          state,
          hashIndex: idx,
          activeSlot: idx,
          highlightRole: 'error',
          codeLine: HASH_LINES.chainMissing,
          description: `Key ${key} not found in bucket [${idx}] — nothing deleted.`,
        })
      )
      return steps
    }
  }

  // Linear Probing strategy
  if (operation.type === 'insert') {
    const steps = [
      createHashStep({
        state,
        hashIndex: idx,
        activeSlot: idx,
        highlightRole: 'peeking',
        codeLine: HASH_LINES.probeStart,
        description: `Computed hash(${key}) = ${idx}. Probing linearly from slot [${idx}].`,
      }),
    ]

    let firstTomb = -1
    let emptyTarget = -1
    for (let step = 0; step < size; step++) {
      const p = (idx + step) % size
      const cell = state.slots[p]

      if (cell === key) {
        steps.push(
          createHashStep({
            state,
            hashIndex: idx,
            activeSlot: p,
            highlightRole: 'error',
            codeLine: HASH_LINES.probeStep,
            description: `Key ${key} already exists at slot [${p}] — skipped duplicate.`,
          })
        )
        return steps
      }

      if (cell === TOMBSTONE) {
        if (firstTomb === -1) firstTomb = p
        steps.push(
          createHashStep({
            state,
            hashIndex: idx,
            activeSlot: p,
            highlightRole: 'peeking',
            codeLine: HASH_LINES.probeStep,
            description: `Slot [${p}] has DEL tombstone — continuing probe to verify uniqueness.`,
          })
        )
        continue
      }

      if (cell === null) {
        emptyTarget = firstTomb !== -1 ? firstTomb : p
        break
      }

      steps.push(
        createHashStep({
          state,
          hashIndex: idx,
          activeSlot: p,
          highlightRole: 'peeking',
          codeLine: HASH_LINES.probeStep,
          description: `Collision at slot [${p}] (holds ${cell}) -> probing (${idx} + ${step + 1}) % ${size}.`,
        })
      )
    }

    const targetSlot = emptyTarget !== -1 ? emptyTarget : firstTomb
    if (targetSlot === -1) {
      steps.push(
        createHashStep({
          state,
          hashIndex: idx,
          highlightRole: 'error',
          codeLine: HASH_LINES.probeFull,
          description: `Hash table is full (${size}/${size}) — cannot insert ${key}.`,
        })
      )
      return steps
    }

    const nextState = cloneState(state)
    nextState.slots[targetSlot] = key
    steps.push(
      createHashStep({
        state: nextState,
        hashIndex: idx,
        activeSlot: targetSlot,
        highlightRole: 'entering',
        codeLine: HASH_LINES.probeInsert,
        description: `Placed ${key} at slot [${targetSlot}]${
          targetSlot !== idx ? ` (shifted from [${idx}])` : ''
        }.`,
      })
    )
    return steps
  }

  if (operation.type === 'search') {
    const steps = [
      createHashStep({
        state,
        hashIndex: idx,
        activeSlot: idx,
        highlightRole: 'peeking',
        codeLine: HASH_LINES.probeStart,
        description: `Computed hash(${key}) = ${idx}. Probing from slot [${idx}].`,
      }),
    ]

    for (let step = 0; step < size; step++) {
      const p = (idx + step) % size
      const cell = state.slots[p]

      if (cell === null) {
        steps.push(
          createHashStep({
            state,
            hashIndex: idx,
            activeSlot: p,
            highlightRole: 'error',
            output: 'Not found',
            codeLine: HASH_LINES.probeMissing,
            description: `Hit empty slot [${p}] — key ${key} is not in the table.`,
          })
        )
        return steps
      }

      steps.push(
        createHashStep({
          state,
          hashIndex: idx,
          activeSlot: p,
          highlightRole: 'peeking',
          codeLine: HASH_LINES.probeSearchStep,
          description:
            cell === TOMBSTONE
              ? `Slot [${p}] is DEL tombstone — continuing probe.`
              : `Checking slot [${p}] (${cell} == ${key}?).`,
        })
      )

      if (cell === key) {
        steps.push(
          createHashStep({
            state,
            hashIndex: idx,
            activeSlot: p,
            highlightRole: 'entering',
            output: `Found at [${p}]`,
            codeLine: HASH_LINES.probeFound,
            description: `Found ${key} at slot [${p}] after ${step + 1} probe${step === 0 ? '' : 's'}!`,
          })
        )
        return steps
      }
    }

    steps.push(
      createHashStep({
        state,
        hashIndex: idx,
        highlightRole: 'error',
        output: 'Not found',
        codeLine: HASH_LINES.probeMissing,
        description: `Scanned all ${size} slots — key ${key} not found.`,
      })
    )
    return steps
  }

  if (operation.type === 'delete') {
    const steps = [
      createHashStep({
        state,
        hashIndex: idx,
        activeSlot: idx,
        highlightRole: 'peeking',
        codeLine: HASH_LINES.probeStart,
        description: `Computed hash(${key}) = ${idx}. Probing to delete ${key}.`,
      }),
    ]

    for (let step = 0; step < size; step++) {
      const p = (idx + step) % size
      const cell = state.slots[p]

      if (cell === null) {
        steps.push(
          createHashStep({
            state,
            hashIndex: idx,
            activeSlot: p,
            highlightRole: 'error',
            codeLine: HASH_LINES.probeMissing,
            description: `Hit empty slot [${p}] — key ${key} not found to delete.`,
          })
        )
        return steps
      }

      if (cell === key) {
        steps.push(
          createHashStep({
            state,
            hashIndex: idx,
            activeSlot: p,
            highlightRole: 'leaving',
            codeLine: HASH_LINES.probeDelete,
            description: `Found ${key} at slot [${p}] — marking DEL tombstone so probe chains stay intact.`,
          })
        )
        const nextState = cloneState(state)
        nextState.slots[p] = TOMBSTONE
        steps.push(
          createHashStep({
            state: nextState,
            hashIndex: idx,
            activeSlot: p,
            highlightRole: 'neutral',
            output: key,
            codeLine: HASH_LINES.probeDelete,
            description: `Deleted ${key} (slot [${p}] now DEL tombstone).`,
          })
        )
        return steps
      }
    }

    steps.push(
      createHashStep({
        state,
        hashIndex: idx,
        highlightRole: 'error',
        codeLine: HASH_LINES.probeMissing,
        description: `Key ${key} not found in table.`,
      })
    )
    return steps
  }

  return [
    createHashStep({
      state,
      description: 'Unknown hash table operation.',
    }),
  ]
}

export function hashTableSequenceSteps(initialState, operations = []) {
  let current = cloneState(initialState ?? createHashTableState(7, 'chaining'))
  const steps = [
    createHashStep({
      state: current,
      description: `Starting Hash Table sequence (${
        current.strategy === 'chaining' ? 'Separate Chaining' : 'Linear Probing'
      }, mod ${current.size}).`,
    }),
  ]

  for (const op of operations) {
    const opSteps = hashTableOperationSteps(current, op)
    steps.push(...opSteps)
    current = opSteps[opSteps.length - 1].state
  }

  return steps
}
