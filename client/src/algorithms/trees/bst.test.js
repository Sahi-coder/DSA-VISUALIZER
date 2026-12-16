import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import {
  bstOperationSteps,
  buildBstFromValues,
  computeTreeLayout,
} from './bst.js'

describe('BST operations and layout', () => {
  it('inserts into an empty tree and subsequent left/right branches without mutating input', () => {
    const emptySteps = bstOperationSteps(null, { type: 'insert', value: 40 })
    assert.equal(emptySteps.at(-1).root.value, 40)
    assert.equal(emptySteps.at(-1).insertedValue, 40)

    const initial = buildBstFromValues([40, 20, 60])
    const steps = bstOperationSteps(initial, { type: 'insert', value: 25 })
    assert.equal(initial.left.right, null)
    assert.equal(steps.at(-1).root.left.right.value, 25)
  })

  it('skips duplicate values on insert', () => {
    const initial = buildBstFromValues([40, 20, 60])
    const steps = bstOperationSteps(initial, { type: 'insert', value: 20 })
    assert.equal(steps.at(-1).highlightRole, 'error')
  })

  it('searches accurately for existing and missing values', () => {
    const root = buildBstFromValues([40, 20, 60, 10, 30])

    const found = bstOperationSteps(root, { type: 'search', value: 30 })
    assert.equal(found.at(-1).highlightRole, 'found')
    assert.equal(found.at(-1).foundValue, 30)

    const missing = bstOperationSteps(root, { type: 'search', value: 99 })
    assert.equal(missing.at(-1).highlightRole, 'error')
  })

  it('computes inorder, preorder, and postorder traversals', () => {
    const root = buildBstFromValues([40, 20, 60, 10, 30, 50, 70])

    const inorder = bstOperationSteps(root, { type: 'traverse', order: 'inorder' })
    assert.deepEqual(inorder.at(-1).traversalOrder, [10, 20, 30, 40, 50, 60, 70])

    const preorder = bstOperationSteps(root, { type: 'traverse', order: 'preorder' })
    assert.deepEqual(preorder.at(-1).traversalOrder, [40, 20, 10, 30, 60, 50, 70])

    const postorder = bstOperationSteps(root, { type: 'traverse', order: 'postorder' })
    assert.deepEqual(postorder.at(-1).traversalOrder, [10, 30, 20, 50, 70, 60, 40])
  })

  it('produces non-overlapping SVG coordinates and edges', () => {
    const root = buildBstFromValues([40, 20, 60, 10, 30])
    const layout = computeTreeLayout(root)

    assert.equal(layout.nodes.length, 5)
    assert.equal(layout.edges.length, 4)

    const uniqueXs = new Set(layout.nodes.map((node) => node.x))
    assert.equal(uniqueXs.size, 5)
  })
})
