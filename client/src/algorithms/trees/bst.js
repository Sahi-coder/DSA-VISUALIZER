export function cloneTree(node) {
  if (!node) return null
  return {
    value: node.value,
    left: cloneTree(node.left),
    right: cloneTree(node.right),
  }
}

function insertPure(node, value) {
  if (!node) {
    return { value, left: null, right: null }
  }
  if (value < node.value) {
    return { ...node, left: insertPure(node.left, value) }
  }
  if (value > node.value) {
    return { ...node, right: insertPure(node.right, value) }
  }
  return node
}

export function buildBstFromValues(values = []) {
  let root = null
  for (const val of values) {
    root = insertPure(root, val)
  }
  return root
}

const BST_LINES = {
  insertBase: { cpp: 4, java: 7, python: 6 },
  insertLeft: { cpp: 5, java: 8, python: 7 },
  insertRight: { cpp: 6, java: 9, python: 8 },
  insertDuplicate: { cpp: 7, java: 10, python: 9 },
  searchCheck: { cpp: 11, java: 14, python: 12 },
  searchFound: { cpp: 12, java: 15, python: 13 },
  searchBranch: { cpp: 13, java: 16, python: 14 },
  searchMissing: { cpp: 15, java: 18, python: 15 },
  traverseStart: { cpp: 18, java: 21, python: 17 },
  preorderVisit: { cpp: 20, java: 23, python: 19 },
  inorderVisit: { cpp: 22, java: 25, python: 21 },
  postorderVisit: { cpp: 24, java: 27, python: 23 },
  traverseDone: { cpp: 25, java: 28, python: 23 },
}

function createBstStep({
  root,
  activeValue = null,
  visitedValues = [],
  foundValue = null,
  insertedValue = null,
  traversalOrder = [],
  highlightRole = 'neutral',
  codeLine = null,
  description = '',
}) {
  return {
    root: cloneTree(root),
    activeValue,
    visitedValues: [...visitedValues],
    foundValue,
    insertedValue,
    traversalOrder: [...traversalOrder],
    highlightRole,
    codeLine,
    description,
  }
}

/**
 * Generates step-by-step snapshots for BST operations:
 * insert, search, or traverse (inorder, preorder, postorder).
 */
