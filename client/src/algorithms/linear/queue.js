import { createLinearStep } from './stepHelpers.js'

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
        description: `Preparing to enqueue ${value} at the rear of the queue.`,
      }),
      createLinearStep({
        items: nextItems,
        activeIndex: nextItems.length - 1,
        highlightRole: 'entering',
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
        description: `Selecting front element ${frontValue} to dequeue (FIFO).`,
      }),
      createLinearStep({
        items: nextItems,
        activeIndex: nextItems.length > 0 ? 0 : null,
        highlightRole: 'neutral',
        output: frontValue,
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
