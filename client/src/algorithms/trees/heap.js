const HEAP_LINES = {
  insertPush: { cpp: 4, java: 4, python: 6 },
  siftUpCompare: { cpp: 6, java: 6, python: 8 },
  siftUpSwap: { cpp: 7, java: 7, python: 9 },
  extractEmpty: { cpp: 12, java: 12, python: 13 },
  extractSwap: { cpp: 13, java: 14, python: 15 },
  extractDone: { cpp: 15, java: 17, python: 17 },
  siftDownCompare: { cpp: [19, 20], java: [21, 22], python: [21, 22] },
  siftDownSwap: { cpp: 21, java: 23, python: 24 },
  buildLoop: { cpp: 25, java: 27, python: 29 },
}

function shouldBubbleChild(parentVal, childVal, mode) {
  return mode === 'max' ? childVal > parentVal : childVal < parentVal
}

function createHeapStep({
  items,
  mode = 'min',
  activeIndices = [],
  swappingIndices = [],
  highlightRole = 'neutral',
  output = null,
  codeLine = null,
  description = '',
}) {
  return {
    items: [...items],
    mode,
    activeIndices: [...activeIndices],
    swappingIndices: [...swappingIndices],
    highlightRole,
    output,
    codeLine,
    description,
  }
}

/**
 * Computes valid Min-Heap or Max-Heap array order in O(n) time without mutating values.
 */
export function buildHeapArray(values = [], mode = 'min') {
  const arr = [...values]
  const n = arr.length

  function siftDownPure(i) {
    let cur = i
    while (true) {
      let best = cur
      const left = 2 * cur + 1
      const right = 2 * cur + 2
      if (left < n && shouldBubbleChild(arr[best], arr[left], mode)) best = left
      if (right < n && shouldBubbleChild(arr[best], arr[right], mode)) best = right
      if (best === cur) break
      const tmp = arr[cur]
      arr[cur] = arr[best]
      arr[best] = tmp
      cur = best
    }
  }

  for (let i = Math.floor(n / 2) - 1; i >= 0; i--) {
    siftDownPure(i)
  }
  return arr
}

/**
 * Generates step-by-step snapshots for Min/Max Binary Heap operations:
 * insert, extract, or build.
 */
