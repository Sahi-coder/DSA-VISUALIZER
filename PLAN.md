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
