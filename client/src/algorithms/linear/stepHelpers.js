/**
 * Creates an immutable snapshot for Stack or Queue operations.
 */
export function createLinearStep({
  items,
  activeIndex = null,
  highlightRole = 'neutral',
  output = null,
  codeLine = null,
  description = '',
}) {
  return {
    items: [...items],
    activeIndex,
    highlightRole,
    output,
    codeLine,
    description,
  }
}
