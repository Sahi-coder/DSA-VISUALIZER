import { createLinearStep } from './stepHelpers.js'

const QUEUE_LINES = {
  enqPrep: { cpp: 4, java: 3, python: 5 },
  enqDone: { cpp: 5, java: 4, python: 6 },
  deqEmpty: { cpp: 8, java: 7, python: 9 },
  deqSelect: { cpp: 9, java: 8, python: 10 },
  deqDone: { cpp: 10, java: 9, python: 11 },
  frontEmpty: { cpp: 14, java: 13, python: 15 },
  frontPeek: { cpp: 15, java: 14, python: 16 },
}

/**
 * Generates step-by-step snapshots for one Queue operation (enqueue, dequeue, or front).
 * Note: This visualizer uses an array-backed representation (`items.slice(1)` on dequeue),
 * so enqueue/front are O(1) while dequeue is O(n). Circular Queue covers O(1) dequeue.
 */
export function queueOperationSteps(initialItems = [], operation) {
  const items = [...initialItems]

  if (!operation) {
    return [
      createLinearStep({
        items,
        activeIndex: items.length > 0 ? 0 : null,
        description: 'Queue ready.',
      }),
    ]
  }

  if (operation.type === 'enqueue') {
    const value = operation.value
    const nextItems = [...items, value]
    return [
      createLinearStep({
        items,
        activeIndex: items.length > 0 ? items.length - 1 : null,
        highlightRole: 'neutral',
        codeLine: QUEUE_LINES.enqPrep,
        description: `Preparing to enqueue ${value} at the rear of the queue.`,
      }),
      createLinearStep({
        items: nextItems,
        activeIndex: nextItems.length - 1,
        highlightRole: 'entering',
        codeLine: QUEUE_LINES.enqDone,
        description: `Enqueued ${value} at the rear (new size: ${nextItems.length}).`,
      }),
    ]
  }

  if (operation.type === 'dequeue') {
    if (items.length === 0) {
      return [
        createLinearStep({
          items,
          highlightRole: 'error',
          codeLine: QUEUE_LINES.deqEmpty,
          description: 'Queue underflow: cannot dequeue from an empty queue.',
        }),
      ]
    }

    const frontValue = items[0]
    const nextItems = items.slice(1)

    return [
      createLinearStep({
        items,
        activeIndex: 0,
        highlightRole: 'leaving',
        codeLine: QUEUE_LINES.deqSelect,
        description: `Selecting front element ${frontValue} to dequeue (FIFO).`,
      }),
      createLinearStep({
        items: nextItems,
        activeIndex: nextItems.length > 0 ? 0 : null,
        highlightRole: 'neutral',
        output: frontValue,
        codeLine: QUEUE_LINES.deqDone,
        description: `Dequeued ${frontValue} from the front (new size: ${nextItems.length}).`,
      }),
    ]
  }

  if (operation.type === 'front') {
    if (items.length === 0) {
      return [
        createLinearStep({
          items,
          highlightRole: 'error',
          codeLine: QUEUE_LINES.frontEmpty,
          description: 'Queue is empty — no front element.',
        }),
      ]
    }

    const frontValue = items[0]
    return [
      createLinearStep({
        items,
        activeIndex: 0,
        highlightRole: 'peeking',
        output: frontValue,
        codeLine: QUEUE_LINES.frontPeek,
        description: `Front element is ${frontValue} (queue unchanged).`,
      }),
    ]
  }

  return [
    createLinearStep({
      items,
      description: 'Unknown queue operation.',
    }),
  ]
}

/**
 * Chains multiple Queue operations into a single playback sequence.
 */
export function queueSequenceSteps(initialItems = [], operations = []) {
  let current = [...initialItems]
  const steps = [
    createLinearStep({
      items: current,
      activeIndex: current.length > 0 ? 0 : null,
      description: `Starting Queue sequence with ${current.length} item${current.length === 1 ? '' : 's'}.`,
    }),
  ]

  for (const op of operations) {
    const opSteps = queueOperationSteps(current, op)
    steps.push(...opSteps)
    current = opSteps[opSteps.length - 1].items
  }

  return steps
}
