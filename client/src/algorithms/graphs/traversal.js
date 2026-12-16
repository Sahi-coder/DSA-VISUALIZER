const GRAPH_LINES = {
  bfsInit: { cpp: 2, java: 2, python: 4 },
  bfsDequeue: { cpp: 6, java: 6, python: 8 },
  bfsEnqueue: { cpp: 10, java: 9, python: 12 },
  bfsSkip: { cpp: 8, java: 8, python: 10 },
  bfsDone: { cpp: 14, java: 12, python: 13 },
  dfsInit: { cpp: 18, java: 16, python: 16 },
  dfsPop: { cpp: 21, java: 19, python: 18 },
  dfsAlready: { cpp: 22, java: 20, python: 19 },
  dfsVisit: { cpp: 23, java: 21, python: 20 },
  dfsPush: { cpp: 26, java: 25, python: 22 },
  dfsDone: { cpp: 29, java: 28, python: 23 },
}

function createGraphStep({
  algorithm,
  currentNode = null,
  activeEdge = null,
  frontier = [],
  frontierLabel = 'Queue',
  visited = [],
  order = [],
  done = false,
  codeLine = null,
  description = '',
}) {
  return {
    algorithm,
    currentNode,
    activeEdge: activeEdge ? [...activeEdge] : null,
    frontier: [...frontier],
    frontierLabel,
    visited: [...visited],
    order: [...order],
    done,
    codeLine,
    description,
  }
}

/**
 * Generates pure step-by-step snapshots for Breadth-First Search (BFS).
 */
export function bfsSteps(adjacency = {}, startNode) {
  if (!(startNode in adjacency)) {
    return [
      createGraphStep({
        algorithm: 'bfs',
        frontierLabel: 'Queue',
        done: true,
        description: `Start node "${startNode}" does not exist in the graph.`,
      }),
    ]
  }

  const visitedSet = new Set([startNode])
  const queue = [startNode]
  const order = []
  const steps = [
    createGraphStep({
      algorithm: 'bfs',
      frontierLabel: 'Queue',
      frontier: queue,
      visited: [...visitedSet],
      codeLine: GRAPH_LINES.bfsInit,
      description: `Starting BFS from ${startNode}: marked ${startNode} visited and enqueued it.`,
    }),
  ]

  while (queue.length > 0) {
    const curr = queue.shift()
    order.push(curr)

    steps.push(
      createGraphStep({
        algorithm: 'bfs',
        frontierLabel: 'Queue',
        currentNode: curr,
        frontier: queue,
        visited: [...visitedSet],
        order,
        codeLine: GRAPH_LINES.bfsDequeue,
        description: `Dequeued ${curr} from front of Queue — checking its neighbors.`,
      })
    )

    const neighbors = adjacency[curr] ?? []
    for (const neighbor of neighbors) {
      if (!visitedSet.has(neighbor)) {
        visitedSet.add(neighbor)
        queue.push(neighbor)
        steps.push(
          createGraphStep({
            algorithm: 'bfs',
            frontierLabel: 'Queue',
            currentNode: curr,
            activeEdge: [curr, neighbor],
            frontier: queue,
            visited: [...visitedSet],
            order,
            codeLine: GRAPH_LINES.bfsEnqueue,
            description: `Discovered ${neighbor} from ${curr} -> enqueued ${neighbor}.`,
          })
        )
      } else {
        steps.push(
          createGraphStep({
            algorithm: 'bfs',
            frontierLabel: 'Queue',
            currentNode: curr,
            activeEdge: [curr, neighbor],
            frontier: queue,
            visited: [...visitedSet],
            order,
            codeLine: GRAPH_LINES.bfsSkip,
            description: `Neighbor ${neighbor} of ${curr} is already visited — skipping.`,
          })
        )
      }
    }
  }

  steps.push(
    createGraphStep({
      algorithm: 'bfs',
      frontierLabel: 'Queue',
      visited: [...visitedSet],
      order,
      done: true,
      codeLine: GRAPH_LINES.bfsDone,
      description: `BFS complete! Visit order: ${order.join(' -> ')}.`,
    })
  )

  return steps
}

/**
 * Generates pure step-by-step snapshots for iterative Depth-First Search (DFS).
 */
export function dfsSteps(adjacency = {}, startNode) {
  if (!(startNode in adjacency)) {
    return [
      createGraphStep({
        algorithm: 'dfs',
        frontierLabel: 'Stack',
        done: true,
        description: `Start node "${startNode}" does not exist in the graph.`,
      }),
    ]
  }

  const visitedSet = new Set()
  const stack = [startNode]
  const order = []
  const steps = [
    createGraphStep({
      algorithm: 'dfs',
      frontierLabel: 'Stack',
      frontier: stack,
      codeLine: GRAPH_LINES.dfsInit,
      description: `Starting DFS from ${startNode}: pushed ${startNode} onto the Stack.`,
    }),
  ]

  while (stack.length > 0) {
    const curr = stack.pop()

    if (visitedSet.has(curr)) {
      steps.push(
        createGraphStep({
          algorithm: 'dfs',
          frontierLabel: 'Stack',
          currentNode: curr,
          frontier: stack,
          visited: [...visitedSet],
          order,
          codeLine: GRAPH_LINES.dfsAlready,
          description: `Popped ${curr} from Stack, but it was already visited — skipping.`,
        })
      )
      continue
    }

    visitedSet.add(curr)
    order.push(curr)

    steps.push(
      createGraphStep({
        algorithm: 'dfs',
        frontierLabel: 'Stack',
        currentNode: curr,
        frontier: stack,
        visited: [...visitedSet],
        order,
        codeLine: GRAPH_LINES.dfsVisit,
        description: `Popped ${curr} from top of Stack and marked it visited.`,
      })
    )

    // Push in reverse order so the alphabetically first neighbor sits on top of the stack
    const neighbors = [...(adjacency[curr] ?? [])].reverse()
    for (const neighbor of neighbors) {
      if (!visitedSet.has(neighbor)) {
        stack.push(neighbor)
        steps.push(
          createGraphStep({
            algorithm: 'dfs',
            frontierLabel: 'Stack',
            currentNode: curr,
            activeEdge: [curr, neighbor],
            frontier: stack,
            visited: [...visitedSet],
            order,
            codeLine: GRAPH_LINES.dfsPush,
            description: `Pushed unvisited neighbor ${neighbor} onto Stack (from ${curr}).`,
          })
        )
      }
    }
  }

  steps.push(
    createGraphStep({
      algorithm: 'dfs',
      frontierLabel: 'Stack',
      visited: [...visitedSet],
      order,
      done: true,
      codeLine: GRAPH_LINES.dfsDone,
      description: `DFS complete! Visit order: ${order.join(' -> ')}.`,
    })
  )

  return steps
}
