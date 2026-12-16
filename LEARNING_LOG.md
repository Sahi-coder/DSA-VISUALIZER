# Learning Log — DSA Visualizer

## Day 1: Repo Structure, Git Ignore, and React + Vite + Tailwind Setup

### Work Done
- Initialized a Git repository on the `main` branch and created the root `.gitignore` (ignoring `node_modules/`, `.env` files, `dist/`, and editor/OS files).
- Scaffolded `/client` using Vite (`react` template, JavaScript only).
- Installed and configured Tailwind CSS v4 (`tailwindcss` and `@tailwindcss/vite`) in `client/vite.config.js` and `client/src/index.css`.
- Replaced the Vite starter template in `client/src/App.jsx` and updated the page title in `client/index.html`.
- Verified `npm --prefix client run lint`, `npm --prefix client run build`, and the Vite dev server (`http://localhost:5173/` returning HTTP 200).

### Concepts Learned
- **Monorepo structure (`/client` & `/server`):** Keeping frontend and backend in separate folders inside one Git repository makes dependencies independent while keeping version history unified.
- **`.gitignore` & secret hygiene:** Ignoring `.env` and `node_modules/` from Day 1 prevents accidentally committing secrets or thousands of generated package files.
- **Vite + `@tailwindcss/vite`:** Vite serves ES modules directly during development for fast reloads, and Tailwind v4 compiles utility classes automatically via `@import "tailwindcss";` without needing a separate `tailwind.config.js` unless customized.

### Problems & Solutions
- None in app code. Remembered to add `--yes` when scaffolding with `npm create` and include `tailwindcss()` in `vite.config.js` plugins so Tailwind utility classes compile into the CSS bundle.

### Next Step
- **Day 2:** Build the responsive app shell (top navbar, algorithm navigation, main stage) and implement the Light (default) / Dark theme toggle with calm, solid colors persisted in `localStorage`.

---

## Day 2: App Shell, Responsive Layout, and Light/Dark Theme

### Work Done
- Configured manual class-based Dark mode in `client/src/index.css` using `@custom-variant dark (&:where(.dark, .dark *));` so Light mode stays the default.
- Created `client/src/hooks/useTheme.js` to toggle `.dark` on `document.documentElement` and persist the user's choice in `localStorage`.
- Created `client/src/data/algorithms.js` with category and algorithm metadata for Sorting, Searching, Data Structures, and Trees & Graphs.
- Built the responsive layout components: `client/src/components/Navbar.jsx`, `client/src/components/Sidebar.jsx`, and `client/src/components/MainStage.jsx`, wired together in `client/src/App.jsx`.
- Verified `npm --prefix client run lint`, `npm --prefix client run build`, and the Vite dev server (`http://localhost:5173/` returning HTTP 200).

### Concepts Learned
- **Tailwind v4 `@custom-variant dark`:** Overrides the default OS-media-query dark mode so a button can explicitly toggle `.dark` on `<html>` while keeping Light theme as the default.
- **Lazy `useState` initialization:** Passing a function `useState(() => ...)` reads `localStorage` once on mount instead of every render, with a `try/catch` guard in case storage is blocked.
- **Data-driven navigation:** Storing algorithm metadata in `ALGORITHM_CATEGORIES` keeps the sidebar and stage decoupled—adding a new algorithm later is just adding an entry and connecting its visualizer.

### Problems & Solutions
- None in code; ensured the mobile sidebar drawer closes automatically when an algorithm is picked or the backdrop is clicked.

### Next Step
- **Day 3 (Phase 2):** Define the standard step object contract and write `bubbleSortSteps(arr)` as a pure JavaScript function with edge-case checks.

---

## Day 3: Step-Based Architecture & Bubble Sort Pure Function

### Work Done
- Created `client/src/algorithms/sorting/stepHelpers.js` defining `createSortStep` and `allIndices` so every sorting algorithm produces uniform, immutable step snapshots (`array`, `comparing`, `swapping`, `sorted`, `pivot`, `range`, `description`, `stats`).
- Implemented `bubbleSortSteps(inputArray)` in `client/src/algorithms/sorting/bubbleSort.js` as a pure function with early-exit optimization when a pass makes no swaps.
- Wrote 5 unit tests in `client/src/algorithms/sorting/bubbleSort.test.js` using `node:test` covering empty, single-element, already-sorted, reverse-sorted, and immutability checks.
- Verified all 5 tests pass (`node --test`), `npm --prefix client run lint` passes, `npm --prefix client run build` succeeds, and the Vite dev server responds cleanly.

### Concepts Learned
- **Algorithms as pure step generators:** Separating algorithm logic (data -> array of snapshots) from UI rendering makes stepping backward, pausing, and changing speed trivial without fragile nested timers.
- **Snapshot immutability (`[...array]`):** Cloning arrays inside each step ensures later swaps never overwrite earlier snapshots.
- **Bubble Sort early exit:** Tracking a `swappedInPass` boolean lets an already-sorted array finish in `O(n)` instead of `O(n^2)`.

### Problems & Solutions
- None; kept `createSortStep` generic (`pivot`, `range`) so Selection, Insertion, Merge, and Quick Sort can reuse the exact same contract on Days 5–6.

### Next Step
- **Day 4:** Build the array bar visualizer and playback controls (Play, Pause, Step Forward, Step Backward, Reset, Speed slider, Randomize, and custom array input) wired to `bubbleSortSteps`.

---

## Day 4: Array Bar Visualizer & Playback Controls

### Work Done
- Created `client/src/hooks/useStepPlayer.js` to drive Play, Pause, Replay, Step Forward, Step Back, Reset, and speed (`0.5x`–`4x`) over any list of step snapshots.
- Built `client/src/components/SortingBars.jsx` with calm solid state colors (`slate` unsorted, `amber` comparing, `rose` swapping, `teal` sorted), value labels, step counter, comparison/swap counters, and live step description.
- Built `client/src/components/PlaybackControls.jsx` for transport buttons and the speed slider.
- Built `client/src/components/SortingVisualizer.jsx` with custom array input validation, array size slider (`4`–`20`), and Randomize button, and wired it into `client/src/components/MainStage.jsx`.
- Verified 5/5 unit tests pass, `npm --prefix client run lint` passes with 0 warnings/errors, `npm --prefix client run build` succeeds, and the Vite dev server responds on `http://localhost:5173/`.

### Concepts Learned
- **Timer-driven React playback:** Using `useEffect` with `setTimeout` and a cleanup `clearTimeout` keeps playback smooth and prevents overlapping timers when pausing, stepping, or changing speed.
- **Avoiding `setState` inside `useEffect`:** Checking `if (steps !== prevSteps)` during render (instead of resetting state inside an effect) avoids extra cascading renders and satisfies React Compiler lint rules.
- **Controlled inputs + validation:** Parsing comma/space-separated numbers safely (`Number.isFinite`, bounds `2–25`) gives clear user feedback instead of broken visualizations.

### Problems & Solutions
- `oxlint` flagged `react(set-state-in-effect)` when resetting `stepIndex` in an effect; refactored `useStepPlayer` to adjust state cleanly when `steps` changes and stop playback inside the `setTimeout` callback upon reaching the last step.

### Next Step
- **Day 5 (Phase 3):** Implement `selectionSortSteps` and `insertionSortSteps` as pure functions and add an algorithm switcher + complexity info card in the sorting visualizer.

---

## Day 5: Selection Sort & Insertion Sort

### Work Done
- Implemented pure step generators `selectionSortSteps` (`client/src/algorithms/sorting/selectionSort.js`) and `insertionSortSteps` (`client/src/algorithms/sorting/insertionSort.js`).
- Added unit tests in `client/src/algorithms/sorting/selectionSort.test.js` and `client/src/algorithms/sorting/insertionSort.test.js` (13/13 sorting tests passing across 3 suites).
- Created `client/src/algorithms/sorting/index.js` (`SORTING_ALGORITHMS` registry) to map algorithm IDs to labels and step generators without conditional branching.
- Added complexity metadata (`best`, `average`, `worst`, `space`, `stable`) in `client/src/data/algorithms.js` and built `client/src/components/ComplexityCard.jsx`.
- Added an algorithm switcher bar inside `client/src/components/SortingVisualizer.jsx` and wired `MainStage.jsx` + `App.jsx` so switching algorithms keeps the current input array.

### Concepts Learned
- **Registry/map pattern (`SORTING_ALGORITHMS`):** Looking up `{ label, generateSteps }` by key avoids `if/else` chains and makes adding new algorithms a single-entry change.
- **Algorithm tradeoffs in practice:** Selection Sort always makes `O(n^2)` comparisons but at most `n - 1` swaps (not stable), whereas Insertion Sort finishes in `O(n)` on already-sorted data and preserves equal-element order (stable).
- **Lifting selection state:** Sharing `selectedId` between `Sidebar` and `SortingVisualizer` keeps both menus synchronized while preserving the user's test array across switches.

### Problems & Solutions
- None; all 13 tests, `oxlint` (21 files, 0 warnings/errors), production build, and dev server check passed cleanly.

