function normalizeNodes(initialNodes = []) {
  return initialNodes.map((entry, index) => {
    if (entry && typeof entry === 'object' && 'value' in entry) {
      return { id: entry.id ?? `node-${index + 1}`, value: entry.value }
    }
    return { id: `node-${index + 1}`, value: entry }
  })
}

function nextNodeId(nodes) {
  const used = new Set(nodes.map((node) => node.id))
  let counter = nodes.length + 1
  while (used.has(`node-${counter}`)) {
    counter += 1
  }
  return `node-${counter}`
}

const LINKED_LIST_LINES = {
  insertHeadPrep: { cpp: 4, java: 7, python: 7 },
  insertHeadDone: { cpp: 5, java: 7, python: 7 },
  insertTailEmpty: { cpp: 10, java: 12, python: 11 },
  insertTailWalk: { cpp: 12, java: 14, python: 13 },
  insertTailDone: { cpp: 13, java: 15, python: 14 },
  searchEmpty: { cpp: 20, java: 23, python: 22 },
  searchWalk: { cpp: 18, java: 21, python: 19 },
  searchFound: { cpp: 19, java: 22, python: 20 },
  searchNotFound: { cpp: 20, java: 23, python: 22 },
  deleteEmpty: { cpp: 24, java: 27, python: 25 },
  deleteWalk: { cpp: 27, java: 30, python: 28 },
  deleteHeadRelink: { cpp: 25, java: 28, python: 26 },
  deleteRelink: { cpp: 28, java: 31, python: 29 },
  deleteNotFound: { cpp: 28, java: 31, python: 29 },
}

function createLinkedListStep({
  nodes,
  currentIndex = null,
  visitedIndices = [],
  targetIndex = null,
  highlightRole = 'neutral',
  codeLine = null,
  description = '',
}) {
  return {
    nodes: nodes.map((node) => ({ ...node })),
    currentIndex,
    visitedIndices: [...visitedIndices],
    targetIndex,
    highlightRole,
    codeLine,
    description,
  }
}

/**
 * Generates step-by-step snapshots for one Singly Linked List operation:
 * insertHead, insertTail, deleteValue, or search.
 */
