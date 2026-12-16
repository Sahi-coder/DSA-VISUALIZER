const DEQUE_LINES = {
  pushFrontCheck: { cpp: [7, 8], java: [6, 7], python: [6, 7] },
  pushFrontDone: { cpp: 9, java: 8, python: 8 },
  pushBackCheck: { cpp: [13, 14], java: [11, 12], python: [10, 11] },
  pushBackDone: { cpp: 15, java: 13, python: 12 },
  popFrontCheck: { cpp: [19, 20], java: [16, 17], python: [14, 15] },
  popFrontDone: { cpp: [21, 22], java: [18, 19], python: [16, 17] },
  popBackCheck: { cpp: [25, 26], java: [22, 23], python: [19, 20] },
  popBackDone: { cpp: [27, 28], java: [24, 25], python: [21, 22] },
  peekFront: { cpp: 30, java: 27, python: 23 },
  peekBack: { cpp: 31, java: 28, python: 24 },
}

export function createDequeState(capacity = 6, initialValues = []) {
  const cap = Math.max(2, Math.min(10, Number(capacity) || 6))
  const slots = Array(cap).fill(null)
  const items = initialValues.slice(0, cap)
  for (let i = 0; i < items.length; i += 1) {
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

export function dequeLogicalOrder(state) {
  if (!state || state.count === 0) return []
  const result = []
  for (let i = 0; i < state.count; i += 1) {
    result.push(state.slots[(state.front + i) % state.capacity])
  }
  return result
}

function createDequeStep({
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
 * Generates step-by-step snapshots for one O(1) circular-buffer Deque operation.
 */
export function dequeOperationSteps(initialState, operation) {
  const state = initialState ?? createDequeState(6)
  const cap = state.capacity

  if (!operation) {
    return [
      createDequeStep({
        state,
        activeIndex: state.count > 0 ? state.front : null,
        description: `Deque ready (${state.count}/${cap} slots occupied).`,
      }),
    ]
  }

  if (operation.type === 'pushFront') {
    if (state.count >= cap) {
      return [
        createDequeStep({
          state,
          highlightRole: 'error',
          codeLine: DEQUE_LINES.pushFrontCheck,
          description: `Deque overflow: buffer is full (${cap}/${cap} slots occupied).`,
        }),
      ]
    }

    const nextFront = state.count === 0 ? 0 : (state.front - 1 + cap) % cap
    const nextRear = state.count === 0 ? 0 : state.rear
    const wrapped = state.count > 0 && state.front === 0
    const nextSlots = [...state.slots]
    nextSlots[nextFront] = operation.value
    const nextState = {
      slots: nextSlots,
      front: nextFront,
      rear: nextRear,
      count: state.count + 1,
      capacity: cap,
    }

    return [
      createDequeStep({
        state,
        activeIndex: nextFront,
        highlightRole: 'peeking',
        codeLine: DEQUE_LINES.pushFrontCheck,
        description: wrapped
          ? `Wrapping front counter-clockwise: (0 - 1 + ${cap}) % ${cap} = ${nextFront}.`
          : `Stepping front to slot ${nextFront} for pushFront(${operation.value}).`,
      }),
      createDequeStep({
        state: nextState,
        activeIndex: nextFront,
        highlightRole: 'entering',
        codeLine: DEQUE_LINES.pushFrontDone,
        description: `Pushed ${operation.value} at front slot ${nextFront} (count = ${nextState.count}/${cap}).`,
      }),
    ]
  }

  if (operation.type === 'pushBack') {
    if (state.count >= cap) {
      return [
        createDequeStep({
          state,
          highlightRole: 'error',
          codeLine: DEQUE_LINES.pushBackCheck,
          description: `Deque overflow: buffer is full (${cap}/${cap} slots occupied).`,
        }),
      ]
    }

    const nextFront = state.count === 0 ? 0 : state.front
    const nextRear = state.count === 0 ? 0 : (state.rear + 1) % cap
    const wrapped = state.count > 0 && state.rear === cap - 1
    const nextSlots = [...state.slots]
    nextSlots[nextRear] = operation.value
    const nextState = {
      slots: nextSlots,
      front: nextFront,
      rear: nextRear,
      count: state.count + 1,
      capacity: cap,
    }

    return [
      createDequeStep({
        state,
        activeIndex: nextRear,
        highlightRole: 'peeking',
        codeLine: DEQUE_LINES.pushBackCheck,
        description: wrapped
          ? `Wrapping rear clockwise: (${state.rear} + 1) % ${cap} = 0.`
          : `Advancing rear to slot ${nextRear} for pushBack(${operation.value}).`,
      }),
      createDequeStep({
        state: nextState,
        activeIndex: nextRear,
        highlightRole: 'entering',
        codeLine: DEQUE_LINES.pushBackDone,
        description: `Pushed ${operation.value} at back slot ${nextRear} (count = ${nextState.count}/${cap}).`,
      }),
    ]
  }

  if (operation.type === 'popFront') {
    if (state.count === 0) {
      return [
        createDequeStep({
          state,
          highlightRole: 'error',
          codeLine: DEQUE_LINES.popFrontCheck,
          description: 'Deque underflow: cannot popFront from an empty deque.',
        }),
      ]
    }

    const removed = state.slots[state.front]
    const nextSlots = [...state.slots]
    nextSlots[state.front] = null
    const nextCount = state.count - 1
    const nextFront = nextCount === 0 ? 0 : (state.front + 1) % cap
    const nextRear = nextCount === 0 ? -1 : state.rear
    const nextState = {
      slots: nextSlots,
      front: nextFront,
      rear: nextRear,
      count: nextCount,
      capacity: cap,
    }

    return [
      createDequeStep({
        state,
        activeIndex: state.front,
        highlightRole: 'leaving',
        codeLine: DEQUE_LINES.popFrontCheck,
        description: `Reading front value ${removed} at slot ${state.front}.`,
      }),
      createDequeStep({
        state: nextState,
        activeIndex: nextCount > 0 ? nextFront : null,
        highlightRole: 'peeking',
        output: removed,
        codeLine: DEQUE_LINES.popFrontDone,
        description: `Popped ${removed} from front; front is now ${nextFront} (count = ${nextCount}/${cap}).`,
      }),
    ]
  }

  if (operation.type === 'popBack') {
    if (state.count === 0) {
      return [
        createDequeStep({
          state,
          highlightRole: 'error',
          codeLine: DEQUE_LINES.popBackCheck,
          description: 'Deque underflow: cannot popBack from an empty deque.',
        }),
      ]
    }

    const removed = state.slots[state.rear]
    const nextSlots = [...state.slots]
    nextSlots[state.rear] = null
    const nextCount = state.count - 1
    const nextFront = nextCount === 0 ? 0 : state.front
    const nextRear = nextCount === 0 ? -1 : (state.rear - 1 + cap) % cap
    const nextState = {
      slots: nextSlots,
      front: nextFront,
      rear: nextRear,
      count: nextCount,
      capacity: cap,
    }

    return [
      createDequeStep({
        state,
        activeIndex: state.rear,
        highlightRole: 'leaving',
        codeLine: DEQUE_LINES.popBackCheck,
        description: `Reading back value ${removed} at slot ${state.rear}.`,
      }),
      createDequeStep({
        state: nextState,
        activeIndex: nextCount > 0 ? nextRear : null,
        highlightRole: 'peeking',
        output: removed,
        codeLine: DEQUE_LINES.popBackDone,
        description: `Popped ${removed} from back; rear is now ${nextRear} (count = ${nextCount}/${cap}).`,
      }),
    ]
  }

  if (operation.type === 'peekFront') {
    if (state.count === 0) {
      return [
        createDequeStep({
          state,
          highlightRole: 'error',
          codeLine: DEQUE_LINES.peekFront,
          description: 'Deque is empty: no front element to peek.',
        }),
      ]
    }
    const val = state.slots[state.front]
    return [
      createDequeStep({
        state,
        activeIndex: state.front,
        highlightRole: 'peeking',
        output: val,
        codeLine: DEQUE_LINES.peekFront,
        description: `Peeked front value ${val} at slot ${state.front} in O(1).`,
      }),
    ]
  }

  if (operation.type === 'peekBack') {
    if (state.count === 0) {
      return [
        createDequeStep({
          state,
          highlightRole: 'error',
          codeLine: DEQUE_LINES.peekBack,
          description: 'Deque is empty: no back element to peek.',
        }),
      ]
    }
    const val = state.slots[state.rear]
    return [
      createDequeStep({
        state,
        activeIndex: state.rear,
        highlightRole: 'peeking',
        output: val,
        codeLine: DEQUE_LINES.peekBack,
        description: `Peeked back value ${val} at slot ${state.rear} in O(1).`,
      }),
    ]
  }

  return [createDequeStep({ state, description: 'Unknown deque operation.' })]
}
