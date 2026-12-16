export const MAX_TREE_NODES = 15

export const TREE_PRESETS = {
  balanced: {
    id: 'balanced',
    label: 'Balanced 7-Node Tree',
    input: '10, 20, 30, 40, 50, 60, 70',
  },
  sparse: {
    id: 'sparse',
    label: 'Sparse Tree (with nulls)',
    input: '1, 2, 3, null, 5, 6, null',
  },
}

const TRAVERSAL_LINES = {
  preorderVisit: { cpp: 5, java: 8, python: 9 },
  preorderDescend: { cpp: [6, 7], java: [9, 10], python: 10 },
  inorderDescend: { cpp: 12, java: 15, python: 13 },
  inorderVisit: { cpp: 13, java: 16, python: 14 },
  postorderDescend: { cpp: [19, 20], java: [22, 23], python: 18 },
  postorderVisit: { cpp: 21, java: 24, python: 19 },
  levelInit: { cpp: 26, java: 30, python: 23 },
  levelPop: { cpp: 28, java: 32, python: 25 },
  levelVisit: { cpp: 29, java: 33, python: 26 },
}

export function cloneGeneralTree(node) {
  if (!node) return null
  return {
    id: node.id,
    value: node.value,
    left: cloneGeneralTree(node.left),
    right: cloneGeneralTree(node.right),
  }
}

/**
 * Parses level-order tokens (e.g. [1, 2, 3, null, 5, 6]) into a general binary tree.
 */
export function buildBinaryTreeFromLevelOrder(tokens = []) {
  if (!Array.isArray(tokens) || tokens.length === 0) {
    return { root: null, nodeCount: 0, error: 'Enter at least one integer node value.' }
  }
  if (tokens[0] === null) {
    return { root: null, nodeCount: 0, error: 'Root node cannot be null.' }
  }

  let nextId = 0
  const root = { id: `t-${nextId++}`, value: tokens[0], left: null, right: null }
  const queue = [root]
  let idx = 1

  while (queue.length > 0 && idx < tokens.length) {
    const parent = queue.shift()
    const leftVal = tokens[idx++]
    if (leftVal !== null && leftVal !== undefined) {
      if (nextId >= MAX_TREE_NODES) {
        return { root: null, nodeCount: 0, error: `Limit of ${MAX_TREE_NODES} nodes reached.` }
      }
      parent.left = { id: `t-${nextId++}`, value: leftVal, left: null, right: null }
      queue.push(parent.left)
    }

    if (idx < tokens.length) {
      const rightVal = tokens[idx++]
      if (rightVal !== null && rightVal !== undefined) {
        if (nextId >= MAX_TREE_NODES) {
          return { root: null, nodeCount: 0, error: `Limit of ${MAX_TREE_NODES} nodes reached.` }
        }
        parent.right = { id: `t-${nextId++}`, value: rightVal, left: null, right: null }
        queue.push(parent.right)
      }
    }
  }

  return { root, nodeCount: nextId, error: '' }
}

/**
 * Computes collision-free SVG coordinates keyed by unique node.id (safe for duplicate values).
 */
export function computeTraversalTreeLayout(root, width = 720, levelHeight = 72) {
  if (!root) return { nodes: [], edges: [], height: 220 }

  const positioned = []
  let maxDepth = 0
  let rank = 0

  function assignPositions(node, depth) {
    if (!node) return
    maxDepth = Math.max(maxDepth, depth)
    assignPositions(node.left, depth + 1)
    positioned.push({ node, rank: rank++, depth })
    assignPositions(node.right, depth + 1)
  }

  assignPositions(root, 0)

  const count = positioned.length
  const paddingX = 48
  const paddingY = 38
  const usableWidth = width - paddingX * 2
  const coordsById = new Map()

  const nodes = positioned.map(({ node, rank: nodeRank, depth }) => {
    const x =
      count === 1 ? width / 2 : paddingX + (nodeRank / (count - 1)) * usableWidth
    const y = paddingY + depth * levelHeight
    coordsById.set(node.id, { x, y })
    return { id: node.id, value: node.value, x, y, depth }
  })

  const edges = []
  function collectEdges(node) {
    if (!node) return
    const from = coordsById.get(node.id)
    if (node.left) {
      const to = coordsById.get(node.left.id)
      edges.push({ id: `${node.id}-${node.left.id}`, x1: from.x, y1: from.y, x2: to.x, y2: to.y })
      collectEdges(node.left)
    }
    if (node.right) {
      const to = coordsById.get(node.right.id)
      edges.push({ id: `${node.id}-${node.right.id}`, x1: from.x, y1: from.y, x2: to.x, y2: to.y })
      collectEdges(node.right)
    }
  }

  collectEdges(root)
  const height = Math.max(220, paddingY * 2 + maxDepth * levelHeight)
  return { nodes, edges, height }
}

function createTraversalStep({
  root,
  mode = 'inorder',
  activeId = null,
  visitedIds = [],
  frontier = [],
  output = [],
  done = false,
  highlightRole = 'neutral',
  codeLine = null,
  description = '',
}) {
  return {
    root: cloneGeneralTree(root),
    mode,
    activeId,
    visitedIds: [...visitedIds],
    frontier: frontier.map((item) => ({ ...item })),
    output: [...output],
    done,
    highlightRole,
    codeLine,
    description,
  }
}

/**
 * Generates step-by-step snapshots for Preorder, Inorder, Postorder, or Level-Order traversal.
 */