export function heapOperationSteps(initialItems = [], operation, mode = 'min') {
  const items = [...initialItems]
  const modeLabel = mode === 'max' ? 'Max Heap' : 'Min Heap'

  if (!operation) {
    return [
      createHeapStep({
        items,
        mode,
        description:
          items.length > 0
            ? `${modeLabel} ready (${items.length} nodes).`
            : `${modeLabel} is empty — insert a value or build from array.`,
      }),
    ]
  }

  function appendSiftDown(arr, startIdx, steps, outputVal = null) {
    const n = arr.length
    let i = startIdx
    while (true) {
      let best = i
      const left = 2 * i + 1
      const right = 2 * i + 2

      if (left < n) {
        steps.push(
          createHeapStep({
            items: arr,
            mode,
            activeIndices: [best, left],
            highlightRole: 'peeking',
            output: outputVal,
            codeLine: HEAP_LINES.siftDownCompare,
            description: `Comparing parent ${arr[best]} (idx ${best}) with left child ${arr[left]} (idx ${left}).`,
          })
        )
        if (shouldBubbleChild(arr[best], arr[left], mode)) {
          best = left
        }
      }

      if (right < n) {
        steps.push(
          createHeapStep({
            items: arr,
            mode,
            activeIndices: [best, right],
            highlightRole: 'peeking',
            output: outputVal,
            codeLine: HEAP_LINES.siftDownCompare,
            description: `Comparing ${arr[best]} (idx ${best}) with right child ${arr[right]} (idx ${right}).`,
          })
        )
        if (shouldBubbleChild(arr[best], arr[right], mode)) {
          best = right
        }
      }

      if (best === i) {
        break
      }

      const tmp = arr[i]
      arr[i] = arr[best]
      arr[best] = tmp

      steps.push(
        createHeapStep({
          items: arr,
          mode,
          swappingIndices: [i, best],
          highlightRole: 'swapping',
          output: outputVal,
          codeLine: HEAP_LINES.siftDownSwap,
          description: `Sifted down: swapped ${arr[best]} (idx ${i}) with ${arr[i]} (idx ${best}).`,
        })
      )
      i = best
    }
  }

  if (operation.type === 'insert') {
    const val = operation.value
    const next = [...items, val]
    let idx = next.length - 1
    const steps = [
      createHeapStep({
        items: next,
        mode,
        activeIndices: [idx],
        highlightRole: 'entering',
        codeLine: HEAP_LINES.insertPush,
        description: `Appended ${val} at index ${idx} to preserve complete-tree shape.`,
      }),
    ]

    while (idx > 0) {
      const parentIdx = Math.floor((idx - 1) / 2)
      steps.push(
        createHeapStep({
          items: next,
          mode,
          activeIndices: [idx, parentIdx],
          highlightRole: 'peeking',
          codeLine: HEAP_LINES.siftUpCompare,
          description: `Comparing child ${next[idx]} (idx ${idx}) with parent ${next[parentIdx]} (idx ${parentIdx}).`,
        })
      )

      if (!shouldBubbleChild(next[parentIdx], next[idx], mode)) {
        break
      }

      const tmp = next[idx]
      next[idx] = next[parentIdx]
      next[parentIdx] = tmp

      steps.push(
        createHeapStep({
          items: next,
          mode,
          swappingIndices: [idx, parentIdx],
          highlightRole: 'swapping',
          codeLine: HEAP_LINES.siftUpSwap,
          description: `Sifted up: swapped ${next[parentIdx]} with parent ${next[idx]}.`,
        })
      )
      idx = parentIdx
    }

    steps.push(
      createHeapStep({
        items: next,
        mode,
        activeIndices: [idx],
        highlightRole: 'entering',
        codeLine: HEAP_LINES.siftUpCompare,
        description: `Inserted ${val} — ${modeLabel} property restored (final index ${idx}).`,
      })
    )
    return steps
  }

  if (operation.type === 'extract') {
    if (items.length === 0) {
      return [
        createHeapStep({
          items,
          mode,
          highlightRole: 'error',
          codeLine: HEAP_LINES.extractEmpty,
          description: 'Heap underflow: cannot extract root from an empty heap.',
        }),
      ]
    }

    const rootVal = items[0]
    if (items.length === 1) {
      return [
        createHeapStep({
          items,
          mode,
          activeIndices: [0],
          highlightRole: 'leaving',
          codeLine: HEAP_LINES.extractEmpty,
          description: `Selecting root ${rootVal} to extract.`,
        }),
        createHeapStep({
          items: [],
          mode,
          output: rootVal,
          codeLine: HEAP_LINES.extractDone,
          description: `Extracted root ${rootVal} — heap is now empty.`,
        }),
      ]
    }

    const steps = [
      createHeapStep({
        items,
        mode,
        activeIndices: [0],
        highlightRole: 'leaving',
        codeLine: HEAP_LINES.extractSwap,
        description: `Selecting ${mode === 'max' ? 'max' : 'min'} root ${rootVal} at index 0 to extract.`,
      }),
    ]

    const next = [...items]
    next[0] = next.pop()
    steps.push(
      createHeapStep({
        items: next,
        mode,
        activeIndices: [0],
        highlightRole: 'peeking',
        output: rootVal,
        codeLine: HEAP_LINES.extractSwap,
        description: `Moved last element ${next[0]} to root [0] and popped ${rootVal}.`,
      })
    )

    appendSiftDown(next, 0, steps, rootVal)

    steps.push(
      createHeapStep({
        items: next,
        mode,
        activeIndices: [0],
        highlightRole: 'entering',
        output: rootVal,
        codeLine: HEAP_LINES.extractDone,
        description: `Extracted ${rootVal} in O(log n) — ${modeLabel} restored.`,
      })
    )
    return steps
  }

  if (operation.type === 'build') {
    const raw = [...(operation.values ?? items)]
    if (raw.length === 0) {
      return [
        createHeapStep({
          items: [],
          mode,
          highlightRole: 'error',
          description: 'Cannot build heap from an empty array.',
        }),
      ]
    }

    const steps = [
      createHeapStep({
        items: raw,
        mode,
        codeLine: HEAP_LINES.buildLoop,
        description: `Starting O(n) bottom-up ${modeLabel} build on ${raw.length} values.`,
      }),
    ]

    for (let i = Math.floor(raw.length / 2) - 1; i >= 0; i--) {
      appendSiftDown(raw, i, steps)
    }

    steps.push(
      createHeapStep({
        items: raw,
        mode,
        activeIndices: [0],
        highlightRole: 'entering',
        codeLine: HEAP_LINES.buildLoop,
        description: `Built valid ${modeLabel} (${raw.length} elements, root = ${raw[0]}).`,
      })
    )
    return steps
  }

  return [
    createHeapStep({
      items,
      mode,
      description: 'Unknown heap operation.',
    }),
  ]
}

/**
 * Computes non-overlapping SVG coordinates and edges for a complete binary tree array.
 */
export function computeHeapTreeLayout(items = [], width = 720, levelHeight = 70) {
  const n = items.length
  if (n === 0) {
    return { nodes: [], edges: [], height: 180 }
  }

  const maxDepth = Math.floor(Math.log2(n))
  const paddingY = 36
  const coords = []
  const nodes = []
  const edges = []

  for (let i = 0; i < n; i++) {
    const depth = Math.floor(Math.log2(i + 1))
    const levelStart = 2 ** depth - 1
    const posInLevel = i - levelStart
    const slotsInLevel = 2 ** depth
    const x = ((posInLevel + 0.5) / slotsInLevel) * width
    const y = paddingY + depth * levelHeight

    coords.push({ x, y })
    nodes.push({ index: i, value: items[i], x, y, depth })

    if (i > 0) {
      const parentIdx = Math.floor((i - 1) / 2)
      const parent = coords[parentIdx]
      edges.push({
        id: `${parentIdx}-${i}`,
        x1: parent.x,
        y1: parent.y,
        x2: x,
        y2: y,
      })
    }
  }

  return {
    nodes,
    edges,
    height: Math.max(180, paddingY * 2 + maxDepth * levelHeight),
  }
}