### Next Step
- **Day 6:** Implement `mergeSortSteps` and `quickSortSteps` as pure functions (highlighting active sub-ranges and pivots) and register them in the sorting visualizer.

---

## Day 6: Merge Sort & Quick Sort

### Work Done
- Implemented `mergeSortSteps` (`client/src/algorithms/sorting/mergeSort.js`) as a pure recursive divide-and-merge generator tracking `range`, comparisons, and writes.
- Implemented `quickSortSteps` (`client/src/algorithms/sorting/quickSort.js`) using Lomuto partitioning, tracking `pivot`, `range`, and confirmed pivot positions.
- Added unit tests in `client/src/algorithms/sorting/mergeSort.test.js` and `client/src/algorithms/sorting/quickSort.test.js` (21/21 sorting tests passing across 5 suites).
- Updated `client/src/components/SortingBars.jsx` to highlight `pivot` in calm indigo and dim bars outside the active `range` (`[start..end]`).
- Registered `merge-sort` and `quick-sort` in `client/src/algorithms/sorting/index.js` and added complexity metadata in `client/src/data/algorithms.js`.

### Concepts Learned
- **Divide-and-conquer visualization:** Highlighting the active `[left..right]` slice lets learners follow recursion depth cleanly on a 1D array without losing context.
- **Lomuto partitioning:** Picking `arr[high]` as the pivot and scanning `low..high-1` places the pivot in its permanent final index after every partition pass.
- **Merge Sort writes vs. swaps:** Merge Sort doesn't swap elements directly—it writes values from temporary left/right slices back into `arr[k]`, which we track cleanly via the same `swapping` highlight and write counter.

### Problems & Solutions
- None; all 21 unit tests, `oxlint` (25 files, 0 warnings/errors), production build, and dev server check passed.

### Next Step
- **Day 7:** Implement `linearSearchSteps` and `binarySearchSteps` as pure functions and build the Searching visualizer view (with target value input and sorted-array check for Binary Search).

---

## Day 7: Linear Search & Binary Search

### Work Done
- Created `client/src/algorithms/searching/stepHelpers.js` (`createSearchStep`, `isSortedAscending`) and `client/src/algorithms/searching/index.js` (`SEARCHING_ALGORITHMS` registry).
- Implemented `linearSearchSteps` (`client/src/algorithms/searching/linearSearch.js`) and `binarySearchSteps` (`client/src/algorithms/searching/binarySearch.js`) as pure functions tracking `low`, `mid`, `high`, `checked`, `foundIndex`, and `comparisons`.
- Added unit tests in `client/src/algorithms/searching/linearSearch.test.js` and `client/src/algorithms/searching/binarySearch.test.js` (29/29 total tests passing across 7 suites).
- Built `client/src/components/SearchingArrayView.jsx` (array cells with index labels, `low`/`mid`/`high` tags, and found/not-found badge) and `client/src/components/SearchingVisualizer.jsx` (algorithm switcher, target input, randomize, and a one-click "Sort Array Ascending" guard when Binary Search receives unsorted input).
- Updated `client/src/components/ComplexityCard.jsx`, `client/src/data/algorithms.js`, and `client/src/components/MainStage.jsx` to support Searching algorithms.

### Concepts Learned
- **Preconditions in algorithms:** Binary Search relies on monotonicity (`arr[mid] < target` eliminates the left half). Validating `isSortedAscending(array)` both in the pure function and in the UI prevents silent wrong answers.
- **Pointer visualization:** Showing `low`, `mid`, and `high` badges directly beneath array cells clarifies how Binary Search shrinks the active window by half every step (`O(log n)`).
- **Flexible UI components:** Generalizing `ComplexityCard` with an optional `requirementLabel`/`requirement` field kept one card component working for both Sorting and Searching.

### Problems & Solutions
- None; all 29 tests, `oxlint` (33 files, 0 warnings/errors), production build, and dev server check passed.

### Next Step
- **Day 8 (Phase 4):** Implement pure step generators for Stack (`push`, `pop`, `peek`) and Queue (`enqueue`, `dequeue`, `front`) and build their visualizers.

---

## Day 8: Stack & Queue Visualizers

### Work Done
- Created `client/src/algorithms/linear/stepHelpers.js`, `stack.js` (`stackOperationSteps`, `stackSequenceSteps`), and `queue.js` (`queueOperationSteps`, `queueSequenceSteps`).
- Added unit tests in `client/src/algorithms/linear/stack.test.js` and `client/src/algorithms/linear/queue.test.js` (37/37 total tests passing across 9 suites).
- Added an optional `{ autoPlay }` setting to `client/src/hooks/useStepPlayer.js` so single operations and demo sequences animate immediately when triggered.
- Built `client/src/components/StackQueueView.jsx` (vertical Stack with `TOP`/`Bottom` labels, horizontal Queue with `Front`/`Rear` labels) and `client/src/components/StackQueueVisualizer.jsx` (Push/Pop/Peek, Enqueue/Dequeue/Front, Run Demo, Clear, Reset, and Recent Operations log).
- Added complexity metadata for Stack and Queue in `client/src/data/algorithms.js` and wired both into `client/src/components/MainStage.jsx`.

### Concepts Learned
- **LIFO vs. FIFO:** A Stack always inserts and removes from the same end (`Top`), while a Queue inserts at `Rear` and removes from `Front`.
- **Underflow handling:** Explicitly returning an `'error'` step state keeps empty `pop()`/`peek()`/`dequeue()`/`front()` attempts informative instead of failing silently.
- **Resetting component state with `key`:** Passing `key={algorithm.id}` to `StackQueueVisualizer` cleanly resets local Stack/Queue state when switching between the two modes without extra `useEffect` logic.

### Problems & Solutions
- None; all 37 unit tests, `oxlint` (40 files, 0 warnings/errors), production build, and dev server check passed cleanly.

### Next Step
- **Day 9:** Implement pure step generators for a Singly Linked List (`insertHead`, `insertTail`, `deleteValue`, `search`) and render nodes connected by pointer arrows.

---

## Day 9: Singly Linked List Visualizer

### Work Done
- Created `client/src/algorithms/linear/linkedList.js` with pure step generators `linkedListOperationSteps` (`insertHead`, `insertTail`, `deleteValue`, `search`) and `linkedListSequenceSteps`.
- Added 5 unit tests in `client/src/algorithms/linear/linkedList.test.js` covering head insertion, tail traversal, head/middle/missing deletions, sequential search, and sequence playback (42/42 total tests passing across 10 suites).
- Built `client/src/components/LinkedListView.jsx` (rendering `[ value | next ] -> ... -> null`, `Head`/`Tail` labels, and active pointer tags `curr`, `new`, `found`, `delete`) and `client/src/components/LinkedListVisualizer.jsx`.
- Added Linked List complexity metadata in `client/src/data/algorithms.js` and wired `LinkedListVisualizer` into `client/src/components/MainStage.jsx`.

### Concepts Learned
- **Pointer traversal vs. index access:** Unlike arrays, reaching the tail or middle of a Singly Linked List requires following `next` pointers one node at a time (`O(n)`).
- **`O(1)` head insertion:** Prepending a new node only creates the node and points its `next` at the old `head`—no shifting or traversal needed.
- **Re-linking on deletion:** Deleting a node updates `head = head.next` (for head) or `prev.next = curr.next` (for middle/tail) while preserving the rest of the chain.

### Problems & Solutions
- None; all 42 unit tests, `oxlint` (44 files, 0 warnings/errors), production build, and dev server check passed cleanly.

### Next Step
- **Day 10 (Phase 5):** Implement pure step generators for Binary Search Tree (`insert`, `search`, `inorder`, `preorder`, `postorder`) and build a clean SVG tree visualizer.

---

## Day 10: Binary Search Tree (BST) & SVG Renderer

### Work Done
- Created `client/src/algorithms/trees/bst.js` with pure `bstOperationSteps` (`insert`, `search`, `traverse` for `inorder`, `preorder`, `postorder`), `buildBstFromValues`, `cloneTree`, and `computeTreeLayout`.
- Added 5 unit tests in `client/src/algorithms/trees/bst.test.js` covering insert, duplicate guard, search, all three traversals, and non-overlapping SVG coordinates (47/47 total tests passing across 11 suites).
- Built `client/src/components/BstSvgView.jsx` (scalable SVG edges and circles in calm solid colors plus traversal output chips) and `client/src/components/BstVisualizer.jsx` (Insert, Search, Inorder/Preorder/Postorder, Clear, Reset, and PlaybackControls).
- Added BST complexity metadata in `client/src/data/algorithms.js` and wired `BstVisualizer` into `client/src/components/MainStage.jsx`.

### Concepts Learned
- **Inorder x-rank tree layout:** Assigning each node's horizontal position by its inorder rank guarantees zero overlapping nodes in any BST and visually mirrors `left < node < right`.
- **Recursive tree cloning:** `cloneTree` produces independent immutable snapshots so inserting into the BST never mutates previous steps.
- **DFS tree traversal orders:** Changing only when `visitNode` runs relative to `walk(left)` and `walk(right)` produces Preorder (root first), Inorder (sorted ascending), or Postorder (children before parent).

