const CQ_LINES = {
  enqueueFull: { cpp: 7, java: 9, python: 10 },
  enqueueMove: { cpp: 8, java: 10, python: 11 },
  enqueuePlace: { cpp: 9, java: 11, python: 12 },
  dequeueEmpty: { cpp: 14, java: 16, python: 17 },
  dequeueSelect: { cpp: 15, java: 17, python: 18 },
  dequeueDone: { cpp: 16, java: 18, python: 20 },
  frontEmpty: { cpp: 21, java: 23, python: 25 },
  frontPeek: { cpp: 22, java: 24, python: 26 },
}

export function createCircularQueueState(capacity = 6, initialValues = []) {
  const cap = Math.max(2, Math.min(10, Number(capacity) || 6))
  const slots = Array(cap).fill(null)
  const items = initialValues.slice(0, cap)
  for (let i = 0; i < items.length; i++) {
    slots[i] = items[i]
  }
  return {
    slots,
    front: 0,
    rear: items.length > 0 ? items.length - 1 : -1,
    count: items.length,
    capacity: cap,
  }
}

function createCqStep({
  state,
  activeIndex = null,
  highlightRole = 'neutral',
  output = null,
  codeLine = null,
  description = '',
}) {
  return {
    state: {
      slots: [...state.slots],
      front: state.front,
      rear: state.rear,
      count: state.count,
      capacity: state.capacity,
    },
    activeIndex,
    highlightRole,
    output,
    codeLine,
    description,
  }
}

/**
 * Generates step-by-step snapshots for one Circular Queue operation (O(1) enqueue, dequeue, or front).
 */
export function circularQueueOperationSteps(initialState, operation) {
  const state = initialState ?? createCircularQueueState(6)
  const cap = state.capacity

  if (!operation) {
    return [
      createCqStep({
        state,
        activeIndex: state.count > 0 ? state.front : null,
        description: `Circular Queue ready (size ${state.count}/${cap}).`,
      }),
    ]
  }

  if (operation.type === 'enqueue') {
    if (state.count >= cap) {
      return [
        createCqStep({
          state,
          highlightRole: 'error',
          codeLine: CQ_LINES.enqueueFull,
          description: `Queue overflow: ring buffer is full (${cap}/${cap} slots occupied).`,
        }),
      ]
    }

    const nextRear = (state.rear + 1) % cap
    const wrapped = state.rear === cap - 1
    const nextSlots = [...state.slots]
    nextSlots[nextRear] = operation.value
    const nextState = {
      slots: nextSlots,
      front: state.front,
      rear: nextRear,
      count: state.count + 1,
      capacity: cap,
    }

    return [
      createCqStep({
        state,
        activeIndex: nextRear,
        highlightRole: 'peeking',
        codeLine: CQ_LINES.enqueueMove,
        description: wrapped
          ? `Wrapping rear pointer around: (${state.rear} + 1) % ${cap} = 0.`
          : `Advancing rear pointer: (${state.rear} + 1) % ${cap} = ${nextRear}.`,
      }),
      createCqStep({
        state: nextState,
        activeIndex: nextRear,
        highlightRole: 'entering',
        codeLine: CQ_LINES.enqueuePlace,
        description: `Enqueued ${operation.value} at slot [${nextRear}] in O(1) (size ${nextState.count}/${cap}).`,
      }),
    ]
  }

  if (operation.type === 'dequeue') {
    if (state.count === 0) {
      return [
        createCqStep({
          state,
          highlightRole: 'error',
          codeLine: CQ_LINES.dequeueEmpty,
          description: 'Queue underflow: circular queue is empty.',
        }),
      ]
    }

    const removed = state.slots[state.front]
    const nextSlots = [...state.slots]
    nextSlots[state.front] = null
    const nextCount = state.count - 1
    const rawNextFront = (state.front + 1) % cap
    const wrapped = state.front === cap - 1
    const nextState = {
      slots: nextSlots,
      front: nextCount === 0 ? 0 : rawNextFront,
      rear: nextCount === 0 ? -1 : state.rear,
      count: nextCount,
      capacity: cap,
    }

    return [
      createCqStep({
        state,
        activeIndex: state.front,
        highlightRole: 'leaving',
        codeLine: CQ_LINES.dequeueSelect,
        description: `Selecting front element ${removed} at slot [${state.front}] to dequeue.`,
      }),
      createCqStep({
        state: nextState,
        activeIndex: nextCount > 0 ? nextState.front : null,
        highlightRole: 'neutral',
        output: removed,
        codeLine: CQ_LINES.dequeueDone,
        description: `Dequeued ${removed} in O(1)${
          nextCount > 0 && wrapped ? ` — front wrapped around to slot [0]` : ''
        } (size ${nextCount}/${cap}).`,
      }),
    ]
  }

  if (operation.type === 'front') {
    if (state.count === 0) {
      return [
        createCqStep({
          state,
          highlightRole: 'error',
          codeLine: CQ_LINES.frontEmpty,
          description: 'Circular Queue is empty — no front element.',
        }),
      ]
    }

    const frontVal = state.slots[state.front]
    return [
      createCqStep({
        state,
        activeIndex: state.front,
        highlightRole: 'peeking',
        output: frontVal,
        codeLine: CQ_LINES.frontPeek,
        description: `Front element at slot [${state.front}] is ${frontVal}.`,
      }),
    ]
  }

  return [
    createCqStep({
      state,
      description: 'Unknown circular queue operation.',
    }),
  ]
}

/**
 * Chains multiple Circular Queue operations into a single playback sequence.
 */
export function circularQueueSequenceSteps(initialState, operations = []) {
  let current = initialState ?? createCircularQueueState(6)
  const steps = [
    createCqStep({
      state: current,
      activeIndex: current.count > 0 ? current.front : null,
      description: `Starting Circular Queue sequence (capacity ${current.capacity}, size ${current.count}).`,
    }),
  ]

  for (const op of operations) {
    const opSteps = circularQueueOperationSteps(current, op)
    steps.push(...opSteps)
    current = opSteps[opSteps.length - 1].state
  }

  return steps
}
