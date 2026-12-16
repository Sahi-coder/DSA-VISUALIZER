export const MAX_PQ_ITEMS = 12

const PQ_LINES = {
  enqueue: { cpp: 6, java: 5, python: 9 },
  dequeueEmpty: { cpp: 9, java: 8, python: 11 },
  dequeueDone: { cpp: [10, 12], java: 9, python: [12, 13] },
  peekEmpty: { cpp: 15, java: 12, python: 15 },
  peekDone: { cpp: 16, java: 13, python: [16, 17] },
}

function hasHigherPriority(a, b, mode) {
  if (a.priority !== b.priority) {
    return mode === 'max' ? a.priority > b.priority : a.priority < b.priority
  }
  return a.seq < b.seq
}

export function buildPriorityQueue(rawItems = [], mode = 'min') {
  const heap = rawItems.slice(0, MAX_PQ_ITEMS).map((item, idx) => ({
    label: String(item.label ?? `Task ${idx + 1}`),
    priority: Number(item.priority),
    seq: Number.isFinite(item.seq) ? item.seq : idx + 1,
  }))

  for (let start = Math.floor(heap.length / 2) - 1; start >= 0; start -= 1) {
    let idx = start
    while (true) {
      const left = 2 * idx + 1
      const right = 2 * idx + 2
      let best = idx
      if (left < heap.length && hasHigherPriority(heap[left], heap[best], mode)) best = left
      if (right < heap.length && hasHigherPriority(heap[right], heap[best], mode)) best = right
      if (best === idx) break
      ;[heap[idx], heap[best]] = [heap[best], heap[idx]]
      idx = best
    }
  }
  return heap
}

function createPqStep({
  items = [],
  mode = 'min',
  activeIndices = [],
  highlightRole = 'neutral',
  output = null,
  codeLine = null,
  description = '',
}) {
  return {
    items: items.map((item) => ({ ...item })),
    mode,
    activeIndices: [...activeIndices],
    highlightRole,
    output: output ? { ...output } : null,
    codeLine,
    description,
  }
}

/**
 * Generates step-by-step heap-backed Priority Queue snapshots for enqueue, dequeue, and peek.
 */
