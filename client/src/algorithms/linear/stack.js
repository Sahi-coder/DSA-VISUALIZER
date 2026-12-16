import { createLinearStep } from './stepHelpers.js'

const STACK_LINES = {
  pushPrep: { cpp: 4, java: 3, python: 5 },
  pushDone: { cpp: 5, java: 4, python: 6 },
  popEmpty: { cpp: 8, java: 7, python: 9 },
  popSelect: { cpp: 9, java: 8, python: 10 },
  popDone: { cpp: 10, java: 9, python: 11 },
  peekEmpty: { cpp: 14, java: 13, python: 15 },
  peekDone: { cpp: 15, java: 14, python: 16 },
}

/**
 * Generates step-by-step snapshots for one Stack operation (push, pop, or peek).
 */
export function stackOperationSteps(initialItems = [], operation) {
  const items = [...initialItems]

  if (!operation) {
    return [
      createLinearStep({
        items,
        activeIndex: items.length > 0 ? items.length - 1 : null,
        description: 'Stack ready.',
      }),
    ]
  }

  if (operation.type === 'push') {
    const value = operation.value
    const nextItems = [...items, value]
    return [
      createLinearStep({
        items,
        activeIndex: items.length > 0 ? items.length - 1 : null,
        highlightRole: 'neutral',
        codeLine: STACK_LINES.pushPrep,
        description: `Preparing to push ${value} onto the top of the stack.`,
      }),
      createLinearStep({
        items: nextItems,
        activeIndex: nextItems.length - 1,
        highlightRole: 'entering',
        codeLine: STACK_LINES.pushDone,
        description: `Pushed ${value} onto the top (new size: ${nextItems.length}).`,
      }),
    ]
  }

  if (operation.type === 'pop') {
    if (items.length === 0) {
      return [
        createLinearStep({
          items,
          highlightRole: 'error',
          codeLine: STACK_LINES.popEmpty,
          description: 'Stack underflow: cannot pop from an empty stack.',
        }),
      ]
    }

    const topIndex = items.length - 1
    const topValue = items[topIndex]
    const nextItems = items.slice(0, -1)

    return [
      createLinearStep({
        items,
        activeIndex: topIndex,
        highlightRole: 'leaving',
        codeLine: STACK_LINES.popSelect,
        description: `Selecting top element ${topValue} to pop (LIFO).`,
      }),
      createLinearStep({
        items: nextItems,
        activeIndex: nextItems.length > 0 ? nextItems.length - 1 : null,
        highlightRole: 'neutral',
        output: topValue,
        codeLine: STACK_LINES.popDone,
        description: `Popped ${topValue} from the top (new size: ${nextItems.length}).`,
      }),
    ]
  }

  if (operation.type === 'peek') {
    if (items.length === 0) {
      return [
        createLinearStep({
          items,
          highlightRole: 'error',
          codeLine: STACK_LINES.peekEmpty,
          description: 'Stack is empty — nothing to peek.',
        }),
      ]
    }

    const topIndex = items.length - 1
    const topValue = items[topIndex]
    return [
      createLinearStep({
        items,
        activeIndex: topIndex,
        highlightRole: 'peeking',
        output: topValue,
        codeLine: STACK_LINES.peekDone,
        description: `Peeked top element: ${topValue} (stack unchanged).`,
      }),
    ]
  }

  return [
    createLinearStep({
      items,
      description: 'Unknown stack operation.',
    }),
  ]
}

/**
 * Chains multiple Stack operations into a single playback sequence.
 */
export function stackSequenceSteps(initialItems = [], operations = []) {
  let current = [...initialItems]
  const steps = [
    createLinearStep({
      items: current,
      activeIndex: current.length > 0 ? current.length - 1 : null,
      description: `Starting Stack sequence with ${current.length} item${current.length === 1 ? '' : 's'}.`,
    }),
  ]

  for (const op of operations) {
    const opSteps = stackOperationSteps(current, op)
    steps.push(...opSteps)
    current = opSteps[opSteps.length - 1].items
  }

  return steps
}