### Problems & Solutions
- None; all 47 unit tests, `oxlint` (48 files, 0 warnings/errors), production build, and dev server check passed cleanly.

### Next Step
- **Day 11:** Implement `bfsSteps` and `dfsSteps` as pure functions on an adjacency-list graph and build an SVG graph visualizer showing visited nodes alongside live Queue/Stack state.

---

## Day 11: Graph BFS & DFS

### Work Done
- Created `client/src/algorithms/graphs/graphData.js` with two preset graphs (`GRAPH_PRESETS`), `buildAdjacencyList`, and pure edge helpers (`addUndirectedEdge`, `removeUndirectedEdge`).
- Implemented pure `bfsSteps` (Queue-driven) and `dfsSteps` (Stack-driven) in `client/src/algorithms/graphs/traversal.js`.
- Added 4 unit tests in `client/src/algorithms/graphs/traversal.test.js` covering adjacency lists, edge editing, BFS level-order, DFS depth-first order, disconnected nodes, and invalid start guards (51/51 total tests passing across 12 suites).
- Built `client/src/components/GraphSvgView.jsx` (SVG nodes/edges with calm solid states, live Queue/Stack chips, Visited Order, and Adjacency List) and `client/src/components/GraphVisualizer.jsx` (BFS/DFS switcher, preset & start node selectors, add/remove edge editor, and PlaybackControls).
- Added complexity metadata in `client/src/data/algorithms.js` and wired `GraphVisualizer` into `client/src/components/MainStage.jsx`.

### Concepts Learned
- **BFS vs. DFS via frontier structure:** Swapping a FIFO **Queue** for a LIFO **Stack** turns level-by-level breadth-first exploration into deep path-first exploration.
- **When to mark visited:** BFS marks neighbors visited as soon as they are enqueued (preventing duplicate queue entries), while iterative stack DFS marks nodes visited when popped and skips stale duplicates.
- **Adjacency list representation:** Storing `node -> sorted neighbors[]` keeps traversal deterministic and matches `O(V + E)` graph time complexity.

### Problems & Solutions
- None; all 51 unit tests, `oxlint` (53 files, 0 warnings/errors), production build, and dev server check passed cleanly.

### Next Step
- **Day 12 (Phase 6):** Scaffold `/server` with Express, `cors`, `dotenv`, `.env.example`, and a `GET /api/health` endpoint while keeping `.env` git-ignored.

---

## Day 12: Express Server Setup & Environment Config

### Work Done
- Created `server/package.json` (`type: "module"`) and installed `express`, `cors`, `dotenv`, and `nodemon` (dev).
- Created `server/.env.example` (template with `PORT`, `CLIENT_ORIGIN`, `MONGODB_URI`, `JWT_SECRET`) and local `server/.env` (verified git-ignored via `.gitignore`).
- Built `server/src/app.js` (`createApp()` with `cors`, `express.json()`, `GET /api/health`, 404 handler, and global error middleware) and `server/src/index.js` (loads `dotenv` and starts listening).
- Verified `GET http://localhost:5000/api/health` returns `HTTP 200` with `{ status: "ok", service: "dsa-visualizer-api", timestamp }`.

### Concepts Learned
- **Separating `app.js` and `index.js`:** Exporting `createApp()` separately from `app.listen()` lets tests import the Express app directly without opening a live network port.
- **CORS (`origin: CLIENT_ORIGIN`):** Explicitly allowing `http://localhost:5173` lets our Vite React frontend call the Express API safely across different local ports.
- **`.env` vs `.env.example`:** Real secrets live only in `.env` (git-ignored), while `.env.example` is committed to show teammates which environment variables the server expects.

### Problems & Solutions
- None; verified with `git check-ignore -v server/.env` that secrets remain excluded from Git.

### Next Step
- **Day 13:** Connect Mongoose to MongoDB (`server/src/config/db.js`) and define the `User`, `SavedInput`, and `Progress` Mongoose models.

---

## Day 13: MongoDB Connection & Mongoose Models

### Work Done
- Installed `mongoose` in `/server` and created `server/src/config/db.js` (`connectDatabase` with a 5-second server-selection timeout and `getDatabaseStatus`).
- Defined three Mongoose models: `server/src/models/User.js`, `server/src/models/SavedInput.js`, and `server/src/models/Progress.js`.
- Wired `connectDatabase()` into `server/src/index.js` (loading `server/.env` explicitly via `import.meta.url`) and added `database` status to `GET /api/health` in `server/src/app.js`.
- Added schema validation unit tests in `server/src/models/models.test.js` (3/3 tests passing with zero warnings).

### Concepts Learned
- **`select: false` on `passwordHash`:** Prevents Mongoose queries from returning hashed passwords unless explicitly requested with `.select('+passwordHash')` during login.
- **Compound unique index (`{ user: 1, algorithmId: 1 }`):** Guarantees at the database level that each user has at most one progress entry per algorithm.
- **Relative `.env` path with `import.meta.url`:** Loading `new URL('../.env', import.meta.url)` ensures `server/.env` is found regardless of whether `node` is launched from the repo root or `/server`.

### Problems & Solutions
- `dotenv.config()` missed `server/.env` when run from the repo root; fixed by resolving `../.env` relative to `server/src/index.js`.
- Mongoose 9 deprecated `validateSync()`; updated tests to use `await doc.validate()`.
- Verified clean startup error handling (`Failed to start server: connect ECONNREFUSED 127.0.0.1:27017`) when no local MongoDB server is running; ready for a local MongoDB service or MongoDB Atlas URI in `server/.env`.

### Next Step
- **Day 14 (Phase 7):** Implement password hashing with `bcryptjs`, JWT signing/verification middleware, and `/api/auth/register`, `/api/auth/login`, and `/api/auth/me` routes.

---

## Day 14: Backend Auth (Register, Login, JWT & bcrypt)

### Work Done
- Installed `bcryptjs` and `jsonwebtoken` in `/server`.
- Created `server/src/utils/jwt.js` (`signToken` with 7-day expiry and `verifyToken` reading `JWT_SECRET` from environment variables).
- Created `server/src/middleware/authMiddleware.js` (`requireAuth`) to validate `Authorization: Bearer <token>` headers and attach `req.userId`.
- Built `server/src/routes/authRoutes.js` (`POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`) with input validation, bcrypt password hashing (`SALT_ROUNDS = 10`), and user sanitization (`{ id, name, email }`), and mounted `/api/auth` in `server/src/app.js`.
- Added HTTP integration tests in `server/src/routes/authRoutes.test.js` (6/6 server tests passing).

### Concepts Learned
- **Password hashing vs. encryption:** `bcrypt` is one-way hashing with a built-in random salt—during login we re-hash the candidate password with `bcrypt.compare()` rather than decrypting anything.
- **Stateless JWT auth:** Once signed with `JWT_SECRET`, the token carries the user's `sub` (`_id`) so `requireAuth` can verify requests without hitting a session store.
- **Same generic login error (`Invalid email or password`):** Returning the same `401` message for unknown emails and wrong passwords prevents leaking which emails have accounts.

### Problems & Solutions
- None; all 6 server tests (models + HTTP auth endpoints) and client lint checks passed cleanly.

### Next Step
- **Day 15:** Build the frontend `AuthContext`, API client helper, and clean Login / Sign Up UI in `/client`, keeping all visualizers 100% accessible without logging in.

---

## Day 15: Frontend Auth UI & Auth Context

### Work Done
- Created `client/.env.example` (`VITE_API_URL=http://localhost:5000/api`) and `client/src/api/client.js` (`apiRequest` helper attaching `Authorization: Bearer <token>` and handling offline/HTTP errors cleanly).
- Created `client/src/context/AuthContext.js`, `client/src/context/AuthProvider.jsx`, and `client/src/hooks/useAuth.js` to persist JWTs in `localStorage`, restore sessions via `GET /api/auth/me`, and expose `login`, `register`, and `logout`.
- Built `client/src/components/AuthModal.jsx` (calm Light/Dark modal switching between Log in and Sign up with Escape/backdrop close and inline validation).
- Updated `client/src/components/Navbar.jsx`, `client/src/main.jsx`, and `client/src/App.jsx` so guests can use every visualizer freely while signed-in users see their name and `Log out`.

### Concepts Learned
- **Session restoration on mount:** On page reload, `AuthProvider` reads the stored JWT and checks `/api/auth/me`; if the server returns `401`, it clears the stale token without breaking guest access.
- **Fast Refresh clean exports:** Separating `AuthContext` (`AuthContext.js`), `AuthProvider` (`AuthProvider.jsx`), and `useAuth` (`useAuth.js`) keeps `oxlint`'s `react/only-export-components` rule happy.
- **Non-blocking authentication:** Keeping auth behind navbar buttons and a modal ensures learners never hit a login wall before trying algorithms.