export function priorityQueueOperationSteps(initialItems = [], operation = null, mode = 'min') {
  const items = initialItems.map((item, idx) => ({
    label: String(item.label ?? `Task ${idx + 1}`),
    priority: Number(item.priority),
    seq: Number.isFinite(item.seq) ? item.seq : idx + 1,
  }))
  const orderWord = mode === 'max' ? 'highest' : 'smallest'

  if (!operation) {
    return [
      createPqStep({
        items,
        mode,
        activeIndices: items.length > 0 ? [0] : [],
        highlightRole: items.length > 0 ? 'peeking' : 'neutral',
        description:
          items.length > 0
            ? `Priority Queue (${mode === 'max' ? 'Max' : 'Min'}-Priority) ready — front is ${items[0].label} (p=${items[0].priority}).`
            : 'Priority Queue is empty.',
      }),
    ]
  }

  if (operation.type === 'enqueue') {
    if (items.length >= MAX_PQ_ITEMS) {
      return [
        createPqStep({
          items,
          mode,
          highlightRole: 'error',
          description: `Priority Queue limit (${MAX_PQ_ITEMS} items) reached.`,
        }),
      ]
    }
    const maxSeq = items.reduce((m, it) => Math.max(m, it.seq), 0)
    const entry = {
      label: String(operation.label).trim(),
      priority: Number(operation.priority),
      seq: maxSeq + 1,
    }
    const work = [...items, entry]
    let idx = work.length - 1
    const steps = [
      createPqStep({
        items: work,
        mode,
        activeIndices: [idx],
        highlightRole: 'entering',
        codeLine: PQ_LINES.enqueue,
        description: `Enqueued "${entry.label}" (p=${entry.priority}) at heap tail index ${idx}; sifting up.`,
      }),
    ]

    while (idx > 0) {
      const parent = Math.floor((idx - 1) / 2)
      if (!hasHigherPriority(work[idx], work[parent], mode)) {
        steps.push(
          createPqStep({
            items: work,
            mode,
            activeIndices: [idx, parent],
            highlightRole: 'peeking',
            codeLine: PQ_LINES.enqueue,
            description: `Heap order satisfied: parent "${work[parent].label}" (p=${work[parent].priority}) stays above "${work[idx].label}" (p=${work[idx].priority}).`,
          })
        )
        break
      }
      ;[work[idx], work[parent]] = [work[parent], work[idx]]
      steps.push(
        createPqStep({
          items: work,
          mode,
          activeIndices: [parent, idx],
          highlightRole: 'entering',
          codeLine: PQ_LINES.enqueue,
          description: `Swapped "${work[parent].label}" (p=${work[parent].priority}) up into parent index ${parent}.`,
        })
      )
      idx = parent
    }

    steps.push(
      createPqStep({
        items: work,
        mode,
        activeIndices: [0],
        highlightRole: 'peeking',
        codeLine: PQ_LINES.enqueue,
        description: `Enqueue complete: "${work[0].label}" (p=${work[0].priority}) leads with ${orderWord} priority.`,
      })
    )
    return steps
  }

  if (operation.type === 'dequeue') {
    if (items.length === 0) {
      return [
        createPqStep({
          items,
          mode,
          highlightRole: 'error',
          codeLine: PQ_LINES.dequeueEmpty,
          description: 'Priority Queue underflow: cannot dequeue from an empty queue.',
        }),
      ]
    }

    const top = items[0]
    if (items.length === 1) {
      return [
        createPqStep({
          items,
          mode,
          activeIndices: [0],
          highlightRole: 'leaving',
          codeLine: PQ_LINES.dequeueDone,
          description: `Serving highest-priority item "${top.label}" (p=${top.priority}).`,
        }),
        createPqStep({
          items: [],
          mode,
          highlightRole: 'neutral',
          output: top,
          codeLine: PQ_LINES.dequeueDone,
          description: `Dequeued "${top.label}" (p=${top.priority}); Priority Queue is now empty.`,
        }),
      ]
    }

    const work = [...items]
    work[0] = work.pop()
    const steps = [
      createPqStep({
        items,
        mode,
        activeIndices: [0],
        highlightRole: 'leaving',
        codeLine: PQ_LINES.dequeueDone,
        description: `Serving "${top.label}" (p=${top.priority}) from root; moving tail "${work[0].label}" (p=${work[0].priority}) to root.`,
      }),
      createPqStep({
        items: work,
        mode,
        activeIndices: [0],
        highlightRole: 'peeking',
        output: top,
        codeLine: PQ_LINES.dequeueDone,
        description: `Placed "${work[0].label}" at index 0; sifting down to restore heap order.`,
      }),
    ]

    let idx = 0
    while (true) {
      const left = 2 * idx + 1
      const right = 2 * idx + 2
      let best = idx
      if (left < work.length && hasHigherPriority(work[left], work[best], mode)) best = left
      if (right < work.length && hasHigherPriority(work[right], work[best], mode)) best = right
      if (best === idx) break
      ;[work[idx], work[best]] = [work[best], work[idx]]
      steps.push(
        createPqStep({
          items: work,
          mode,
          activeIndices: [idx, best],
          highlightRole: 'entering',
          output: top,
          codeLine: PQ_LINES.dequeueDone,
          description: `Promoted "${work[idx].label}" (p=${work[idx].priority}) to index ${idx} during sift-down.`,
        })
      )
      idx = best
    }

    steps.push(
      createPqStep({
        items: work,
        mode,
        activeIndices: [0],
        highlightRole: 'peeking',
        output: top,
        codeLine: PQ_LINES.dequeueDone,
        description: `Dequeued "${top.label}" (p=${top.priority}); next front is "${work[0].label}" (p=${work[0].priority}).`,
      })
    )
    return steps
  }

  if (operation.type === 'peek') {
    if (items.length === 0) {
      return [
        createPqStep({
          items,
          mode,
          highlightRole: 'error',
          codeLine: PQ_LINES.peekEmpty,
          description: 'Priority Queue is empty: nothing to peek.',
        }),
      ]
    }
    return [
      createPqStep({
        items,
        mode,
        activeIndices: [0],
        highlightRole: 'peeking',
        output: items[0],
        codeLine: PQ_LINES.peekDone,
        description: `Peeked next-to-serve item "${items[0].label}" (p=${items[0].priority}) in O(1).`,
      }),
    ]
  }

  return [createPqStep({ items, mode, description: 'Unknown priority queue operation.' })]
}
