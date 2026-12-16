# DSA Visualizer — Project Plan

A full-stack, interactive Data Structures & Algorithms (DSA) Visualizer built as a step-by-step learning project.

## Tech Stack & Core Principles
- **Language:** JavaScript only (no TypeScript)
- **Frontend (`/client`):** React, Vite, Tailwind CSS
- **Backend (`/server`):** Node.js, Express, MongoDB, Mongoose
- **Auth:** JWT (`jsonwebtoken`) + password hashing (`bcryptjs`)
- **Architecture:** Algorithms are pure functions in the frontend that return a list of step objects. The UI acts as a deterministic player for those steps.
- **UI Design:** Light theme by default with an optional Dark theme toggle. Solid, calm colors only (no neon colors, gradients, or glow effects). Clean, simple, responsive layout.
- **Access:** All visualizers work without logging in. Logging in unlocks saved custom inputs and progress tracking.
- **Security:** Secrets stay in `.env` (git-ignored), with `.env.example` provided as a template.

---

## Daily Roadmap (1–2 Hours per Day)

### Phase 1: Project Setup, Layout, and Theme
- **Day 1: Repo structure, Git ignore, and React + Vite + Tailwind setup**
  - Initialize Git repository, root `.gitignore`, and `LEARNING_LOG.md`.
  - Scaffold `/client` with Vite (React, JavaScript) and install/configure Tailwind CSS.
  - Verify the starter React app runs locally.
- **Day 2: App shell, responsive layout, and Light/Dark theme**
  - Define a calm, solid-color palette for Light (default) and Dark modes (no gradients, neon, or glow).
  - Build the responsive layout: top navbar (brand, theme toggle, auth placeholder), category/algorithm navigation, and main stage.
  - Persist theme preference in `localStorage`.

### Phase 2: Bubble Sort with Play, Pause, Step, and Speed Controls
- **Day 3: Step-based architecture & Bubble Sort pure function**
  - Design the shared step format (e.g., `{ array, comparing, swapping, sorted, description }`).
  - Write `bubbleSortSteps(arr)` as a pure JavaScript function and verify edge cases (empty, 1 element, sorted, reverse-sorted).
- **Day 4: Array bar visualizer & playback controls**
  - Build the bar visualization component using calm solid state colors and a live step explanation banner.
  - Implement playback state and controls: Play, Pause, Step Forward, Step Backward, Reset, Speed slider, Randomize, and custom array input.

### Phase 3: Other Sorting Algorithms and Searching
- **Day 5: Selection Sort & Insertion Sort**
  - Implement `selectionSortSteps` and `insertionSortSteps` as pure functions matching the step contract.
  - Add an algorithm switcher and a clean Time/Space complexity & summary card.
- **Day 6: Merge Sort & Quick Sort**
  - Implement `mergeSortSteps` and `quickSortSteps` as pure functions (highlighting active sub-ranges, pivots, and overwrites).
  - Wire them into the sorting stage and verify behavior on varied array sizes.
- **Day 7: Linear Search & Binary Search**
  - Implement `linearSearchSteps` and `binarySearchSteps` as pure functions (tracking `low`, `mid`, `high`, checked indices, and found/not-found state).
  - Build the Searching view with target value input and sorted-array check for Binary Search.

### Phase 4: Stack, Queue, and Linked List
- **Day 8: Stack & Queue visualizers**
  - Implement pure step generators for Stack (`push`, `pop`, `peek`) and Queue (`enqueue`, `dequeue`, `front`).
  - Build vertical Stack and horizontal Queue views with animated-by-step highlights and operation history.
- **Day 9: Singly Linked List visualizer**
  - Implement pure step generators for `insertHead`, `insertTail`, `deleteValue`, and `search`.
  - Render nodes (`value | next`) connected by arrows, showing pointer traversal step by step.

### Phase 5: Trees and Graphs
- **Day 10: Binary Search Tree (BST) & SVG renderer**
  - Implement pure step generators for BST `insert`, `search`, and traversals (`inorder`, `preorder`, `postorder`).
  - Build an SVG tree visualizer with clean circles and straight connector lines.
- **Day 11: Graph BFS & DFS**
  - Create preset graphs (and editable edge/node support) using adjacency lists.
  - Implement `bfsSteps` and `dfsSteps` as pure functions and render the graph SVG alongside live Queue/Stack/Visited state.

### Phase 6: Express Server and MongoDB Connection
- **Day 12: Express server setup & environment config**
  - Scaffold `/server` with Express, `cors`, `dotenv`, and `nodemon` (dev).
  - Create `.env.example`, verify `.env` is in `.gitignore`, and add a `GET /api/health` route.
