export const ALGORITHM_CATEGORIES = [
  {
    id: 'sorting',
    label: 'Sorting',
    items: [
      {
        id: 'bubble-sort',
        name: 'Bubble Sort',
        description: 'Repeatedly steps through the list, compares adjacent elements, and swaps them if they are out of order.',
        complexity: {
          best: 'O(n)',
          average: 'O(n^2)',
          worst: 'O(n^2)',
          space: 'O(1)',
          stable: 'Yes',
        },
      },
      {
        id: 'selection-sort',
        name: 'Selection Sort',
        description: 'Finds the smallest remaining element on each pass and places it at the start of the unsorted region.',
        complexity: {
          best: 'O(n^2)',
          average: 'O(n^2)',
          worst: 'O(n^2)',
          space: 'O(1)',
          stable: 'No',
        },
      },
      {
        id: 'insertion-sort',
        name: 'Insertion Sort',
        description: 'Builds the sorted portion one element at a time by inserting each item into its correct position.',
        complexity: {
          best: 'O(n)',
          average: 'O(n^2)',
          worst: 'O(n^2)',
          space: 'O(1)',
          stable: 'Yes',
        },
      },
      {
        id: 'merge-sort',
        name: 'Merge Sort',
        description: 'Divides the array into halves, sorts each half recursively, and merges them back together.',
        complexity: {
          best: 'O(n log n)',
          average: 'O(n log n)',
          worst: 'O(n log n)',
          space: 'O(n)',
          stable: 'Yes',
        },
      },
      {
        id: 'quick-sort',
        name: 'Quick Sort',
        description: 'Picks a pivot element and partitions the array into elements smaller and larger than the pivot.',
        complexity: {
          best: 'O(n log n)',
          average: 'O(n log n)',
          worst: 'O(n^2)',
          space: 'O(log n)',
          stable: 'No',
        },
      },
      {
        id: 'heap-sort',
        name: 'Heap Sort',
        description: 'Builds a max heap in-place in O(n) time, then repeatedly extracts the largest root element to the end.',
        complexity: {
          best: 'O(n log n)',
          average: 'O(n log n)',
          worst: 'O(n log n)',
          space: 'O(1)',
          stable: 'No',
        },
      },
      {
        id: 'shell-sort',
        name: 'Shell Sort',
        description:
          'Generalizes Insertion Sort by comparing and shifting elements across shrinking gap intervals before finishing with a 1-gap pass.',
        complexity: {
          best: 'O(n log n)',
          average: 'O(n^(3/2))',
          worst: 'O(n^2)',
          space: 'O(1)',
          stable: 'No',
        },
      },
      {
        id: 'counting-sort',
        name: 'Counting Sort',
        description:
          'Non-comparison integer sort that counts value frequencies, computes prefix sums, and places items stably in linear O(n + k) time.',
        complexity: {
          best: 'O(n + k)',
          average: 'O(n + k)',
          worst: 'O(n + k)',
          space: 'O(n + k)',
          stable: 'Yes',
        },
      },
      {
        id: 'radix-sort',
        name: 'Radix Sort',
        description:
          'Sorts integers digit-by-digit from least significant to most significant digit using stable base-10 counting passes.',
        complexity: {
          best: 'O(d * (n + k))',
          average: 'O(d * (n + k))',
          worst: 'O(d * (n + k))',
          space: 'O(n + k)',
          stable: 'Yes',
        },
      },
      {
        id: 'bucket-sort',
        name: 'Bucket Sort',
        description:
          'Distributes numbers proportionally across ordered buckets, sorts each small bucket individually, and concatenates them back.',
        complexity: {
          best: 'O(n + k)',
          average: 'O(n + k)',
          worst: 'O(n^2)',
          space: 'O(n + k)',
          stable: 'Yes',
        },
      },
    ],
  },
  {
    id: 'searching',
    label: 'Searching',
    items: [
      {
        id: 'linear-search',
        name: 'Linear Search',
        description: 'Checks each element sequentially until the target value is found or the list ends.',
        complexity: {
          best: 'O(1)',
          average: 'O(n)',
          worst: 'O(n)',
          space: 'O(1)',
          requirementLabel: 'Sorted Input',
          requirement: 'Not required',
        },
      },
      {
        id: 'binary-search',
        name: 'Binary Search',
        description: 'Repeatedly halves a sorted search interval by comparing the middle element to the target.',
        complexity: {
          best: 'O(1)',
          average: 'O(log n)',
          worst: 'O(log n)',
          space: 'O(1)',
          requirementLabel: 'Sorted Input',
          requirement: 'Required',
        },
      },
      {
        id: 'jump-search',
        name: 'Jump Search',
        description:
          'Jumps forward in blocks of floor(sqrt(n)) over a sorted array until overshooting target, then scans linearly inside that block.',
        complexity: {
          best: 'O(1)',
          average: 'O(sqrt(n))',
          worst: 'O(sqrt(n))',
          space: 'O(1)',
          requirementLabel: 'Sorted Input',
          requirement: 'Required',
        },
      },
      {
        id: 'interpolation-search',
        name: 'Interpolation Search',
        description:
          'Probes the estimated position based on value proportions between low and high, reaching O(log log n) on uniformly distributed sorted data.',
        complexity: {
          best: 'O(1)',
          average: 'O(log log n)',
          worst: 'O(n)',
          space: 'O(1)',
          requirementLabel: 'Distribution',
          requirement: 'Sorted (best uniform)',
        },
      },
    ],
  },
  {
    id: 'linear-structures',
    label: 'Data Structures',
    items: [
      {
        id: 'array-operations',
        name: 'Array Operations',
        description:
          'Contiguous indexed collection supporting O(1) direct update/access, O(n) middle insertion or deletion via shifting, and O(n) traversal.',
        complexity: {
          best: 'O(1)',
          average: 'O(n)',
          worst: 'O(n)',
          space: 'O(n)',
          requirementLabel: 'Access / Update',
          requirement: 'O(1)',
        },
      },
      {
        id: 'stack',
        name: 'Stack',
        description: 'Last-In, First-Out (LIFO) collection supporting push, pop, and peek operations.',
        complexity: {
          best: 'O(1)',
          average: 'O(1)',
          worst: 'O(1)',
          space: 'O(n)',
          requirementLabel: 'Order',
          requirement: 'LIFO',
        },
      },
      {
        id: 'queue',
        name: 'Queue',
        description:
          'First-In, First-Out (FIFO) collection supporting enqueue, dequeue, and front operations. This array-backed visualizer shifts elements on dequeue (O(n)); a circular buffer or linked list achieves O(1) dequeue.',
        complexity: {
          best: 'O(1)',
          average: 'O(n)',
          worst: 'O(n)',
          space: 'O(n)',
          requirementLabel: 'Dequeue (Array)',
          requirement: 'O(n) shift',
        },
      },
      {
        id: 'circular-queue',
        name: 'Circular Queue',
        description:
          'Fixed-capacity FIFO ring buffer using modulo wrap-around pointers (front and rear) so enqueue, dequeue, and front all run in true O(1) time without shifting elements.',
        complexity: {
          best: 'O(1)',
          average: 'O(1)',
          worst: 'O(1)',
          space: 'O(n)',
          requirementLabel: 'Wrap-Around',
          requirement: '(idx + 1) % cap',
        },
      },
      {
        id: 'linked-list',
        name: 'Linked List',
        description: 'Nodes connected sequentially by pointers, supporting head/tail insertion, deletion, and search.',
        complexity: {
          best: 'O(1)',
          average: 'O(n)',
          worst: 'O(n)',
          space: 'O(n)',
          requirementLabel: 'Head Insert',
          requirement: 'O(1)',
        },
      },
      {
        id: 'doubly-linked-list',
        name: 'Doubly Linked List',
        description:
          'Bidirectional linked nodes storing prev and next pointers, supporting O(1) head/tail insertion with a tail pointer and reverse traversal.',
        complexity: {
          best: 'O(1)',
          average: 'O(n)',
          worst: 'O(n)',
          space: 'O(n)',
          requirementLabel: 'Pointers / Node',
          requirement: 'prev + next',
        },
      },
      {
        id: 'circular-linked-list',
        name: 'Circular Linked List',
        description:
          'Singly linked ring where tail.next points back to head instead of null, supporting continuous cycle traversal and O(1) ends with a tail pointer.',
        complexity: {
          best: 'O(1)',
          average: 'O(n)',
          worst: 'O(n)',
          space: 'O(n)',
          requirementLabel: 'Tail Link',
          requirement: 'tail.next -> head',
        },
      },
      {
        id: 'hash-table',
        name: 'Hash Table',
        description:
          'Maps integer keys to bucket indices via key % size, resolving collisions with either Separate Chaining or Linear Probing (with tombstones).',
        complexity: {
          best: 'O(1)',
          average: 'O(1)',
          worst: 'O(n)',
          space: 'O(n)',
          requirementLabel: 'Hash Function',
          requirement: 'key % size',
        },
      },
      {
        id: 'deque',
        name: 'Deque (Double-Ended Queue)',
        description:
          'Circular-buffer double-ended queue supporting true O(1) insertion, removal, and peeking at both the front and back ends.',
        complexity: {
          best: 'O(1)',
          average: 'O(1)',
          worst: 'O(1)',
          space: 'O(n)',
          requirementLabel: 'Wrap Formula',
          requirement: '(idx ± 1 + cap) % cap',
        },
      },
      {
        id: 'priority-queue',
        name: 'Priority Queue',
        description:
          'Maintains (item, priority) pairs in a binary heap so the highest-priority item is always peeked in O(1) and dequeued in O(log n).',
        complexity: {
          best: 'O(1) peek',
          average: 'O(log n)',
          worst: 'O(log n)',
          space: 'O(n)',
          requirementLabel: 'Ordering',
          requirement: 'Min / Max Priority Heap',
        },
      },
    ],
  },
  {
    id: 'trees-graphs',
    label: 'Trees & Graphs',
    items: [
      {
        id: 'bst',
        name: 'Binary Search Tree',
        description: 'Ordered binary tree where left children are smaller and right children are larger than the parent.',
        complexity: {
          best: 'O(log n)',
          average: 'O(log n)',
          worst: 'O(n)',
          space: 'O(n)',
          requirementLabel: 'Property',
          requirement: 'Left < Root < Right',
        },
      },
      {
        id: 'tree-traversals',
        name: 'Tree Traversals',
        description:
          'Explores general binary trees using Preorder, Inorder, Postorder (DFS call stack), or Level-Order (BFS queue) with live frontier and output tracking.',
        complexity: {
          best: 'O(n)',
          average: 'O(n)',
          worst: 'O(n)',
          space: 'O(h) DFS / O(w) BFS',
          requirementLabel: 'Orders',
          requirement: 'Pre / In / Post / Level',
        },
      },
      {
        id: 'binary-heap',
        name: 'Binary Heap',
        description:
          'Complete binary tree stored in an array where every parent satisfies the Min Heap (<= children) or Max Heap (>= children) order property.',
        complexity: {
          best: 'O(1) peek',
          average: 'O(log n)',
          worst: 'O(log n)',
          space: 'O(n)',
          requirementLabel: 'Build Heap',
          requirement: 'O(n) bottom-up',
        },
      },
      {
        id: 'graph-traversal',
        name: 'Graph (BFS & DFS)',
        description: 'Explore connected nodes level-by-level with Breadth-First Search or deeply with Depth-First Search.',
        complexity: {
          best: 'O(V + E)',
          average: 'O(V + E)',
          worst: 'O(V + E)',
          space: 'O(V)',
          requirementLabel: 'Frontier',
          requirement: 'Queue / Stack',
        },
      },
      {
        id: 'dijkstra',
        name: "Dijkstra's Shortest Path",
        description:
          'Computes shortest paths from a source vertex in a non-negative weighted graph using a priority frontier and greedy edge relaxation.',
        complexity: {
          best: 'O((V + E) log V)',
          average: 'O((V + E) log V)',
          worst: 'O((V + E) log V)',
          space: 'O(V + E)',
          requirementLabel: 'Edge Weights',
          requirement: 'Non-negative (>= 0)',
        },
      },
      {
        id: 'bellman-ford',
        name: 'Bellman-Ford Shortest Path',
        description:
          'Computes single-source shortest paths with negative edge weights via V - 1 edge-relaxation rounds and detects reachable negative cycles.',
        complexity: {
          best: 'O(V * E)',
          average: 'O(V * E)',
          worst: 'O(V * E)',
          space: 'O(V)',
          requirementLabel: 'Edge Weights',
          requirement: 'Negative OK + Cycle Check',
        },
      },
      {
        id: 'floyd-warshall',
        name: 'Floyd-Warshall All-Pairs',
        description:
          'Computes all-pairs shortest path distances via dynamic programming over intermediate vertices k: dist[i][j] = min(dist[i][j], dist[i][k] + dist[k][j]).',
        complexity: {
          best: 'O(V^3)',
          average: 'O(V^3)',
          worst: 'O(V^3)',
          space: 'O(V^2)',
          requirementLabel: 'Scope',
          requirement: 'All-Pairs Shortest Paths',
        },
      },
      {
        id: 'prim-mst',
        name: "Prim's MST",
        description:
          'Grows a Minimum Spanning Tree greedily from a start vertex by always attaching the lightest edge connecting the tree to an unvisited node.',
        complexity: {
          best: 'O((V + E) log V)',
          average: 'O((V + E) log V)',
          worst: 'O((V + E) log V)',
          space: 'O(V + E)',
          requirementLabel: 'Graph',
          requirement: 'Connected Weighted Undirected',
        },
      },
      {
        id: 'kruskal-mst',
        name: "Kruskal's MST",
        description:
          'Sorts all edges by ascending weight and greedily adds edges that join two distinct Disjoint Set components until V - 1 edges form the MST.',
        complexity: {
          best: 'O(E log E)',
          average: 'O(E log E)',
          worst: 'O(E log E)',
          space: 'O(V + E)',
          requirementLabel: 'Cycle Guard',
          requirement: 'Disjoint Set (Union-Find)',
        },
      },
      {
        id: 'disjoint-set',
        name: 'Disjoint Set (Union-Find)',
        description:
          'Tracks dynamic connected components using parent pointers with Path Compression and Union by Rank for nearly O(1) amortized find and union.',
        complexity: {
          best: 'O(1)',
          average: 'O(alpha(n))',
          worst: 'O(alpha(n))',
          space: 'O(n)',
          requirementLabel: 'Optimizations',
          requirement: 'Path Compression + Union by Rank',
        },
      },
      {
        id: 'topological-sort',
        name: 'Topological Sort',
        description:
          "Orders Directed Acyclic Graph (DAG) vertices linearly so every directed edge u -> v comes before v using Kahn's in-degree queue algorithm.",
        complexity: {
          best: 'O(V + E)',
          average: 'O(V + E)',
          worst: 'O(V + E)',
          space: 'O(V + E)',
          requirementLabel: 'Requirement',
          requirement: 'Directed Acyclic Graph (DAG)',
        },
      },
      {
        id: 'cycle-detection',
        name: 'Cycle Detection',
        description:
          'Detects cycles in directed graphs via 3-color DFS (back-edge to Visiting node) or in undirected graphs via DFS parent tracking / Union-Find.',
        complexity: {
          best: 'O(V + E)',
          average: 'O(V + E)',
          worst: 'O(V + E)',
          space: 'O(V)',
          requirementLabel: 'Modes',
          requirement: 'Directed 3-Color / Undirected DFS',
        },
      },
    ],
  },
  {
    id: 'dynamic-programming',
    label: 'Dynamic Programming',
    items: [
      {
        id: 'fibonacci',
        name: 'Fibonacci (DP)',
        description:
          'Computes F(n) bottom-up in linear time by caching overlapping subproblem results in a 1D DP table (F[i] = F[i-1] + F[i-2]).',
        complexity: {
          best: 'O(n)',
          average: 'O(n)',
          worst: 'O(n)',
          space: 'O(n)',
          requirementLabel: 'Technique',
          requirement: 'Overlapping Subproblems',
        },
      },
      {
        id: 'knapsack-01',
        name: '0/1 Knapsack',
        description:
          'Maximizes item value within capacity W using a 2D DP table where each item is either skipped or taken at most once.',
        complexity: {
          best: 'O(n * W)',
          average: 'O(n * W)',
          worst: 'O(n * W)',
          space: 'O(n * W)',
          requirementLabel: 'Bound Type',
          requirement: 'Pseudo-polynomial in W',
        },
      },
    ],
  },
  {
    id: 'recursion-backtracking',
    label: 'Recursion & Backtracking',
    items: [
      {
        id: 'tower-of-hanoi',
        name: 'Tower of Hanoi',
        description:
          'Moves n stacked disks from peg A to peg C via auxiliary peg B in 2^n - 1 moves without placing a larger disk atop a smaller one.',
        complexity: {
          best: 'O(2^n)',
          average: 'O(2^n)',
          worst: 'O(2^n)',
          space: 'O(n) call stack',
          requirementLabel: 'Exact Moves',
          requirement: '2^n - 1',
        },
      },
      {
        id: 'n-queens',
        name: 'N-Queens',
        description:
          'Places N chess queens on an N x N board row-by-row, backtracking whenever column or diagonal attacks occur.',
        complexity: {
          best: 'O(N!)',
          average: 'O(N!)',
          worst: 'O(N!)',
          space: 'O(N^2) board / O(N) stack',
          requirementLabel: 'Attack Axes',
          requirement: 'Column + 2 Diagonals',
        },
      },
      {
        id: 'sudoku-solver',
        name: 'Sudoku Solver',
        description:
          'Fills empty Sudoku cells with valid digits (1..N) by backtracking whenever a row, column, or sub-box constraint fails.',
        complexity: {
          best: 'O(1) filled',
          average: 'O(d^k)',
          worst: 'O(d^k)',
          space: 'O(k) call stack',
          requirementLabel: 'Constraints',
          requirement: 'Row + Col + Sub-box',
        },
      },
      {
        id: 'rat-in-maze',
        name: 'Rat in a Maze',
        description:
          'Explores open cells (D, R, U, L) from (0, 0) to (n - 1, n - 1), marking visited cells and backtracking away from dead ends.',
        complexity: {
          best: 'O(N^2)',
          average: 'O(4^(N^2))',
          worst: 'O(4^(N^2))',
          space: 'O(N^2)',
          requirementLabel: 'Moves',
          requirement: 'D / R / U / L + Visited',
        },
      },
    ],
  },
]

export const TOTAL_ALGORITHM_COUNT = ALGORITHM_CATEGORIES.reduce(
  (sum, category) => sum + category.items.length,
  0
)

export function findAlgorithmById(id) {
  for (const category of ALGORITHM_CATEGORIES) {
    const match = category.items.find((item) => item.id === id)
    if (match) {
      return { ...match, categoryLabel: category.label }
    }
  }
  return null
}