export function linkedListOperationSteps(initialNodes = [], operation) {
  const nodes = normalizeNodes(initialNodes)

  if (!operation) {
    return [
      createLinkedListStep({
        nodes,
        description:
          nodes.length === 0
            ? 'Linked List is empty (head -> null).'
            : `Linked List ready with ${nodes.length} node${nodes.length === 1 ? '' : 's'}.`,
      }),
    ]
  }

  if (operation.type === 'insertHead') {
    const newNode = { id: nextNodeId(nodes), value: operation.value }
    const nextNodes = [newNode, ...nodes]
    return [
      createLinkedListStep({
        nodes,
        currentIndex: nodes.length > 0 ? 0 : null,
        highlightRole: 'neutral',
        codeLine: LINKED_LIST_LINES.insertHeadPrep,
        description:
          nodes.length > 0
            ? `Creating node (${operation.value}) and pointing its next to current head (${nodes[0].value}).`
            : `Creating node (${operation.value}) as the new head.`,
      }),
      createLinkedListStep({
        nodes: nextNodes,
        targetIndex: 0,
        highlightRole: 'inserting',
        codeLine: LINKED_LIST_LINES.insertHeadDone,
        description: `Inserted ${operation.value} at head (O(1) — no traversal needed).`,
      }),
    ]
  }

  if (operation.type === 'insertTail') {
    const newNode = { id: nextNodeId(nodes), value: operation.value }
    if (nodes.length === 0) {
      return [
        createLinkedListStep({
          nodes: [newNode],
          targetIndex: 0,
          highlightRole: 'inserting',
          codeLine: LINKED_LIST_LINES.insertTailEmpty,
          description: `List was empty — inserted ${operation.value} as head and tail.`,
        }),
      ]
    }

    const steps = []
    const visited = []
    for (let i = 0; i < nodes.length; i++) {
      steps.push(
        createLinkedListStep({
          nodes,
          currentIndex: i,
          visitedIndices: visited,
          highlightRole: 'traversing',
          codeLine: LINKED_LIST_LINES.insertTailWalk,
          description:
            i === nodes.length - 1
              ? `Reached tail node (${nodes[i].value}, next is null). Attaching ${operation.value}.`
              : `Traversing node ${i} (${nodes[i].value}) -> moving to next.`,
        })
      )
      visited.push(i)
    }

    const nextNodes = [...nodes, newNode]
    steps.push(
      createLinkedListStep({
        nodes: nextNodes,
        targetIndex: nextNodes.length - 1,
        highlightRole: 'inserting',
        codeLine: LINKED_LIST_LINES.insertTailDone,
        description: `Inserted ${operation.value} at tail (index ${nextNodes.length - 1}).`,
      })
    )
    return steps
  }

  if (operation.type === 'search') {
    if (nodes.length === 0) {
      return [
        createLinkedListStep({
          nodes,
          highlightRole: 'error',
          codeLine: LINKED_LIST_LINES.searchEmpty,
          description: `List is empty — ${operation.value} cannot be found.`,
        }),
      ]
    }

    const steps = []
    const visited = []
    for (let i = 0; i < nodes.length; i++) {
      steps.push(
        createLinkedListStep({
          nodes,
          currentIndex: i,
          visitedIndices: visited,
          highlightRole: 'traversing',
          codeLine: LINKED_LIST_LINES.searchWalk,
          description: `Checking node ${i} (${nodes[i].value}) against ${operation.value}.`,
        })
      )

      if (nodes[i].value === operation.value) {
        steps.push(
          createLinkedListStep({
            nodes,
            targetIndex: i,
            visitedIndices: visited,
            highlightRole: 'found',
            codeLine: LINKED_LIST_LINES.searchFound,
            description: `Found ${operation.value} at node ${i}!`,
          })
        )
        return steps
      }

      visited.push(i)
    }

    steps.push(
      createLinkedListStep({
        nodes,
        visitedIndices: visited,
        highlightRole: 'error',
        codeLine: LINKED_LIST_LINES.searchNotFound,
        description: `Reached null — value ${operation.value} was not found.`,
      })
    )
    return steps
  }

  if (operation.type === 'deleteValue') {
    if (nodes.length === 0) {
      return [
        createLinkedListStep({
          nodes,
          highlightRole: 'error',
          codeLine: LINKED_LIST_LINES.deleteEmpty,
          description: 'List is empty — nothing to delete.',
        }),
      ]
    }

    const steps = []
    const visited = []
    for (let i = 0; i < nodes.length; i++) {
      steps.push(
        createLinkedListStep({
          nodes,
          currentIndex: i,
          visitedIndices: visited,
          highlightRole: 'traversing',
          codeLine: LINKED_LIST_LINES.deleteWalk,
          description: `Visiting node ${i} (${nodes[i].value}) looking for ${operation.value}.`,
        })
      )

      if (nodes[i].value === operation.value) {
        steps.push(
          createLinkedListStep({
            nodes,
            targetIndex: i,
            visitedIndices: visited,
            highlightRole: 'deleting',
            codeLine:
              i === 0 ? LINKED_LIST_LINES.deleteHeadRelink : LINKED_LIST_LINES.deleteRelink,
            description:
              i === 0
                ? `Matched head (${operation.value}). Updating head = head.next.`
                : `Matched ${operation.value} at node ${i}. Re-linking node ${i - 1}.next -> node ${i}.next.`,
          })
        )

        const nextNodes = nodes.filter((_, index) => index !== i)
        steps.push(
          createLinkedListStep({
            nodes: nextNodes,
            highlightRole: 'neutral',
            codeLine:
              i === 0 ? LINKED_LIST_LINES.deleteHeadRelink : LINKED_LIST_LINES.deleteRelink,
            description: `Deleted ${operation.value} (new length: ${nextNodes.length}).`,
          })
        )
        return steps
      }

      visited.push(i)
    }

    steps.push(
      createLinkedListStep({
        nodes,
        visitedIndices: visited,
        highlightRole: 'error',
        codeLine: LINKED_LIST_LINES.deleteNotFound,
        description: `Reached null — value ${operation.value} not found to delete.`,
      })
    )
    return steps
  }

  return [
    createLinkedListStep({
      nodes,
      description: 'Unknown Linked List operation.',
    }),
  ]
}

/**
 * Chains multiple Linked List operations into one playback sequence.
 */
export function linkedListSequenceSteps(initialNodes = [], operations = []) {
  let current = normalizeNodes(initialNodes)
  const steps = [
    createLinkedListStep({
      nodes: current,
      description: `Starting Linked List sequence with ${current.length} node${current.length === 1 ? '' : 's'}.`,
    }),
  ]

  for (const op of operations) {
    const opSteps = linkedListOperationSteps(current, op)
    steps.push(...opSteps)
    current = opSteps[opSteps.length - 1].nodes
  }

  return steps
}