- **Day 13: MongoDB connection & Mongoose models**
  - Connect to MongoDB using Mongoose (`config/db.js`) with clean startup error handling.
  - Define `User`, `SavedInput`, and `Progress` Mongoose schemas/models.

### Phase 7: Authentication
- **Day 14: Backend Auth (Register, Login, JWT & bcrypt)**
  - Hash passwords with `bcryptjs` and issue JWTs on register/login.
  - Create `authMiddleware` to protect private routes and add `GET /api/auth/me`.
- **Day 15: Frontend Auth UI & Auth Context**
  - Build clean Sign Up and Login forms/modals and an `AuthContext` in `/client`.
  - Ensure all visualizers remain 100% usable without signing in, while signed-in users see their name and Logout button.

### Phase 8: Saved Inputs and Progress Tracking
- **Day 16: Saved Custom Inputs (API + UI)**
  - Build `GET /api/inputs`, `POST /api/inputs`, and `DELETE /api/inputs/:id` endpoints.
  - Add "Save Current Input" and "My Saved Inputs" controls to the visualizers for logged-in users.
- **Day 17: Progress Tracking (API + UI)**
  - Build `GET /api/progress` and `POST /api/progress` endpoints to toggle/record completed algorithms.
  - Add "Mark as Learned" toggles and a clean Progress overview bar/page.

### Phase 9: Testing, Polish, and Deployment
- **Day 18: Unit & API testing**
  - Add tests for pure algorithm step functions (sorting, searching, data structures) and verify backend API routes.
  - Fix any edge cases discovered during testing.
- **Day 19: UI polish, responsiveness & accessibility**
  - Audit mobile/tablet layouts, keyboard navigation, contrast in Light/Dark modes, and error/loading states.
- **Day 20: Deployment prep & final documentation**
  - Add production build/start scripts, complete `README.md` with setup & deployment instructions, and verify a clean production build.


---

## Continuation Roadmap (Days 21–70, 1–2 Hours per Day)

### Phase 10: QA Bug Fixes & Re-Verification (From `TEST_REPORT.md`)
- **Day 21 — Fix `BUG-02` (Dark Mode contrast):** Update `dark:bg-teal-600` to `dark:bg-teal-700 dark:hover:bg-teal-800` across buttons/badges so white text meets WCAG 2 AA (`>= 4.5:1`), add regression test, verify in live browser.
- **Day 22 — Fix `BUG-01` (`AuthModal` validation):** Add `noValidate` on `<form>` and align email validation with `/^\S+@\S+\.\S+$/`, add regression test, verify in live browser.
- **Day 23 — Fix `BUG-03` (Mobile toggle accessible name):** Fix WCAG 2.5.3 `label-content-name-mismatch` on the `Topics`/`Close` button in `Navbar.jsx`, add regression test, verify in live browser.
- **Day 24 — Fix `BUG-05` (Dark theme reload flash):** Add a pre-paint inline script in `client/index.html` to apply `.dark` before React mounts, add regression test, verify in live browser.
- **Day 25 — Fix `BUG-07` & `BUG-06` (Queue complexity & server `npm audit`):** Make `queue.js` dequeue `O(1)` (head-index / ring pointer) or explicitly state/explain `O(n)` in UI, resolve `nodemon`/`minimatch` audit advisories in `/server`, add regression tests.
- **Day 26 — Full QA Re-Run & Report Update:** Re-run Vitest, Supertest + `mongodb-memory-server`, and Playwright + `@axe-core/playwright` (including Dark Mobile and Dark AuthModal scans) and update `TEST_REPORT.md`.

### Phase 11: Menu Upgrade & Multi-Language Code Viewer
- **Day 27 — Searchable, Collapsible Sidebar Menu:** Add live topic search filtering and collapsible/expandable category sections in `Sidebar.jsx` while keeping progress indicators and keyboard accessibility intact.
- **Day 28 — `CodeTabs` Component (C++, Java, Python):** Build reusable code viewer with C++, Java, and Python tabs, calm solid-color syntax highlighting, Copy button, and active `codeLine` highlighting synced to playback steps.

