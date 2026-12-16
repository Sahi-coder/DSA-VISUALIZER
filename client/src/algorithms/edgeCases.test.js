import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import { bfsSteps, dfsSteps } from './graphs/traversal.js'
import { binarySearchSteps } from './searching/binarySearch.js'
import { bstOperationSteps, buildBstFromValues } from './trees/bst.js'

describe('Cross-structure DSA edge cases', () => {
  it('Binary Search handles target outside array bounds and duplicate matches', () => {
    const arr = [10, 20, 20, 20, 50]
    const tooSmall = binarySearchSteps(arr, 1).at(-1)
    assert.equal(tooSmall.foundIndex, null)
    assert.equal(tooSmall.done, true)

    const tooLarge = binarySearchSteps(arr, 99).at(-1)
    assert.equal(tooLarge.foundIndex, null)

    const dupHit = binarySearchSteps(arr, 20).at(-1)
    assert.equal(arr[dupHit.foundIndex], 20)
  })

  it('BST handles right-skewed insertion order without breaking inorder sort', () => {
    const skewed = buildBstFromValues([10, 20, 30, 40, 50])
    const inorder = bstOperationSteps(skewed, { type: 'traverse', order: 'inorder' })
    assert.deepEqual(inorder.at(-1).traversalOrder, [10, 20, 30, 40, 50])

    const emptySearch = bstOperationSteps(null, { type: 'search', value: 10 })
    assert.equal(emptySearch[0].highlightRole, 'error')
  })

  it('BFS and DFS terminate cleanly on cyclic graphs without revisiting nodes', () => {
    const cyclic = {
      A: ['B', 'C'],
      B: ['A', 'C'],
      C: ['A', 'B'],
    }

    const bfsOrder = bfsSteps(cyclic, 'A').at(-1).order
    assert.deepEqual(bfsOrder, ['A', 'B', 'C'])

    const dfsOrder = dfsSteps(cyclic, 'A').at(-1).order
    assert.deepEqual(dfsOrder, ['A', 'B', 'C'])
  })
})