### Problems & Solutions
- None; all 57 unit/API tests, `oxlint` (58 files, 0 warnings/errors), production build, and dev server check passed cleanly.

### Next Step
- **Day 16 (Phase 8):** Build `/api/inputs` CRUD endpoints (`GET`, `POST`, `DELETE`) on the backend and wire "Save Current Input" and "Saved Inputs" into the frontend visualizers.

---

## Day 16: Saved Custom Inputs (API + UI)

### Work Done
- Built `server/src/routes/inputRoutes.js` (`GET /api/inputs`, `POST /api/inputs`, `DELETE /api/inputs/:id`) protected by `requireAuth` and mounted `/api/inputs` in `server/src/app.js`.
- Added HTTP integration tests in `server/src/routes/inputRoutes.test.js` verifying auth enforcement, validation, filtering by `algorithmId`, and ownership isolation on delete (59/59 total tests passing across 15 suites).
- Built `client/src/components/SavedInputsPanel.jsx` (shows a non-blocking "Log in to save" bar for guests, and Save/Load/Delete controls for logged-in users).
- Integrated `SavedInputsPanel` into all 6 visualizers (`SortingVisualizer`, `SearchingVisualizer`, `StackQueueVisualizer`, `LinkedListVisualizer`, `BstVisualizer`, `GraphVisualizer`) via `App.jsx` and `MainStage.jsx`.

### Concepts Learned
- **Resource ownership (`{ _id, user: req.userId }`):** Querying by both document ID and authenticated `req.userId` guarantees a user can never delete someone else's saved input even if they guess its ID.
- **Deriving loading state from `loadedKey !== queryKey`:** Avoids calling `setState` synchronously inside `useEffect` when refetching on `algorithmId` changes.
- **Preserving BST shape with preorder serialization:** Saving BST values in preorder lets `buildBstFromValues(values)` reconstruct the exact same tree topology on reload.

### Problems & Solutions
- None; all 59 tests, `oxlint` (59 files, 0 warnings/errors), production build, and dev server check passed cleanly.

### Next Step
- **Day 17:** Build `/api/progress` routes (`GET /api/progress`, `POST /api/progress`) and add "Mark as Learned" toggles + a Progress summary bar/view in `/client`.

---

## Day 17: Progress Tracking (API + UI)

### Work Done
- Built `server/src/routes/progressRoutes.js` (`GET /api/progress` and `POST /api/progress` with upsert/toggle semantics) protected by `requireAuth` and mounted `/api/progress` in `server/src/app.js`.
- Added HTTP integration tests in `server/src/routes/progressRoutes.test.js` covering auth, validation, toggling `completed` true/false, and per-user isolation (61/61 total tests passing across 16 suites).
- Created `client/src/hooks/useProgress.js` and `TOTAL_ALGORITHM_COUNT` in `client/src/data/algorithms.js`.
- Updated `client/src/components/Sidebar.jsx` with a calm solid-color learning progress bar (`X/12`) and `"Done"` badges, `client/src/components/MainStage.jsx` with `"Mark as Learned"` / `"Learned"` (or `"Log in to track progress"` for guests), and `client/src/App.jsx` to wire them together.

### Concepts Learned
- **Idempotent upserts (`findOneAndUpdate(..., { upsert: true })`):** Updating or inserting by `{ user, algorithmId }` ensures toggling a topic multiple times never creates duplicate database rows.
- **Accessible progress indicators:** Adding `role="progressbar"`, `aria-valuenow`, `aria-valuemin`, and `aria-valuemax` makes visual progress readable to screen readers.
- **Computed totals:** Deriving `TOTAL_ALGORITHM_COUNT` directly from `ALGORITHM_CATEGORIES` keeps the progress bar accurate automatically if topics are added later.

### Problems & Solutions
- Used `returnDocument: 'after'` instead of `new: true` in Mongoose `findOneAndUpdate` to stay aligned with Mongoose 9 best practices.

### Next Step
- **Day 18 (Phase 9):** Add npm test scripts across `/client` and `/server`, expand edge-case unit/integration tests (including `/api/health` and 404/error handling), and fix any edge cases found.

---

## Day 18: Unit & API Testing

### Work Done
- Added `"test"` npm scripts to `client/package.json` (`node --test src/algorithms/**/*.test.js`) and `server/package.json` (`node --test src/**/*.test.js`).
- Hardened the global error middleware in `server/src/app.js` to map malformed JSON (`entity.parse.failed` -> `400`), Mongoose `CastError` (`400 Invalid resource ID`), and MongoDB duplicate key error `11000` (`409`).
- Created `server/src/app.test.js` testing `GET /api/health`, `404` responses, malformed JSON handling, and `CastError` mapping.
- Created `client/src/algorithms/sorting/sortingInvariants.test.js` (testing all 5 sorting algorithms across 6 edge inputs) and `client/src/algorithms/edgeCases.test.js` (Binary Search bounds/duplicates, skewed BST, cyclic Graph BFS/DFS).
- Verified `npm --prefix client test` (84/84 passed), `npm --prefix server test` (14/14 passed), `npm --prefix client run lint`, `npm --prefix client run build`, and the Vite dev server.

### Concepts Learned
- **Cross-algorithm invariant testing:** Looping one set of edge cases across every entry in `SORTING_ALGORITHMS` catches inconsistencies in length, immutability, or final order with minimal code.
- **Mapping database errors to HTTP status codes:** Catching `CastError` (`400`) and `11000` (`409`) in one central Express error middleware prevents raw `500` errors from leaking to clients.

### Problems & Solutions
- Without explicit `CastError` handling, passing an invalid ID to `DELETE /api/inputs/:id` against MongoDB would return `500`; handled cleanly in `server/src/app.js` and verified with a unit test.

### Next Step
- **Day 19:** Perform a UI polish, responsiveness, keyboard-focus, and accessibility pass across Light and Dark themes.

---

## Day 19: UI Polish, Responsiveness & Accessibility

### Work Done
- Added consistent `:focus-visible` keyboard outlines across buttons, links, inputs, and selects in `client/src/index.css`.
- Added a `"Skip to visualizer"` accessibility link in `client/src/App.jsx` targeting `id="main-content"` in `client/src/components/MainStage.jsx`.
- Polished narrow-screen header spacing in `client/src/components/Navbar.jsx` and added a page `<meta name="description">` in `client/index.html`.
- Added `Escape` close support and `invisible` offscreen hiding (`invisible md:visible`) on the mobile drawer in `client/src/components/Sidebar.jsx` so closed links stay out of Tab order.
- Added keyboard playback shortcuts (`Space` for Play/Pause, `ArrowLeft`/`ArrowRight` for Step Back/Forward, ignored inside inputs/selects/dialogs) to `client/src/components/PlaybackControls.jsx`.

### Concepts Learned
- **`:focus-visible` vs `:focus`:** Shows crisp keyboard focus rings for Tab users without leaving distracting outlines after mouse clicks.
- **`invisible` on offscreen drawers:** Applying `invisible` (CSS `visibility: hidden`) alongside `-translate-x-full` prevents keyboard users from tabbing into hidden mobile menu links.
- **Guarded global shortcuts:** Checking `event.target.tagName` and open `[role="dialog"]` modals ensures `Space` and arrow keys never interfere with typing in forms.

### Problems & Solutions
- None; all 84 client tests, 14 server tests, `oxlint` (62 files, 0 warnings/errors), production build, and dev server check passed cleanly.

### Next Step
- **Day 20 (Final Day):** Add root documentation (`README.md`) with setup, environment, test, and deployment instructions, plus production build/preview verification.

---

## Day 20: Deployment Prep & Final Documentation

### Work Done
- Created root `package.json` with unified scripts (`dev:client`, `dev:server`, `build`, `start:server`, `lint`, `test:client`, `test:server`, `test`).
- Updated `server/src/app.js` to support comma-separated `CLIENT_ORIGIN` values for flexible local and production CORS configuration.
- Wrote `README.md` documenting project architecture, all 12 visualizers, `.env` templates, local setup, testing commands, and step-by-step deployment instructions (MongoDB Atlas, Render/Railway, Vercel/Netlify).
- Verified `npm test` (84 client tests + 14 server tests = 98/98 passing), `npm run lint` (0 warnings, 0 errors), `npm run build`, `vite preview` (`HTTP 200`), and `.gitignore` secret exclusion.

### Concepts Learned
- **Production static bundle vs. dev server:** `vite build` compiles React and Tailwind into static assets under `client/dist/`, which can be served locally with `vite preview` or hosted on any static CDN.
- **Environment separation:** Keeping `VITE_API_URL` and `CLIENT_ORIGIN` configurable via environment variables lets the exact same codebase run locally and in production without code changes.
- **Pure-step architecture payoff:** Keeping all 12 algorithms as pure functions made testing 84 frontend cases fast, deterministic, and independent of React rendering.

### Problems & Solutions
- None; all 98 tests, lint, production build, preview server, and `.env` ignore checks passed cleanly.

