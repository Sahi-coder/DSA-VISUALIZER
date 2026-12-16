import { nextListNodeId, normalizeListNodes } from './listHelpers.js'

const DLL_LINES = {
  insertHeadPrep: { cpp: 4, java: 7, python: 6 },
  insertHeadDone: { cpp: [5, 6], java: [8, 9], python: [7, 9] },
  insertTailPrep: { cpp: 10, java: 13, python: 12 },
  insertTailDone: { cpp: [11, 12], java: [14, 15], python: [13, 15] },
  searchEmpty: { cpp: 29, java: 32, python: 34 },
  searchWalk: { cpp: 27, java: 30, python: 31 },
  searchFound: { cpp: 28, java: 31, python: 32 },
  searchNotFound: { cpp: 29, java: 32, python: 34 },
  deleteEmpty: { cpp: 23, java: 26, python: 27 },
  deleteWalk: { cpp: 16, java: 19, python: 19 },
  deleteRelink: { cpp: [18, 19], java: [21, 22], python: [21, 24] },
  deleteNotFound: { cpp: 23, java: 26, python: 27 },
  reverseWalk: { cpp: 34, java: 37, python: 39 },
  reverseDone: { cpp: 35, java: 38, python: 40 },
}

function createDllStep({
  nodes,
  currentIndex = null,
  visitedIndices = [],
  targetIndex = null,
  highlightRole = 'neutral',
  direction = 'forward',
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
    direction,
    output,
    codeLine,
    description,
  }
}

/**
 * Generates step-by-step snapshots for Doubly Linked List operations.
 */
