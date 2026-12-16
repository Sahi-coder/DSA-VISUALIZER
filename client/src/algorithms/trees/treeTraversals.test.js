import { describe, it } from 'node:test'
import assert from 'node:assert/strict'
import {
  buildBinaryTreeFromLevelOrder,
  computeTraversalTreeLayout,
  treeTraversalSteps,
} from './treeTraversals.js'

describe('treeTraversalSteps', () => {
  it('computes exact Preorder, Inorder, Postorder, and Level-Order outputs on balanced tree', () => {
    const { root, error } = buildBinaryTreeFromLevelOrder([10, 20, 30, 40, 50, 60, 70])
    assert.equal(error, '')

    assert.deepEqual(treeTraversalSteps(root, 'preorder').at(-1).output, [10, 20, 40, 50, 30, 60, 70])
    assert.deepEqual(treeTraversalSteps(root, 'inorder').at(-1).output, [40, 20, 50, 10, 60, 30, 70])
    assert.deepEqual(treeTraversalSteps(root, 'postorder').at(-1).output, [40, 50, 20, 60, 70, 30, 10])
    assert.deepEqual(treeTraversalSteps(root, 'levelorder').at(-1).output, [10, 20, 30, 40, 50, 60, 70])
  })

  it('handles sparse trees with null placeholders and duplicate node values safely', () => {
    const { root, nodeCount, error } = buildBinaryTreeFromLevelOrder([1, 2, 2, null, 5, 6, null])
    assert.equal(error, '')
    assert.equal(nodeCount, 5)

    const layout = computeTraversalTreeLayout(root)
    assert.equal(layout.nodes.length, 5)
    assert.equal(layout.edges.length, 4)
    assert.deepEqual(treeTraversalSteps(root, 'inorder').at(-1).output, [2, 5, 1, 6, 2])
  })

  it('guards empty or null-root trees gracefully', () => {
    assert.ok(buildBinaryTreeFromLevelOrder([]).error)
    assert.ok(buildBinaryTreeFromLevelOrder([null, 2]).error)
    assert.equal(treeTraversalSteps(null, 'inorder')[0].highlightRole, 'error')
  })
})
