export function normalizeListNodes(initialNodes = []) {
  return initialNodes.map((entry, index) => {
    if (entry && typeof entry === 'object' && 'value' in entry) {
      return { id: entry.id ?? `node-${index + 1}`, value: entry.value }
    }
    return { id: `node-${index + 1}`, value: entry }
  })
}

export function nextListNodeId(nodes) {
  const used = new Set(nodes.map((node) => node.id))
  let counter = nodes.length + 1
  while (used.has(`node-${counter}`)) {
    counter += 1
  }
  return `node-${counter}`
}