### Phase 12: Priority 1 Missing Visualizers & Code Snippets
- **Day 29 — Array Operations:** Pure step generator (`insert`, `delete`, `update`, `traverse`) + UI + C++/Java/Python snippets (compiled & run) + tests.
- **Day 30 — Circular Queue:** Fixed-capacity ring visualizer (`front`, `rear`, wrap-around, full/empty checks, `O(1)`) + C++/Java/Python snippets + tests.
- **Day 31 — Code Tabs for Existing Sorting Algorithms:** Add verified C++/Java/Python snippets + `codeLine` highlights to Bubble, Selection, Insertion, Merge, and Quick Sort.
- **Day 32 — Code Tabs for Searching, Stack, Queue & Linked List:** Add verified C++/Java/Python snippets + `codeLine` highlights to Linear Search, Binary Search, Stack, Queue, and Linked List.
- **Day 33 — Code Tabs for BST & Graph BFS/DFS:** Add verified C++/Java/Python snippets + `codeLine` highlights to BST and Graph BFS/DFS.
- **Day 34 — Binary Heap & Heap Sort:** Min/Max Heap (`insert`, `extract`, `heapify`) + Heap Sort visualizer + C++/Java/Python snippets + tests.
- **Day 35 — Hash Table:** Hash table (`key % size`, chaining and linear probing collision handling, `insert`, `search`, `delete`) + C++/Java/Python snippets + tests.
- **Day 36 — Dijkstra's Shortest Path:** Weighted graph SVG, distance table, priority frontier, path reconstruction + C++/Java/Python snippets + tests.
- **Day 37 — Fibonacci & 0/1 Knapsack (DP):** Memoized/tabulated Fibonacci + 2D 0/1 Knapsack DP table visualizer + C++/Java/Python snippets + tests.

### Phase 13: Priority 1 Full Testing & Deployment
- **Day 38 — Priority 1 Full QA & Snippet Verification:** Compile and execute every Priority 1 C++/Java/Python snippet, run full Vitest, Supertest + `mongodb-memory-server`, Playwright, and `@axe-core/playwright` suites.
- **Day 39 — Priority 1 Deployment:** Verify production build, update `README.md` / `TEST_REPORT.md`, and complete deployment checks before starting Priority 2.

### Phase 14: Priority 2 Visualizers (1–2 Hours per Day, Each with Pure Steps, Controls, Validation, Complexity & Compiled C++/Java/Python Code)
- **Day 40:** Deque (`pushFront`, `pushBack`, `popFront`, `popBack`)
- **Day 41:** Priority Queue (heap-backed enqueue/dequeue/peek)
- **Day 42:** Doubly Linked List (`prev` and `next` pointers)
- **Day 43:** Circular Linked List (tail-to-head loop traversal)
- **Day 44:** Tree Traversals (standalone Binary Tree level-order BFS + DFS orders)
- **Day 45:** Shell Sort & Counting Sort
- **Day 46:** Radix Sort & Bucket Sort
- **Day 47:** Jump Search & Interpolation Search
- **Day 48:** Tower of Hanoi (recursive disk moves)
- **Day 49:** N-Queens (backtracking board)
- **Day 50:** Sudoku Solver (9x9 backtracking grid)
- **Day 51:** Rat in a Maze (grid path backtracking)
- **Day 52:** Bellman-Ford & Floyd-Warshall (negative edges & all-pairs shortest paths)
- **Day 53:** Prim's & Kruskal's Minimum Spanning Tree
- **Day 54:** Topological Sort (Kahn's & DFS) & Cycle Detection (directed/undirected)
- **Day 55:** Disjoint Set / Union-Find (union by rank & path compression)

### Phase 15: Priority 3 Visualizers (1–2 Hours per Day, Each with Pure Steps, Controls, Validation, Complexity & Compiled C++/Java/Python Code)
- **Day 56:** AVL Tree (LL, RR, LR, RL rotations)
- **Day 57:** Red-Black Tree (recoloring & rotations)
- **Day 58:** B-Tree (search & node splitting)
- **Day 59:** Trie (prefix insert, search, prefix check)
- **Day 60:** Segment Tree (build, range query, point update)
- **Day 61:** Fenwick Tree / Binary Indexed Tree (prefix sums & point update)
- **Day 62:** Activity Selection & Fractional Knapsack (Greedy)
- **Day 63:** Huffman Coding (frequency min-heap, tree, binary codes)
- **Day 64:** Longest Common Subsequence (LCS) & Longest Increasing Subsequence (LIS)
- **Day 65:** Coin Change & Matrix Chain Multiplication (DP)
- **Day 66:** Naive String Matching & KMP (LPS table)
- **Day 67:** Rabin-Karp String Matching (rolling hash)
- **Day 68:** Two Pointers & Sliding Window
- **Day 69:** Prefix Sum & Kadane's Maximum Subarray
- **Day 70:** Final Priority 2 & 3 QA suite, accessibility audit, and deployment verification.
