const ARRAY_LINES = {
  insertStart: { cpp: 2, java: 1, python: 1 },
  shiftRight: { cpp: 5, java: 4, python: 4 },
  insertDone: { cpp: 6, java: 5, python: 5 },
  deleteStart: { cpp: 9, java: 9, python: 7 },
  shiftLeft: { cpp: 11, java: 12, python: 9 },
  deleteDone: { cpp: 12, java: 13, python: 10 },
  update: { cpp: 16, java: 17, python: 13 },
  traverse: { cpp: 20, java: 21, python: [16, 17] },
}

function createArrayStep({
  items,
  activeIndex = null,
  highlightRole = 'neutral',
  visitedIndices = [],
  output = null,
  codeLine = null,
  description = '',
}) {
  return {
    items: [...items],
    activeIndex,
    highlightRole,
    visitedIndices: [...visitedIndices],
    output,
    codeLine,
    description,
  }
}

/**
 * Generates step-by-step snapshots for one Array operation:
 * insert, delete, update, or traverse. Does not mutate initialItems.
 */
export function arrayOperationSteps(initialItems = [], operation) {
  const items = [...initialItems]

  if (!operation) {
    return [
      createArrayStep({
        items,
        description: 'Array ready — pick Insert, Delete, Update, or Traverse.',
      }),
    ]
  }

  if (operation.type === 'insert') {
    const { index, value } = operation
    if (!Number.isInteger(index) || index < 0 || index > items.length) {
      return [
        createArrayStep({
          items,
          highlightRole: 'error',
          description: `Insert index ${index} is out of bounds (valid: 0 to ${items.length}).`,
        }),
      ]
    }

    const steps = [
      createArrayStep({
        items,
        activeIndex: index < items.length ? index : null,
        highlightRole: 'peeking',
        codeLine: ARRAY_LINES.insertStart,
        description: `Preparing to insert ${value} at index ${index}.`,
      }),
    ]

    const working = [...items, null]
    for (let i = items.length - 1; i >= index; i--) {
      working[i + 1] = working[i]
      working[i] = null
      steps.push(
        createArrayStep({
          items: working,
          activeIndex: i + 1,
          highlightRole: 'shifting',
          codeLine: ARRAY_LINES.shiftRight,
          description: `Shifted element ${working[i + 1]} from index ${i} to index ${i + 1}.`,
        })
      )
    }

    working[index] = value
    steps.push(
      createArrayStep({
        items: working,
        activeIndex: index,
        highlightRole: 'entering',
        codeLine: ARRAY_LINES.insertDone,
        description: `Inserted ${value} at index ${index} (new length: ${working.length}).`,
      })
    )

    return steps
  }

  if (operation.type === 'delete') {
    if (items.length === 0) {
      return [
        createArrayStep({
          items,
          highlightRole: 'error',
          description: 'Array is empty — nothing to delete.',
        }),
      ]
    }

    const { index } = operation
    if (!Number.isInteger(index) || index < 0 || index >= items.length) {
      return [
        createArrayStep({
          items,
          highlightRole: 'error',
          description: `Delete index ${index} is out of bounds (valid: 0 to ${items.length - 1}).`,
        }),
      ]
    }

    const removed = items[index]
    const steps = [
      createArrayStep({
        items,
        activeIndex: index,
        highlightRole: 'leaving',
        codeLine: ARRAY_LINES.deleteStart,
        description: `Selecting element ${removed} at index ${index} for removal.`,
      }),
    ]

    const working = [...items]
    for (let i = index; i < items.length - 1; i++) {
      working[i] = working[i + 1]
      steps.push(
        createArrayStep({
          items: working,
          activeIndex: i,
          highlightRole: 'shifting',
          codeLine: ARRAY_LINES.shiftLeft,
          description: `Shifted element ${working[i]} from index ${i + 1} left to index ${i}.`,
        })
      )
    }

    working.pop()
    steps.push(
      createArrayStep({
        items: working,
        activeIndex: working.length > 0 ? Math.min(index, working.length - 1) : null,
        highlightRole: 'neutral',
        output: removed,
        codeLine: ARRAY_LINES.deleteDone,
        description: `Deleted ${removed} at index ${index} (new length: ${working.length}).`,
      })
    )

    return steps
  }

  if (operation.type === 'update') {
    if (items.length === 0) {
      return [
        createArrayStep({
          items,
          highlightRole: 'error',
          description: 'Array is empty — cannot update.',
        }),
      ]
    }

    const { index, value } = operation
    if (!Number.isInteger(index) || index < 0 || index >= items.length) {
      return [
        createArrayStep({
          items,
          highlightRole: 'error',
          description: `Update index ${index} is out of bounds (valid: 0 to ${items.length - 1}).`,
        }),
      ]
    }

    const previous = items[index]
    const updated = [...items]
    updated[index] = value

    return [
      createArrayStep({
        items,
        activeIndex: index,
        highlightRole: 'peeking',
        codeLine: ARRAY_LINES.update,
        description: `Accessing index ${index} directly in O(1) (current value: ${previous}).`,
      }),
      createArrayStep({
        items: updated,
        activeIndex: index,
        highlightRole: 'entering',
        output: value,
        codeLine: ARRAY_LINES.update,
        description: `Updated index ${index} from ${previous} to ${value}.`,
      }),
    ]
  }

  if (operation.type === 'traverse') {
    if (items.length === 0) {
      return [
        createArrayStep({
          items,
          highlightRole: 'error',
          description: 'Array is empty — nothing to traverse.',
        }),
      ]
    }

    const steps = []
    const visited = []
    for (let i = 0; i < items.length; i++) {
      visited.push(i)
      steps.push(
        createArrayStep({
          items,
          activeIndex: i,
          highlightRole: 'peeking',
          visitedIndices: visited,
          output: items.slice(0, i + 1).join(', '),
          codeLine: ARRAY_LINES.traverse,
          description: `Visiting index ${i} -> value ${items[i]}.`,
        })
      )
    }

    steps.push(
      createArrayStep({
        items,
        highlightRole: 'neutral',
        visitedIndices: visited,
        output: items.join(', '),
        codeLine: ARRAY_LINES.traverse,
        description: `Traversal complete (${items.length} elements visited).`,
      })
    )

    return steps
  }

  return [
    createArrayStep({
      items,
      description: 'Unknown array operation.',
    }),
  ]
}

/**
 * Chains multiple Array operations into a single playback sequence.
 */
export function arraySequenceSteps(initialItems = [], operations = []) {
  let current = [...initialItems]
  const steps = [
    createArrayStep({
      items: current,
      description: `Starting Array sequence with ${current.length} element${current.length === 1 ? '' : 's'}.`,
    }),
  ]

  for (const op of operations) {
    const opSteps = arrayOperationSteps(current, op)
    steps.push(...opSteps)
    current = opSteps[opSteps.length - 1].items
  }

  return steps
}