export function treeTraversalSteps(initialRoot, mode = 'inorder') {
  const root = cloneGeneralTree(initialRoot)
  if (!root) {
    return [
      createTraversalStep({
        root: null,
        mode,
        done: true,
        highlightRole: 'error',
        description: 'Tree is empty: add at least one node to traverse.',
      }),
    ]
  }

  const visitedIds = []
  const output = []
  const frontier = []
  const steps = [
    createTraversalStep({
      root,
      mode,
      description: `Starting ${mode === 'levelorder' ? 'Level-Order (BFS)' : mode} traversal at root (${root.value}).`,
    }),
  ]

  if (mode === 'levelorder') {
    const queue = [root]
    steps.push(
      createTraversalStep({
        root,
        mode,
        activeId: root.id,
        frontier: queue.map((n) => ({ id: n.id, value: n.value })),
        codeLine: TRAVERSAL_LINES.levelInit,
        description: `Enqueued root (${root.value}) into BFS queue.`,
      })
    )

    while (queue.length > 0) {
      const cur = queue.shift()
      steps.push(
        createTraversalStep({
          root,
          mode,
          activeId: cur.id,
          visitedIds,
          frontier: queue.map((n) => ({ id: n.id, value: n.value })),
          output,
          codeLine: TRAVERSAL_LINES.levelPop,
          description: `Dequeued ${cur.value} from queue front.`,
        })
      )

      visitedIds.push(cur.id)
      output.push(cur.value)
      if (cur.left) queue.push(cur.left)
      if (cur.right) queue.push(cur.right)

      steps.push(
        createTraversalStep({
          root,
          mode,
          activeId: cur.id,
          visitedIds,
          frontier: queue.map((n) => ({ id: n.id, value: n.value })),
          output,
          highlightRole: 'entering',
          codeLine: TRAVERSAL_LINES.levelVisit,
          description: `Emitted ${cur.value} to output${
            cur.left || cur.right ? '; enqueued child node(s)' : ''
          }.`,
        })
      )
    }
  } else {
    function dfs(node) {
      if (!node) return
      frontier.push({ id: node.id, value: node.value })

      if (mode === 'preorder') {
        visitedIds.push(node.id)
        output.push(node.value)
        steps.push(
          createTraversalStep({
            root,
            mode,
            activeId: node.id,
            visitedIds,
            frontier,
            output,
            highlightRole: 'entering',
            codeLine: TRAVERSAL_LINES.preorderVisit,
            description: `Preorder visit Root (${node.value}) before children.`,
          })
        )
        if (node.left) {
          steps.push(
            createTraversalStep({
              root,
              mode,
              activeId: node.id,
              visitedIds,
              frontier,
              output,
              codeLine: TRAVERSAL_LINES.preorderDescend,
              description: `Recursing left from ${node.value} -> ${node.left.value}.`,
            })
          )
          dfs(node.left)
        }
        if (node.right) {
          steps.push(
            createTraversalStep({
              root,
              mode,
              activeId: node.id,
              visitedIds,
              frontier,
              output,
              codeLine: TRAVERSAL_LINES.preorderDescend,
              description: `Recursing right from ${node.value} -> ${node.right.value}.`,
            })
          )
          dfs(node.right)
        }
      } else if (mode === 'inorder') {
        steps.push(
          createTraversalStep({
            root,
            mode,
            activeId: node.id,
            visitedIds,
            frontier,
            output,
            codeLine: TRAVERSAL_LINES.inorderDescend,
            description: `Pushed ${node.value} onto call stack; exploring left subtree first.`,
          })
        )
        if (node.left) dfs(node.left)

        visitedIds.push(node.id)
        output.push(node.value)
        steps.push(
          createTraversalStep({
            root,
            mode,
            activeId: node.id,
            visitedIds,
            frontier,
            output,
            highlightRole: 'entering',
            codeLine: TRAVERSAL_LINES.inorderVisit,
            description: `Inorder visit ${node.value} after left subtree.`,
          })
        )
        if (node.right) dfs(node.right)
      } else if (mode === 'postorder') {
        steps.push(
          createTraversalStep({
            root,
            mode,
            activeId: node.id,
            visitedIds,
            frontier,
            output,
            codeLine: TRAVERSAL_LINES.postorderDescend,
            description: `Pushed ${node.value} onto call stack; visiting children before parent.`,
          })
        )
        if (node.left) dfs(node.left)
        if (node.right) dfs(node.right)

        visitedIds.push(node.id)
        output.push(node.value)
        steps.push(
          createTraversalStep({
            root,
            mode,
            activeId: node.id,
            visitedIds,
            frontier,
            output,
            highlightRole: 'entering',
            codeLine: TRAVERSAL_LINES.postorderVisit,
            description: `Postorder visit ${node.value} after both subtrees.`,
          })
        )
      }

      frontier.pop()
    }

    dfs(root)
  }

  const finalLine =
    mode === 'preorder'
      ? TRAVERSAL_LINES.preorderVisit
      : mode === 'inorder'
        ? TRAVERSAL_LINES.inorderVisit
        : mode === 'postorder'
          ? TRAVERSAL_LINES.postorderVisit
          : TRAVERSAL_LINES.levelVisit

  steps.push(
    createTraversalStep({
      root,
      mode,
      visitedIds,
      output,
      done: true,
      highlightRole: 'entering',
      codeLine: finalLine,
      description: `Traversal complete (${mode}): [${output.join(', ')}].`,
    })
  )

  return steps
}