### Next Step
- **Project Complete!** Deploy `/server` and `/client` with MongoDB Atlas whenever ready, or build new visualizers (like Dijkstra's shortest path or Heap Sort) on top of the existing pure-step architecture.

---

## Day 21: Fix `BUG-02` — Dark Mode Teal Contrast

### Work Done
- Replaced `dark:bg-teal-600` (`#009689`, `3.66:1` against `#ffffff`) and `dark:hover:bg-teal-500` on white-text buttons and badges with `dark:bg-teal-700` (`>= 5.3:1`) and `dark:hover:bg-teal-800` across 11 components (`AuthModal.jsx`, `BstVisualizer.jsx`, `GraphVisualizer.jsx`, `LinkedListVisualizer.jsx`, `MainStage.jsx`, `Navbar.jsx`, `PlaybackControls.jsx`, `SavedInputsPanel.jsx`, `SearchingVisualizer.jsx`, `SortingVisualizer.jsx`, `StackQueueVisualizer.jsx`).
- Added a `BUG-02` regression test in `client/qa-tests/ui-and-playback.qa.test.jsx` asserting white-text controls never use `dark:bg-teal-600` or `dark:hover:bg-teal-500`, and added a hover-state contrast check in `e2e/fullstack.qa.spec.mjs`.
- Verified `npm --prefix client test` (84/84), `npm --prefix client run lint`, `npm --prefix client run build`, and Playwright `UI-01` (`@axe-core/playwright` Light + Dark resting + Dark hover all passed with 0 violations).

### Concepts Learned
- **WCAG 2 AA Contrast (`>= 4.5:1`) for Dark Mode:** Mid-tone brand colors like `teal-600` (`#009689`) pass neither with white text (`3.66:1`) nor easily on hover if lightened to `teal-500`; darkening to `teal-700` / `teal-800` keeps white text crisp in both resting and hover states.

### Problems & Solutions
- None in code; browser-subagent connection to user Chrome required Chrome remote debugging (`chrome://inspect/#remote-debugging`), while Playwright Chromium + `@axe-core/playwright` verified the live page directly and the Vite dev server is running on `http://localhost:5174/` for manual inspection.

### Next Step
- **Day 22:** Fix `BUG-01` (`AuthModal` form `noValidate` + `/^\S+@\S+\.\S+$/` email validation) + regression test.

---

## Day 22: Fix `BUG-01` — `AuthModal` Inline Validation

### Work Done
- Added `noValidate` to `<form>` in `client/src/components/AuthModal.jsx` so native HTML5 `<input type="email">` validation no longer blocks React's `handleSubmit`.
- Replaced `!trimmedEmail.includes('@')` with `EMAIL_REGEX = /^\S+@\S+\.\S+$/` in `AuthModal.jsx` to match `server/src/routes/authRoutes.js`.
- Expanded regression tests in `client/qa-tests/ui-and-playback.qa.test.jsx` (`bad-email`, `user@`, and simultaneous invalid Name + Email) and added a browser check in `e2e/fullstack.qa.spec.mjs` (`E2E-02`).
- Verified Vitest RTL (`9/9` passed), `npm --prefix client test` (`84/84` passed), `npm --prefix client run lint`, `npm --prefix client run build`, and Playwright `E2E-02` (`1/1` passed).

### Concepts Learned
- **Native HTML5 validation vs. `noValidate`:** Keeping `type="email"` gives mobile users an `@` keyboard, while adding `noValidate` on `<form>` lets our custom React validation display consistent, accessible inline errors across all browsers.
- **Matching client & server validation rules:** Aligning the client email regex with the backend regex avoids unnecessary round-trips for malformed inputs like `"user@"`.

### Problems & Solutions
- None; all tests and live HMR on `http://localhost:5174/` passed cleanly.

### Next Step
- **Day 23:** Fix `BUG-03` (Mobile toggle WCAG 2.5.3 `label-content-name-mismatch` in `Navbar.jsx`) + regression test.

---

## Day 23: Fix `BUG-03` — Mobile Toggle WCAG 2.5.3 Label in Name

### Work Done
- Updated `aria-label` on the mobile navigation button in `client/src/components/Navbar.jsx` to `{isSidebarOpen ? 'Close topics' : 'Topics menu'}` so the accessible name always contains the visible text (`Topics` / `Close`).
- Added a `BUG-03` regression test in `client/qa-tests/ui-and-playback.qa.test.jsx` verifying both open and closed states keep the visible label text inside `aria-label`, and updated the toggle selector in `e2e/fullstack.qa.spec.mjs`.
- Verified Vitest RTL (`10/10` passed), `npm --prefix client test` (`84/84` passed), `npm --prefix client run lint`, `npm --prefix client run build`, and Playwright `UI-02, UI-03` (`1/1` passed with `0` `@axe-core/playwright` violations on desktop, modal, and mobile `375x812`).

### Concepts Learned
- **WCAG 2.5.3 (Label in Name):** When a button displays visible text and also sets `aria-label`, speech-input users say the visible label—so `aria-label` must start with or contain the visible text (`Topics` / `Close`).

### Problems & Solutions
- None; HMR updated `Navbar.jsx` cleanly on `http://localhost:5174/`.

### Next Step
- **Day 24:** Fix `BUG-05` (Light-to-Dark reload flash via a pre-paint inline script in `client/index.html`) + regression test.

---

## Day 24: Fix `BUG-05` — Pre-Paint Dark Theme Initialization

### Work Done
- Added a small synchronous inline `<script>` inside `<head>` in `client/index.html` to read `localStorage.getItem('dsa-visualizer-theme')` (wrapped in `try/catch`) and add `'dark'` to `document.documentElement.classList` before `<body>` parses or React mounts.
- Added a `BUG-05` unit regression test in `client/qa-tests/ui-and-playback.qa.test.jsx` verifying the `<head>` inline script applies/removes `.dark` synchronously before React renders.
- Expanded `UI-01` in `e2e/fullstack.qa.spec.mjs` to intercept `**/src/main.jsx*` on reload and confirm `document.documentElement.classList.contains('dark')` is already `true` in the real browser before React loads.
- Verified Vitest RTL (`11/11` passed), `npm --prefix client test` (`84/84` passed), `npm --prefix client run lint` (`0` warnings/errors on `66` files), `npm --prefix client run build` (`645ms`), and Playwright `UI-01` (`1/1` passed with `0` `@axe-core/playwright` violations).

### Concepts Learned
- **Blocking `<head>` script vs. `type="module"` defer timing:** ES module scripts (`<script type="module" src="/src/main.jsx">`) and React `useEffect` run *after* initial HTML parsing/painting, causing a flash of unstyled/wrong theme (FOUC). A synchronous inline `<script>` in `<head>` runs before the browser paints `<body>`.
- **Safe storage access:** Wrapping `localStorage.getItem(...)` in `try/catch` prevents strict privacy settings or sandboxed environments from throwing before the app boots.

### Problems & Solutions
- None; Vite HMR/serving picks up `client/index.html` automatically, and all automated and live browser checks passed cleanly.

### Next Step
- **Day 25:** Fix `BUG-07` (Queue `dequeue` `O(1)` vs `O(n)` alignment & explanation) and `BUG-06` (`npm audit` dev-dependency advisories in `/server`) + regression tests.

---

## Day 25: Fix `BUG-07` — Queue Complexity Accuracy (`O(n)` Array-Shift Dequeue)

### Work Done
- Kept `client/src/algorithms/linear/queue.js` as a clean linear array visualizer (adding a JSDoc note that `items.slice(1)` makes `dequeue` `O(n)` while `enqueue`/`front` stay `O(1)`, leaving true `O(1)` ring-pointer dequeue for Day 30's Circular Queue).
- Updated Queue metadata in `client/src/data/algorithms.js` (`average: 'O(n)'`, `worst: 'O(n)'`, `requirementLabel: 'Dequeue (Array)'`, `requirement: 'O(n) shift'`, plus an explicit `description`).
- Added an on-page implementation note in `client/src/components/StackQueueView.jsx` (Queue mode only) stating that shifting elements on `dequeue` is `O(n)` while `Enqueue` and `Front` stay `O(1)`.
- Added `BUG-07` regression checks in `client/qa-tests/algorithms.qa.test.js`, `client/qa-tests/ui-and-playback.qa.test.jsx`, and `e2e/fullstack.qa.spec.mjs` (`E2E-01`).

### Concepts Learned
- **ADT vs. Concrete Implementation Complexity:** While a Queue ADT can achieve `O(1)` dequeue using linked nodes or a circular buffer with head/tail indices, shifting elements in a plain JS array (`slice(1)` / `shift()`) takes `O(n)` time.
- **Why pure visual array snapshots clarify the trade-off:** Showing `O(n)` honestly here motivates why Circular Queue (Day 30) and Linked List exist.

### Problems & Solutions
- None; all unit, QA, lint, build, and Playwright tests passed cleanly.

### Next Step
- Fix `BUG-06` (`server` `npm audit` moderate advisories in `nodemon`/`minimatch`) + verification, then re-run the full QA suite and update `TEST_REPORT.md`.

---

## Day 25 (Part 2): Fix `BUG-06` — Remove Vulnerable `nodemon` in Favor of `node --watch`

### Work Done
- Replaced `"dev": "nodemon src/index.js"` with Node's built-in `"dev": "node --watch src/index.js"` in `server/package.json` (on Node `v24.14.0`).
- Ran `npm --prefix server uninstall nodemon` (removing `25` transitive packages including vulnerable `minimatch`) and updated `server/package-lock.json`.
- Verified `npm --prefix server audit` reports `found 0 vulnerabilities`.
- Added a `BUG-06` regression test in `server/qa-tests/api-and-security.qa.test.js` asserting `server/package.json` uses `node --watch` and neither `server/package.json` nor `server/package-lock.json` includes `nodemon`.

### Concepts Learned
- **Reducing dev-dependency attack surface:** Built-in runtime flags like `node --watch` eliminate entire trees of third-party file-watching/glob dependencies (`nodemon` -> `chokidar`/`minimatch`) while keeping automatic restarts on save.

### Problems & Solutions
- None; `npm --prefix server test`, Vitest `qa-tests/api-and-security.qa.test.js`, and `npm --prefix server audit` (`0 vulnerabilities`) all passed.

### Next Step
- **Day 26:** Re-run the full QA suite (Vitest client + server, `node --test` suites, Playwright E2E + `@axe-core/playwright` including Dark Mobile and Dark `AuthModal` scans) and update `TEST_REPORT.md`.

---

## Day 26: Full QA Re-Run & Updated `TEST_REPORT.md`

### Work Done
- Added the two previously untested accessibility checks (`axeDarkMobile` at `375x812` and `axeModalDark` on `AuthModal`) to `e2e/fullstack.qa.spec.mjs` (`UI-02, UI-03`).
- Executed every automated suite after fixing `BUG-01`, `BUG-02`, `BUG-03`, `BUG-05`, `BUG-06`, and `BUG-07`:
  - `npm --prefix client test` (`84/84` passed) & `npm --prefix server test` (`14/14` passed)
  - `npm --prefix client run lint` (`0` warnings/errors on `66` files) & `npm --prefix client run build` (`220ms`)
  - Client Vitest QA + V8 coverage (`36/36` passed; `64.08%` Stmts / `65.49%` Lines)
  - Server Vitest QA + V8 coverage (`7/7` passed against `mongodb-memory-server`; `91.71%` Stmts / `100%` Funcs)
  - Full Playwright + `@axe-core/playwright` (`5/5` passed in `23.9s` with `0` violations across Light/Dark Desktop, Hover, Mobile, and `AuthModal`)
  - Secrets check (`git ls-files "*env*"` shows only `.env.example` files) and `npm audit` (`0` vulnerabilities in both `/client` and `/server`)
- Updated `TEST_REPORT.md` with fresh metrics, coverage tables, complexity verification, and bug statuses (`146/146` passing).

### Concepts Learned
- **Transition-settling during automated contrast checks:** Waiting `250ms` after toggling themes lets CSS `transition-colors` (`150ms`) finish interpolating before `@axe-core/playwright` samples computed colors, avoiding false-positive mid-fade contrast readings.

### Problems & Solutions
- Initially, `axeDarkMobile` caught an intermediate `#4d5c71` on `#cdd1d7` (`4.44:1`) right as Tailwind's `150ms` `transition-colors` was fading between Light and Dark classes; adding `await page.waitForTimeout(250)` after toggling theme resolved the timing artifact and confirmed `0` real WCAG 2 AA violations.

### Next Step
- **Day 27 (Phase 11):** Upgrade `Sidebar.jsx` with a searchable, collapsible category menu while preserving progress indicators and keyboard accessibility.

---

## Day 27: Searchable, Collapsible Sidebar Menu

### Work Done
- Upgraded `client/src/components/Sidebar.jsx` with:
  - A live `"Search topics"` input (`#topic-search`) matching algorithm names, IDs, and category labels case-insensitively, plus a `"Clear"` button (`aria-label="Clear topic search"`) and a calm empty-filter card with `"Reset filter"`.
  - Collapsible category header buttons (`aria-expanded`, `aria-controls`, rotating chevron, item count), auto-expanding matching categories while searching so results are never hidden.
  - Preserved the progress bar, `"Done"` badges, `Escape` mobile drawer close, and `invisible` offscreen Tab-order hiding.
- Added RTL tests in `client/qa-tests/ui-and-playback.qa.test.jsx` (scoping inside `aside` via `within`) and browser E2E checks in `e2e/fullstack.qa.spec.mjs` (`UI-02, UI-03`).

### Concepts Learned
- **`aria-expanded` & `aria-controls` on accordion/category toggles:** Announces section open/closed state to screen readers while keeping Tab order clean.
- **Scoped assertions (`within(aside)`):** When multiple components display identical algorithm labels (Sidebar links + Sorting pills), scoping queries avoids ambiguous DOM matches.

### Problems & Solutions
- Scoping Sidebar test queries to `aside` resolved the collision with SortingVisualizer's `Quick Sort` pill button; all Vitest RTL (`13/13`), unit (`84/84`), `oxlint` (`0` warnings/errors), `vite build`, and Playwright `@axe-core/playwright` checks passed.

### Next Step
- **Day 28 (Phase 11):** Build the reusable `CodeTabs` component (C++, Java, Python tabs, calm solid-color syntax highlighting, Copy button, and active `codeLine` highlighting).

---

## Day 28: Reusable `CodeTabs` Component (C++, Java, Python)

### Work Done
- Created `client/src/utils/codeHighlight.js` — a pure, zero-dependency syntax tokenizer for C++, Java, and Python using calm solid-color Tailwind classes (`comment`, `string`, `number`, `keyword`, `type`, `plain`) meeting WCAG 2 AA contrast in both Light and Dark themes.
- Created `client/src/components/CodeTabs.jsx` — accessible `tablist`/`tabpanel` code viewer with `C++`, `Java`, and `Python` tabs, `ArrowLeft`/`ArrowRight` tab keyboard navigation, a `Copy` -> `Copied!` button, and per-language active line highlighting synced via `activeCodeLine`.
- Created `client/src/data/codeSnippets/index.js` with Bubble Sort C++/Java/Python snippets, added `codeLine` metadata to `client/src/algorithms/sorting/stepHelpers.js` and `bubbleSort.js`, and wired playback sync through `SortingVisualizer.jsx` and `MainStage.jsx` (`min-w-0` added on `<main>` so wide lines scroll cleanly inside `CodeTabs` on mobile).
- Verified `BUBBLE_SORT_SNIPPETS.java` (`javac` + `java` 21.0.11 -> `JAVA_PASS`) and `BUBBLE_SORT_SNIPPETS.python` (`C:\Users\annam\anaconda3\python.exe` -> `PYTHON_PASS`); noted `g++`/`clang++` is not installed locally in this Windows environment.
- Added RTL tests in `client/qa-tests/ui-and-playback.qa.test.jsx` and E2E + `@axe-core/playwright` checks in `e2e/fullstack.qa.spec.mjs`.

### Concepts Learned
- **CSS Flexbox `min-w-0` for horizontal code scrolling:** Flex items default to `min-width: auto`, which lets a wide `<pre>`/`overflow-x-auto` panel stretch `<main>` past mobile viewport width unless `<main>` sets `min-w-0`.
- **Keyboard event isolation (`stopPropagation`) on nested controls:** Preventing `ArrowLeft`/`ArrowRight` on `<CodeTabs>` tabs and the `tabIndex={0}` scrollable `tabpanel` from bubbling up to `window` stops global playback shortcuts from advancing steps while switching tabs or scrolling code.
- **Per-language `codeLine` maps:** Storing `{ cpp, java, python }` line numbers on algorithm steps lets one visual step highlight the exact corresponding line(s) across languages with different boilerplate/syntax lengths.

### Problems & Solutions
- Playwright caught two real UI/accessibility details right away: (1) `dark:text-slate-500` line numbers measured `4.23:1` in Dark Mode -> fixed to `text-slate-600 dark:text-slate-400`; (2) missing `min-w-0` on `<main>` + missing `tabIndex={0}` on the scrollable `tabpanel` triggered mobile overflow and `scrollable-region-focusable` -> fixed in `MainStage.jsx` and `CodeTabs.jsx`, and all suites (`84/84` unit, `14/14` Vitest RTL, `0` lint issues, Vite build, `3/3` Playwright + `@axe-core/playwright`) passed cleanly.

### Next Step
- **Day 29 (Phase 12 — Priority 1):** Implement **Array Operations** (`insert`, `delete`, `update`, `traverse`) pure step generator + UI + C++/Java/Python snippets + tests.

---

## Day 29: Priority 1 — Array Operations Visualizer

### Work Done
- Added `array-operations` (`Array Operations`) to `client/src/data/algorithms.js` with accurate `O(1)` access/update and `O(n)` insert/delete/traverse complexity metadata.
- Built `client/src/algorithms/linear/arrayOps.js` (`arrayOperationSteps`, `arraySequenceSteps`) emitting pure immutable snapshots for `insert` (element-by-element right shift), `delete` (element-by-element left shift), `update` (`O(1)` direct overwrite), and `traverse`, each mapped to `codeLine` across C++, Java, and Python.
- Created `client/src/algorithms/linear/arrayOps.test.js` covering shifts, `O(1)` 2-step update invariance (`n = 2` vs `n = 50`), traversal order, bounds/empty guards, and sequence chaining.
- Created `client/src/data/codeSnippets/arrayOps.js`, registered it in `client/src/data/codeSnippets/index.js`, and verified both Java (`javac`/`java` 21.0.11 -> `99 33 45 64 | JAVA_PASS`) and Python (`C:\Users\annam\anaconda3\python.exe` -> `99 33 45 64 | PYTHON_PASS`).
- Built `client/src/components/ArrayView.jsx` and `client/src/components/ArrayVisualizer.jsx` (custom array editor, bounds/number validation, playback controls, `SavedInputsPanel`, recent operations, and `CodeTabs` sync) and wired them into `client/src/components/MainStage.jsx`.
- Updated `e2e/fullstack.qa.spec.mjs` to import `TOTAL_ALGORITHM_COUNT` dynamically (so progress bar checks scale automatically from `0/12` to `0/13+`) and added Day 29 tests in `ui-and-playback.qa.test.jsx` and `E2E-01`.

### Concepts Learned
- **Why array insertion/deletion is `O(n)` while update is `O(1)`:** Contiguous index layout gives instant offset lookup for `update(idx, val)` (`2` steps at any array length), whereas inserting or deleting at an index shifts neighboring slots one by one.
- **Data-driven E2E assertions (`TOTAL_ALGORITHM_COUNT`):** Deriving expected counts from source metadata prevents progress-bar E2E tests from breaking every time a new topic joins the curriculum.

### Problems & Solutions
- Fixed ESM import extension (`./arrayOps.js`) in `client/src/data/codeSnippets/index.js` for Node compatibility and used `{ name: 'Insert', exact: true }` in Playwright so `Insert` doesn't match `Insertion Sort`; all `90/90` unit tests, `15/15` Vitest RTL tests, `0` lint issues, Vite build, and `5/5` Playwright suites passed.

### Next Step
- **Day 30 (Phase 12 — Priority 1):** Implement **Circular Queue** (`front`, `rear`, wrap-around indexing, full/empty guards, `O(1)` enqueue & dequeue) + UI + C++/Java/Python snippets + tests.

---

## Day 30: Priority 1 — Circular Queue Visualizer

### Work Done
- Added `circular-queue` (`Circular Queue`) to `client/src/data/algorithms.js` right after `queue` with `O(1)` best/average/worst time and `(idx + 1) % cap` wrap-around metadata (`TOTAL_ALGORITHM_COUNT` = `14`).
- Built `client/src/algorithms/linear/circularQueue.js` (`createCircularQueueState`, `circularQueueOperationSteps`, `circularQueueSequenceSteps`) implementing fixed-capacity modulo ring pointers (`front`, `rear`, `count`) for `O(1)` enqueue, dequeue, and front plus full/empty guards.
- Created `client/src/algorithms/linear/circularQueue.test.js` (`3` suites/tests) verifying modulo wrap-around, overflow/underflow guards, FIFO draining across boundary wraps, and immutability.
- Created `client/src/data/codeSnippets/circularQueue.js`, registered it in `client/src/data/codeSnippets/index.js`, and verified both Java (`javac`/`java` 21.0.11 -> `JAVA_CQ_PASS`) and Python (`C:\Users\annam\anaconda3\python.exe` -> `PYTHON_CQ_PASS`).
- Built `client/src/components/CircularQueueView.jsx` (SVG circular ring layout + side-by-side linear array slots showing `[idx]`, `F`/`R` indicators, and modulo formula) and `client/src/components/CircularQueueVisualizer.jsx` (capacity selector `4/5/6/8`, validated input, `Wrap-Around Demo`, `PlaybackControls`, `SavedInputsPanel`, `CodeTabs` sync) and wired them into `client/src/components/MainStage.jsx`.
- Added Day 30 checks to `client/qa-tests/ui-and-playback.qa.test.jsx` and `e2e/fullstack.qa.spec.mjs` (`E2E-01`).

### Concepts Learned
- **Eliminating `O(n)` shifts with `(idx + 1) % cap`:** Advancing `front` and `rear` around a fixed-size array modulo `capacity` turns every Queue operation (`enqueue`, `dequeue`, `front`) into true `O(1)`.
- **Using `count` alongside `front` and `rear`:** Explicitly tracking `count` removes ambiguity between the empty state (`count === 0`) and full state (`count === capacity`) when `(rear + 1) % cap === front` in both cases.

### Problems & Solutions
- None in code; `93/93` client unit tests, `16/16` Vitest RTL tests, `0` lint warnings/errors (`79` files), Vite build (`1.08s`), and `3/3` Playwright E2E checks (`E2E-01`, `E2E-02`, `UI-01`) passed cleanly.

### Next Step
- **Day 31 (Phase 12 — Priority 1):** Add verified C++, Java, and Python snippets + synced `codeLine` highlights for the remaining existing sorting algorithms (**Selection**, **Insertion**, **Merge**, and **Quick Sort**).

---

## Day 31: Code Tabs for Selection, Insertion, Merge & Quick Sort

### Work Done
- Organized all 5 sorting algorithm code references (`BUBBLE_SORT_SNIPPETS`, `SELECTION_SORT_SNIPPETS`, `INSERTION_SORT_SNIPPETS`, `MERGE_SORT_SNIPPETS`, `QUICK_SORT_SNIPPETS`) into `client/src/data/codeSnippets/sorting.js` and registered them in `client/src/data/codeSnippets/index.js`.
- Added per-language `codeLine` mappings (`{ cpp, java, python }`) to every comparison, minimum pick, shift, divide, merge write, partition swap, pivot fix, and completion step in `selectionSort.js`, `insertionSort.js`, `mergeSort.js`, and `quickSort.js`.
- Compiled and executed all 5 sorting implementations in Java (`javac`/`java` 21.0.11 -> `JAVA_ALL_5_SORTS_PASS`) and Python (`C:\Users\annam\anaconda3\python.exe` -> `PYTHON_ALL_5_SORTS_PASS`) across empty, 1-element, sorted, reversed, and duplicate/negative arrays.
- Added Day 31 RTL verification in `client/qa-tests/ui-and-playback.qa.test.jsx` (`17/17` passing) and updated `E2E-01` in `e2e/fullstack.qa.spec.mjs`.

### Concepts Learned
- **Multi-line active highlights for language differences:** Passing arrays like `java: [11, 12, 13]` in `SELECTION_LINES.swap` or `QUICK_LINES.swap` highlights multi-statement swaps cleanly in Java while C++ (`swap(...)`) and Python (`a, b = b, a`) highlight a single line.

### Problems & Solutions
- None; `93/93` client unit tests, `17/17` Vitest RTL tests, `0` lint warnings/errors (`80` files), Vite build (`267ms`), and `2/2` Playwright checks (`E2E-01`, `UI-01`) all passed cleanly.

### Next Step
- **Day 32 (Phase 12 — Priority 1):** Add verified C++, Java, and Python snippets + synced `codeLine` highlights to **Linear Search**, **Binary Search**, **Stack**, **Queue**, and **Linked List**.

---

## Day 32: Code Tabs for Searching, Stack, Queue & Linked List

### Work Done
- Created `client/src/data/codeSnippets/searching.js` (`LINEAR_SEARCH_SNIPPETS`, `BINARY_SEARCH_SNIPPETS`) and `client/src/data/codeSnippets/linear.js` (`STACK_SNIPPETS`, `QUEUE_SNIPPETS`, `LINKED_LIST_SNIPPETS`), and registered all 5 in `client/src/data/codeSnippets/index.js`.
- Added `codeLine` mappings (`{ cpp, java, python }`) to `linearSearch.js`, `binarySearch.js`, `stack.js`, `queue.js`, and `linkedList.js` (via `searching/stepHelpers.js` and `linear/stepHelpers.js`).
- Wired `onCodeLineChange` and `<CodeTabs key={\`code-\${algorithm.id}\`} ... />` across `SearchingVisualizer.jsx`, `StackQueueVisualizer.jsx`, `LinkedListVisualizer.jsx`, and `MainStage.jsx`.
- Compiled and executed all 5 snippets in Java (`javac`/`java` 21.0.11 -> `JAVA_ALL_5_SEARCH_LINEAR_PASS`) and Python (`C:\Users\annam\anaconda3\python.exe` -> `PYTHON_ALL_5_SEARCH_LINEAR_PASS`).
- Added Day 32 RTL assertions in `client/qa-tests/ui-and-playback.qa.test.jsx` (`18/18` passing) and E2E checks in `e2e/fullstack.qa.spec.mjs`.

### Concepts Learned
- **Unique sibling React keys (`key={\`code-\${algorithm.id}\`}`):** Using `key={algorithm.id}` on both `StackQueueVisualizer` and `CodeTabs` inside the same React Fragment triggered a duplicate-key warning; prefixing `CodeTabs`'s key cleanly separates their identities.
- **Exact text matching in E2E:** Adding `// O(n) shift` in Queue's snippet meant `getByText('O(n) shift')` matched both `ComplexityCard` and the code viewer; `{ exact: true }` keeps locators unambiguous.

### Problems & Solutions
- Fixed both the sibling React key warning in `MainStage.jsx` and the strict locator in `e2e/fullstack.qa.spec.mjs`; all `93/93` client unit tests, `18/18` Vitest RTL tests (zero warnings), `0` lint issues (`82` files), Vite build (`909ms`), and `2/2` Playwright suites (`36.1s`) passed.

### Next Step
- **Day 33 (Phase 12 — Priority 1):** Add verified C++, Java, and Python snippets + synced `codeLine` highlights to **Binary Search Tree (BST)** and **Graph (BFS & DFS)**.

---

## Day 33: Code Tabs for BST & Graph (BFS / DFS)

### Work Done
- Created `client/src/data/codeSnippets/treesAndGraphs.js` (`BST_SNIPPETS`, `GRAPH_TRAVERSAL_SNIPPETS`) and registered `'bst'` and `'graph-traversal'` in `client/src/data/codeSnippets/index.js` — completing `CodeTabs` coverage across all `14` current topics.
- Updated `client/src/utils/codeHighlight.js` with `deque`, `queue`, `stack`, `set`, `unordered_map`, `unordered_set`, `Deque`, and `Node` type highlighting.
- Added per-language `codeLine` tags (`{ cpp, java, python }`) to `client/src/algorithms/trees/bst.js` (`insert`, `search`, `preorder`, `inorder`, `postorder`) and `client/src/algorithms/graphs/traversal.js` (`bfsSteps`, `dfsSteps`).
- Wired `onCodeLineChange` and `<CodeTabs key={\`code-\${algorithm.id}\`} ... />` into `BstVisualizer.jsx`, `GraphVisualizer.jsx`, and `MainStage.jsx`.
- Compiled and executed both BST and Graph BFS/DFS implementations in Java (`javac`/`java` 21.0.11 -> `JAVA_BST_GRAPH_PASS`) and Python (`C:\Users\annam\anaconda3\python.exe` -> `PYTHON_BST_GRAPH_PASS`).
- Added Day 33 RTL (`19/19`) and Playwright (`E2E-01`) checks.

### Concepts Learned
- **Sharing one multi-method code viewer across modes:** Keeping both `bfs(...)` and iterative `dfs(...)` inside `GRAPH_TRAVERSAL_SNIPPETS` lets toggling **BFS (Queue)** vs **DFS (Stack)** inside `GraphVisualizer` immediately jump the highlighted line cleanly between Queue BFS and Stack DFS.

### Problems & Solutions
- None; `93/93` client unit tests, `19/19` Vitest RTL tests, `0` lint warnings/errors (`83` files), Vite build (`948ms`), and `2/2` Playwright suites (`23.5s`) passed cleanly.

### Next Step
- **Day 34 (Phase 12 — Priority 1):** Build **Binary Heap & Heap Sort** (`Min/Max Heap` insert/extract/heapify + `Heap Sort`) with pure step functions, UI, verified C++/Java/Python snippets, and tests.

---

## Day 34: Priority 1 — Binary Heap & Heap Sort

### Work Done
- Added `Heap Sort` (`heap-sort` under **Sorting**) and `Binary Heap` (`binary-heap` under **Trees & Graphs**) in `client/src/data/algorithms.js` (`TOTAL_ALGORITHM_COUNT` = `16`).
- Built `client/src/algorithms/sorting/heapSort.js` (in-place Max-Heap construction + extraction with `codeLine` annotations) and registered it in `client/src/algorithms/sorting/index.js`, gaining automatic edge-case (`n = 200`) and 100-random differential testing alongside existing sorting algorithms.
- Built `client/src/algorithms/trees/heap.js` (`buildHeapArray`, `heapOperationSteps`, `computeHeapTreeLayout`) and `client/src/algorithms/trees/heap.test.js` (`3` suites) supporting both **Min Heap** and **Max Heap** (`insert`, `extract`, Floyd's `O(n)` bottom-up `build`).
- Built `client/src/components/HeapView.jsx` (dual complete-tree SVG + underlying `[0..n-1]` array readout showing parent/child index math) and `client/src/components/HeapVisualizer.jsx`, and wired them into `MainStage.jsx`.
- Added `HEAP_SORT_SNIPPETS` (`sorting.js`) and `BINARY_HEAP_SNIPPETS` (`treesAndGraphs.js`), registered both in `codeSnippets/index.js`, and compiled/executed them in Java (`javac`/`java` 21.0.11 -> `JAVA_HEAP_PASS`) and Python (`C:\Users\annam\anaconda3\python.exe` -> `PYTHON_HEAP_PASS`).
- Added Day 34 RTL & Playwright checks in `client/qa-tests/ui-and-playback.qa.test.jsx` and `e2e/fullstack.qa.spec.mjs`.

### Concepts Learned
- **Why Heap Sort builds a Max-Heap to sort ascending:** Repeatedly extracting the maximum element at index `0` and swapping it into `arr[end]` sorts the array in-place in `O(1)` extra space and `O(n log n)` worst-case time.
- **Floyd's `O(n)` bottom-up `buildHeap` vs. repeated `insert`:** Sifting down from `Math.floor(n / 2) - 1` down to `0` skips all leaves (half the tree) and bounds total swaps to `O(n)` instead of `O(n log n)`.

### Problems & Solutions
- Caught missing `codeLine` on the completion steps of `insert` and `build` in `heap.js` via Playwright `E2E-01` (added `codeLine` so `Active line:` remains visible on the final frame); `102/102` client unit tests, `46/46` Vitest client QA tests, `0` lint warnings/errors (`88` files), Vite build (`289ms`), and `3/3` Playwright suites (`42.0s`) all passed cleanly.

### Next Step
- **Day 35 (Phase 12 — Priority 1):** Build **Hash Table** (`key % size`, chaining & linear probing collision handling, `insert`, `search`, `delete`) with pure steps, UI, verified C++/Java/Python snippets, and tests.

---

## Day 35: Priority 1 — Hash Table (Separate Chaining & Linear Probing)

### Work Done
- Added `Hash Table` (`hash-table`) under **Data Structures** in `client/src/data/algorithms.js` (`TOTAL_ALGORITHM_COUNT` = `17`).
- Built `client/src/algorithms/hashing/hashTable.js` (`hashKey`, `createHashTableState`, `hashTableOperationSteps`, `hashTableSequenceSteps`, `TOMBSTONE`) and `client/src/algorithms/hashing/hashTable.test.js` (`3` tests) supporting Separate Chaining (`buckets`), Linear Probing (`slots` with `DEL` tombstones), negative modulo hashing (`((key % size) + size) % size`), duplicate guards, and full-table guards.
- Created `client/src/data/codeSnippets/hashing.js` (`HASH_TABLE_SNIPPETS` for C++, Java, Python covering both `HashTableChaining` and `HashTableProbing`), registered `'hash-table'` in `codeSnippets/index.js`, and compiled/executed Java (`javac`/`java` 21.0.11 -> `JAVA_HASH_PASS`) and Python (`C:\Users\annam\anaconda3\python.exe` -> `PYTHON_HASH_PASS`).
- Built `client/src/components/HashTableView.jsx` and `client/src/components/HashTableVisualizer.jsx` (Chaining / Linear Probing switch, Table Size `5/7/11`, validated integer input, `Collision Demo`, `PlaybackControls`, `SavedInputsPanel`, `CodeTabs` sync) and wired them into `MainStage.jsx`.
- Added Day 35 RTL & Playwright checks in `client/qa-tests/ui-and-playback.qa.test.jsx` and `e2e/fullstack.qa.spec.mjs`.

### Concepts Learned
- **Why Linear Probing needs `DEL` tombstones on delete:** Setting a deleted slot straight back to `null` breaks probe chains for keys inserted later after a collision; leaving a tombstone lets `search` continue probing past deleted positions while letting `insert` reuse the slot.
- **Safe negative modulo hashing:** Using `((key % size) + size) % size` (`Math.floorMod` in Java) ensures negative integer keys still map to valid non-negative bucket indices `0..size-1`.

### Problems & Solutions
- Fixed Python `probeDelete` `codeLine` (`43` vs `42`) and unique matcher in RTL; `105/105` client unit tests, `21/21` Vitest RTL tests, `0` lint issues (`93` files), Vite build (`1.08s`), and `3/3` Playwright suites (`53.7s`) all passed cleanly.

### Next Step
- **Day 36 (Phase 12 — Priority 1):** Build **Dijkstra's Shortest Path** (weighted graph SVG, distance table, priority frontier, shortest-path reconstruction) + pure steps, UI, verified C++/Java/Python snippets, and tests.
