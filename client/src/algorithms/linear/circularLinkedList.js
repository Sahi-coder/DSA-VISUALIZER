import { nextListNodeId, normalizeListNodes } from './listHelpers.js'

const CLL_LINES = {
  insertHeadEmpty: { cpp: 5, java: 8, python: [7, 8] },
  insertHeadDone: { cpp: 6, java: 9, python: 9 },
  insertTailDone: { cpp: [10, 11], java: [14, 15], python: [13, 14] },
  searchEmpty: { cpp: 15, java: 19, python: 17 },
  searchWalk: { cpp: [17, 19], java: [21, 23], python: [19, 21] },
  searchFound: { cpp: 18, java: 22, python: 20 },
  searchNotFound: { cpp: 21, java: 25, python: 23 },
  deleteEmpty: { cpp: 25, java: 29, python: 26 },
  deleteWalk: { cpp: 28, java: 31, python: 29 },
  deleteRelink: { cpp: [29, 30], java: [32, 34], python: [30, 32] },
  deleteNotFound: { cpp: 33, java: 37, python: 35 },
}

function createCllStep({
  nodes,
  currentIndex = null,
  visitedIndices = [],
  targetIndex = null,
  highlightRole = 'neutral',
  wrappedToHead = false,
  output = null,
  codeLine = null,
  description = '',
}) {
  return {
    nodes: nodes.map((node) => ({ ...node })),
    currentIndex,
    visitedIndices: [...visitedIndices],
    targetIndex,
    highlightRole,
    wrappedToHead,
    output,
    codeLine,
    description,
  }
}

/**
 * Generates step-by-step snapshots for Circular Singly Linked List operations.
 */
