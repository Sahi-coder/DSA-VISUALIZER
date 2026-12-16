function createGraphStep({
  algorithm,
  currentNode = null,
  activeEdge = null,
  frontier = [],
  frontierLabel = 'Queue',
  visited = [],
  order = [],
  done = false,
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
      description: `DFS complete! Visit order: ${order.join(' -> ')}.`,
    })
  )

  return steps
}