export function doublyLinkedListOperationSteps(initialNodes = [], operation) {
  const nodes = normalizeListNodes(initialNodes)

  if (!operation) {
    return [
      createDllStep({
        nodes,
        description:
          nodes.length === 0
            ? 'Doubly Linked List is empty (head = null, tail = null).'
            : `Doubly Linked List ready (${nodes.length} node${nodes.length === 1 ? '' : 's'}).`,
      }),
    ]
  }

  if (operation.type === 'insertHead') {
    const newNode = { id: nextListNodeId(nodes), value: operation.value }
    const nextNodes = [newNode, ...nodes]
    return [
      createDllStep({
        nodes,
        currentIndex: nodes.length > 0 ? 0 : null,
        highlightRole: 'neutral',
        codeLine: DLL_LINES.insertHeadPrep,
        description:
          nodes.length === 0
            ? `Allocating DNode(${operation.value}) as both head and tail.`
            : `Allocating DNode(${operation.value}) with next -> old head (${nodes[0].value}).`,
      }),
      createDllStep({
        nodes: nextNodes,
        targetIndex: 0,
        highlightRole: 'inserting',
        codeLine: DLL_LINES.insertHeadDone,
        description: `Inserted ${operation.value} at head in O(1); old head.prev linked to new node.`,
      }),
    ]
  }

  if (operation.type === 'insertTail') {
    const newNode = { id: nextListNodeId(nodes), value: operation.value }
    const nextNodes = [...nodes, newNode]
    return [
      createDllStep({
        nodes,
        currentIndex: nodes.length > 0 ? nodes.length - 1 : null,
        highlightRole: 'neutral',
        codeLine: DLL_LINES.insertTailPrep,
        description:
          nodes.length === 0
            ? `List empty: allocating DNode(${operation.value}) as head and tail.`
            : `Using tail pointer at ${nodes[nodes.length - 1].value} to link new node in O(1).`,
      }),
      createDllStep({
        nodes: nextNodes,
        targetIndex: nextNodes.length - 1,
        highlightRole: 'inserting',
        codeLine: DLL_LINES.insertTailDone,
        description: `Appended ${operation.value} at tail in O(1) with prev -> ${
          nodes.length > 0 ? nodes[nodes.length - 1].value : 'null'
        }.`,
      }),
    ]
  }

  if (operation.type === 'search') {
    if (nodes.length === 0) {
      return [
        createDllStep({
          nodes,
          highlightRole: 'error',
          codeLine: DLL_LINES.searchEmpty,
          description: 'Doubly Linked List is empty: value cannot be found.',
        }),
      ]
    }
    const steps = []
    const visited = []
    for (let i = 0; i < nodes.length; i += 1) {
      steps.push(
        createDllStep({
          nodes,
          currentIndex: i,
          visitedIndices: visited,
          codeLine: DLL_LINES.searchWalk,
          description: `Checking node[${i}] = ${nodes[i].value} against target ${operation.value}.`,
        })
      )
      if (nodes[i].value === operation.value) {
        steps.push(
          createDllStep({
            nodes,
            currentIndex: i,
            visitedIndices: visited,
            targetIndex: i,
            highlightRole: 'found',
            output: i,
            codeLine: DLL_LINES.searchFound,
            description: `Found ${operation.value} at index ${i}.`,
          })
        )
        return steps
      }
      visited.push(i)
    }
    steps.push(
      createDllStep({
        nodes,
        visitedIndices: visited,
        highlightRole: 'error',
        output: -1,
        codeLine: DLL_LINES.searchNotFound,
        description: `Value ${operation.value} not found in list.`,
      })
    )
    return steps
  }

  if (operation.type === 'deleteValue') {
    if (nodes.length === 0) {
      return [
        createDllStep({
          nodes,
          highlightRole: 'error',
          codeLine: DLL_LINES.deleteEmpty,
          description: 'Cannot delete from an empty Doubly Linked List.',
        }),
      ]
    }
    const steps = []
    const visited = []
    for (let i = 0; i < nodes.length; i += 1) {
      steps.push(
        createDllStep({
          nodes,
          currentIndex: i,
          visitedIndices: visited,
          codeLine: DLL_LINES.deleteWalk,
          description: `Scanning node[${i}] = ${nodes[i].value} for ${operation.value}.`,
        })
      )
      if (nodes[i].value === operation.value) {
        steps.push(
          createDllStep({
            nodes,
            targetIndex: i,
            visitedIndices: visited,
            highlightRole: 'deleting',
            codeLine: DLL_LINES.deleteRelink,
            description: `Found ${operation.value} at index ${i}; relinking neighbors' prev and next pointers.`,
          })
        )
        const nextNodes = nodes.filter((_, idx) => idx !== i)
        steps.push(
          createDllStep({
            nodes: nextNodes,
            highlightRole: 'neutral',
            output: operation.value,
            codeLine: DLL_LINES.deleteRelink,
            description: `Deleted ${operation.value}; ${nextNodes.length} node${
              nextNodes.length === 1 ? '' : 's'
            } remaining.`,
          })
        )
        return steps
      }
      visited.push(i)
    }
    steps.push(
      createDllStep({
        nodes,
        visitedIndices: visited,
        highlightRole: 'error',
        codeLine: DLL_LINES.deleteNotFound,
        description: `Value ${operation.value} not found — no nodes removed.`,
      })
    )
    return steps
  }

  if (operation.type === 'traverseReverse') {
    if (nodes.length === 0) {
      return [
        createDllStep({
          nodes,
          direction: 'backward',
          highlightRole: 'error',
          codeLine: DLL_LINES.reverseDone,
          description: 'List is empty: nothing to traverse in reverse.',
        }),
      ]
    }
    const steps = []
    const visited = []
    const order = []
    for (let i = nodes.length - 1; i >= 0; i -= 1) {
      order.push(nodes[i].value)
      steps.push(
        createDllStep({
          nodes,
          currentIndex: i,
          visitedIndices: visited,
          direction: 'backward',
          highlightRole: 'neutral',
          codeLine: DLL_LINES.reverseWalk,
          description: `Following .prev pointer from tail: visited [${order.join(', ')}].`,
        })
      )
      visited.push(i)
    }
    steps.push(
      createDllStep({
        nodes,
        visitedIndices: visited,
        direction: 'backward',
        highlightRole: 'found',
        output: order.join(', '),
        codeLine: DLL_LINES.reverseDone,
        description: `Reverse traversal complete: [${order.join(' -> ')}].`,
      })
    )
    return steps
  }

  return [createDllStep({ nodes, description: 'Unknown Doubly Linked List operation.' })]
}