export function circularLinkedListOperationSteps(initialNodes = [], operation) {
  const nodes = normalizeListNodes(initialNodes)

  if (!operation) {
    return [
      createCllStep({
        nodes,
        description:
          nodes.length === 0
            ? 'Circular Linked List is empty (tail = null).'
            : `Circular Linked List ready (${nodes.length} node${nodes.length === 1 ? '' : 's'}, tail.next -> head ${nodes[0].value}).`,
      }),
    ]
  }

  if (operation.type === 'insertHead') {
    const newNode = { id: nextListNodeId(nodes), value: operation.value }
    const nextNodes = [newNode, ...nodes]
    if (nodes.length === 0) {
      return [
        createCllStep({
          nodes: nextNodes,
          targetIndex: 0,
          highlightRole: 'inserting',
          wrappedToHead: true,
          codeLine: CLL_LINES.insertHeadEmpty,
          description: `Inserted ${operation.value} into empty ring: node.next points to itself.`,
        }),
      ]
    }
    return [
      createCllStep({
        nodes,
        currentIndex: nodes.length - 1,
        highlightRole: 'neutral',
        codeLine: CLL_LINES.insertHeadDone,
        description: `Linking new head ${operation.value}.next -> ${nodes[0].value} and updating tail(${nodes[nodes.length - 1].value}).next.`,
      }),
      createCllStep({
        nodes: nextNodes,
        targetIndex: 0,
        highlightRole: 'inserting',
        wrappedToHead: true,
        codeLine: CLL_LINES.insertHeadDone,
        description: `Inserted ${operation.value} at head; tail(${nextNodes[nextNodes.length - 1].value}).next now points to ${operation.value}.`,
      }),
    ]
  }

  if (operation.type === 'insertTail') {
    const newNode = { id: nextListNodeId(nodes), value: operation.value }
    const nextNodes = [...nodes, newNode]
    return [
      createCllStep({
        nodes,
        currentIndex: nodes.length > 0 ? nodes.length - 1 : null,
        highlightRole: 'neutral',
        codeLine: CLL_LINES.insertTailDone,
        description:
          nodes.length === 0
            ? `Empty ring: placing ${operation.value} as self-loop tail.`
            : `Linking ${operation.value} after tail(${nodes[nodes.length - 1].value}) and wrapping ${operation.value}.next -> head(${nodes[0].value}).`,
      }),
      createCllStep({
        nodes: nextNodes,
        targetIndex: nextNodes.length - 1,
        highlightRole: 'inserting',
        wrappedToHead: true,
        codeLine: CLL_LINES.insertTailDone,
        description: `Inserted ${operation.value} as new tail; ${operation.value}.next -> head(${nextNodes[0].value}).`,
      }),
    ]
  }

  if (operation.type === 'search') {
    if (nodes.length === 0) {
      return [
        createCllStep({
          nodes,
          highlightRole: 'error',
          codeLine: CLL_LINES.searchEmpty,
          description: 'Circular Linked List is empty.',
        }),
      ]
    }
    const steps = []
    const visited = []
    for (let i = 0; i < nodes.length; i += 1) {
      steps.push(
        createCllStep({
          nodes,
          currentIndex: i,
          visitedIndices: visited,
          codeLine: CLL_LINES.searchWalk,
          description: `Visiting ring node[${i}] = ${nodes[i].value} looking for ${operation.value}.`,
        })
      )
      if (nodes[i].value === operation.value) {
        steps.push(
          createCllStep({
            nodes,
            currentIndex: i,
            visitedIndices: visited,
            targetIndex: i,
            highlightRole: 'found',
            output: i,
            codeLine: CLL_LINES.searchFound,
            description: `Found ${operation.value} at ring index ${i}.`,
          })
        )
        return steps
      }
      visited.push(i)
    }
    steps.push(
      createCllStep({
        nodes,
        visitedIndices: visited,
        wrappedToHead: true,
        highlightRole: 'error',
        output: -1,
        codeLine: CLL_LINES.searchNotFound,
        description: `Wrapped back to head(${nodes[0].value}) — ${operation.value} not found.`,
      })
    )
    return steps
  }

  if (operation.type === 'deleteValue') {
    if (nodes.length === 0) {
      return [
        createCllStep({
          nodes,
          highlightRole: 'error',
          codeLine: CLL_LINES.deleteEmpty,
          description: 'Cannot delete from an empty Circular Linked List.',
        }),
      ]
    }
    const steps = []
    const visited = []
    for (let i = 0; i < nodes.length; i += 1) {
      steps.push(
        createCllStep({
          nodes,
          currentIndex: i,
          visitedIndices: visited,
          codeLine: CLL_LINES.deleteWalk,
          description: `Checking node[${i}] = ${nodes[i].value} against ${operation.value}.`,
        })
      )
      if (nodes[i].value === operation.value) {
        steps.push(
          createCllStep({
            nodes,
            targetIndex: i,
            visitedIndices: visited,
            highlightRole: 'deleting',
            codeLine: CLL_LINES.deleteRelink,
            description: `Removing ${operation.value} and updating predecessor's next pointer to preserve ring.`,
          })
        )
        const nextNodes = nodes.filter((_, idx) => idx !== i)
        steps.push(
          createCllStep({
            nodes: nextNodes,
            wrappedToHead: nextNodes.length > 0,
            output: operation.value,
            codeLine: CLL_LINES.deleteRelink,
            description:
              nextNodes.length === 0
                ? `Deleted ${operation.value}; ring is now empty.`
                : `Deleted ${operation.value}; tail(${nextNodes[nextNodes.length - 1].value}).next -> head(${nextNodes[0].value}).`,
          })
        )
        return steps
      }
      visited.push(i)
    }
    steps.push(
      createCllStep({
        nodes,
        visitedIndices: visited,
        wrappedToHead: true,
        highlightRole: 'error',
        codeLine: CLL_LINES.deleteNotFound,
        description: `Completed cycle back to head — ${operation.value} not found.`,
      })
    )
    return steps
  }

  if (operation.type === 'traverseCycle') {
    if (nodes.length === 0) {
      return [
        createCllStep({
          nodes,
          highlightRole: 'error',
          codeLine: CLL_LINES.searchEmpty,
          description: 'Ring is empty: nothing to traverse.',
        }),
      ]
    }
    const steps = []
    const visited = []
    for (let i = 0; i < nodes.length; i += 1) {
      steps.push(
        createCllStep({
          nodes,
          currentIndex: i,
          visitedIndices: visited,
          codeLine: CLL_LINES.searchWalk,
          description: `Cycle step ${i + 1}/${nodes.length}: at ${nodes[i].value}.`,
        })
      )
      visited.push(i)
    }
    steps.push(
      createCllStep({
        nodes,
        currentIndex: 0,
        visitedIndices: visited,
        wrappedToHead: true,
        highlightRole: 'found',
        output: `${nodes.map((n) => n.value).join(' -> ')} -> (${nodes[0].value})`,
        codeLine: CLL_LINES.searchNotFound,
        description: `Cycle complete: tail(${nodes[nodes.length - 1].value}).next wrapped back to head(${nodes[0].value}).`,
      })
    )
    return steps
  }

  return [createCllStep({ nodes, description: 'Unknown Circular Linked List operation.' })]
}
