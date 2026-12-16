/**
 * Creates an immutable snapshot for Stack or Queue operations.
 */
export function createLinearStep({
  items,
  activeIndex = null,
  highlightRole = 'neutral',
  output = null,
  description = '',
}) {
  return {
    items: [...items],
    activeIndex,
    highlightRole,
    output,
    description,
  }
}