export function bstOperationSteps(initialRoot, operation) {
  const root = cloneTree(initialRoot)

  if (!operation) {
    return [
      createBstStep({
        root,
        description: root
          ? 'Binary Search Tree ready (left < node < right).'
          : 'BST is empty — insert a value to begin.',
      }),
    ]
  }

  if (operation.type === 'insert') {
    const target = operation.value
    if (!root) {
      const nextRoot = insertPure(null, target)
      return [
        createBstStep({
          root: nextRoot,
          insertedValue: target,
          highlightRole: 'inserting',
          codeLine: BST_LINES.insertBase,
          description: `Tree was empty — inserted ${target} as the root node.`,
        }),
      ]
    }

    const steps = []
    const visited = []
    let curr = root

    while (curr) {
      steps.push(
        createBstStep({
          root,
          activeValue: curr.value,
          visitedValues: visited,
          highlightRole: 'visiting',
          codeLine:
            target < curr.value
              ? BST_LINES.insertLeft
              : target > curr.value
                ? BST_LINES.insertRight
                : BST_LINES.insertDuplicate,
          description: `Comparing ${target} with node ${curr.value}.`,
        })
      )
      visited.push(curr.value)

      if (target === curr.value) {
        steps.push(
          createBstStep({
            root,
            activeValue: curr.value,
            visitedValues: visited,
            highlightRole: 'error',
            codeLine: BST_LINES.insertDuplicate,
            description: `${target} already exists in the BST (duplicates are skipped).`,
          })
        )
        return steps
      }

      if (target < curr.value) {
        if (!curr.left) {
          const nextRoot = insertPure(root, target)
          steps.push(
            createBstStep({
              root: nextRoot,
              visitedValues: visited,
              insertedValue: target,
              highlightRole: 'inserting',
              codeLine: BST_LINES.insertBase,
              description: `${target} < ${curr.value} and left child is null — inserted ${target} to the left of ${curr.value}.`,
            })
          )
          return steps
        }
        curr = curr.left
      } else {
        if (!curr.right) {
          const nextRoot = insertPure(root, target)
          steps.push(
            createBstStep({
              root: nextRoot,
              visitedValues: visited,
              insertedValue: target,
              highlightRole: 'inserting',
              codeLine: BST_LINES.insertBase,
              description: `${target} > ${curr.value} and right child is null — inserted ${target} to the right of ${curr.value}.`,
            })
          )
          return steps
        }
        curr = curr.right
      }
    }
  }

  if (operation.type === 'search') {
    const target = operation.value
    if (!root) {
      return [
        createBstStep({
          root,
          highlightRole: 'error',
          codeLine: BST_LINES.searchMissing,
          description: `BST is empty — ${target} cannot be found.`,
        }),
      ]
    }

    const steps = []
    const visited = []
    let curr = root

    while (curr) {
      steps.push(
        createBstStep({
          root,
          activeValue: curr.value,
          visitedValues: visited,
          highlightRole: 'visiting',
          codeLine: target === curr.value ? BST_LINES.searchCheck : BST_LINES.searchBranch,
          description: `Checking node ${curr.value} against target ${target}.`,
        })
      )

      if (target === curr.value) {
        steps.push(
          createBstStep({
            root,
            visitedValues: visited,
            foundValue: curr.value,
            highlightRole: 'found',
            codeLine: BST_LINES.searchFound,
            description: `Found ${target}!`,
          })
        )
        return steps
      }

      visited.push(curr.value)
      curr = target < curr.value ? curr.left : curr.right
    }

    steps.push(
      createBstStep({
        root,
        visitedValues: visited,
        highlightRole: 'error',
        codeLine: BST_LINES.searchMissing,
        description: `Reached null — ${target} is not in the BST.`,
      })
    )
    return steps
  }

  if (operation.type === 'traverse') {
    if (!root) {
      return [
        createBstStep({
          root,
          highlightRole: 'error',
          codeLine: BST_LINES.traverseStart,
          description: 'BST is empty — nothing to traverse.',
        }),
      ]
    }

    const orderType = operation.order ?? 'inorder'
    const visitLine =
      orderType === 'preorder'
        ? BST_LINES.preorderVisit
        : orderType === 'postorder'
          ? BST_LINES.postorderVisit
          : BST_LINES.inorderVisit
    const steps = [
      createBstStep({
        root,
        codeLine: BST_LINES.traverseStart,
        description: `Starting ${orderType} traversal.`,
      }),
    ]
    const output = []

    function visitNode(node) {
      output.push(node.value)
      steps.push(
        createBstStep({
          root,
          activeValue: node.value,
          visitedValues: output,
          traversalOrder: output,
          highlightRole: 'visiting',
          codeLine: visitLine,
          description: `Visited ${node.value} (${orderType}: ${output.join(' -> ')}).`,
        })
      )
    }

    function walk(node) {
      if (!node) return
      if (orderType === 'preorder') visitNode(node)
      walk(node.left)
      if (orderType === 'inorder') visitNode(node)
      walk(node.right)
      if (orderType === 'postorder') visitNode(node)
    }

    walk(root)

    steps.push(
      createBstStep({
        root,
        visitedValues: output,
        traversalOrder: output,
        highlightRole: 'found',
        codeLine: BST_LINES.traverseDone,
        description: `${orderType[0].toUpperCase() + orderType.slice(1)} traversal complete: ${output.join(' -> ')}.`,
      })
    )
    return steps
  }

  return [
    createBstStep({
      root,
      description: 'Unknown BST operation.',
    }),
  ]
}

/**
 * Computes collision-free SVG coordinates for every node and edge using inorder x-ranks.
 */
export function computeTreeLayout(root, width = 720, levelHeight = 72) {
  if (!root) {
    return { nodes: [], edges: [], height: 220 }
  }

  const positioned = []
  let maxDepth = 0
  let rank = 0

  function assignPositions(node, depth) {
    if (!node) return
    maxDepth = Math.max(maxDepth, depth)
    assignPositions(node.left, depth + 1)
    positioned.push({
      node,
      rank: rank++,
      depth,
    })
    assignPositions(node.right, depth + 1)
  }

  assignPositions(root, 0)

  const count = positioned.length
  const paddingX = 48
  const paddingY = 38
  const usableWidth = width - paddingX * 2
  const coordsByValue = new Map()

  const nodes = positioned.map(({ node, rank: nodeRank, depth }) => {
    const x =
      count === 1
        ? width / 2
        : paddingX + (nodeRank / (count - 1)) * usableWidth
    const y = paddingY + depth * levelHeight
    coordsByValue.set(node.value, { x, y })
    return { value: node.value, x, y, depth }
  })

  const edges = []
  function collectEdges(node) {
    if (!node) return
    const from = coordsByValue.get(node.value)
    if (node.left) {
      const to = coordsByValue.get(node.left.value)
      edges.push({
        id: `${node.value}-${node.left.value}`,
        x1: from.x,
        y1: from.y,
        x2: to.x,
        y2: to.y,
      })
      collectEdges(node.left)
    }
    if (node.right) {
      const to = coordsByValue.get(node.right.value)
      edges.push({
        id: `${node.value}-${node.right.value}`,
        x1: from.x,
        y1: from.y,
        x2: to.x,
        y2: to.y,
      })
      collectEdges(node.right)
    }
  }

  collectEdges(root)

  const height = Math.max(220, paddingY * 2 + maxDepth * levelHeight)
  return { nodes, edges, height }
}
