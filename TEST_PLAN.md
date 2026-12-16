# QA Test Plan — DSA Visualizer

**Role:** Senior QA Engineer  
**Scope:** Full-stack verification of `/client` (React 19, Vite, Tailwind CSS) and `/server` (Node.js, Express 5, Mongoose 9, JWT, `bcryptjs`)  
**Tooling Stack:** `Vitest`, `React Testing Library` (`@testing-library/react`, `@testing-library/user-event`, `jsdom`), `Supertest`, `mongodb-memory-server`, `Playwright`  
**Test Database Policy:** All backend integration and E2E tests will run exclusively against an isolated in-memory MongoDB instance (`mongodb-memory-server`), never touching `server/.env` or any real database.

---

## 1. Inventory of Implemented Features (Test Scope)

| Area | Implemented Features |
| :--- | :--- |
| **Sorting Algorithms** | Bubble Sort, Selection Sort, Insertion Sort, Merge Sort, Quick Sort (`SortingVisualizer`, `SortingBars`, `ComplexityCard`) |
| **Searching Algorithms** | Linear Search, Binary Search with ascending-order guard (`SearchingVisualizer`, `SearchingArrayView`) |
| **Linear Data Structures** | Stack (`push`, `pop`, `peek`), Queue (`enqueue`, `dequeue`, `front`), Singly Linked List (`insertHead`, `insertTail`, `deleteValue`, `search`) |
| **Trees & Graphs** | Binary Search Tree (`insert`, `search`, `inorder`, `preorder`, `postorder`, SVG layout), Graph (`BFS`, `DFS`, 2 presets, add/remove undirected edges) |
| **Playback Engine** | `useStepPlayer` + `PlaybackControls`: Play, Pause, Replay, Step Back, Step Forward, Reset, Speed (`0.5x`–`4x`), keyboard shortcuts (`Space`, `ArrowLeft`, `ArrowRight`) |
| **Theme & Layout** | Light theme default, Dark theme toggle persisted in `localStorage`, responsive desktop sidebar / mobile drawer (`Escape` + offscreen guard), Skip link |
| **Auth & Security** | `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`, `requireAuth` JWT middleware, `AuthModal`, `AuthProvider` |
| **Saved Inputs** | `GET /api/inputs`, `POST /api/inputs`, `DELETE /api/inputs/:id`, `SavedInputsPanel` across all 6 visualizers |
| **Progress Tracking** | `GET /api/progress`, `POST /api/progress` (upsert toggle), `useProgress`, Sidebar progress bar + `Done` badges, MainStage `Mark as Learned` button |

### Out-of-Scope / Not Implemented Features (Reported Separately, Not Tested as Bugs)
- **BST node deletion** (BST supports `insert`, `search`, and traversals only).
- **Directed or weighted graphs / custom node creation** (Graph supports 2 presets and adding/removing undirected edges).
- **Doubly / Circular Linked Lists, Heaps, Tries, or Shortest Path (Dijkstra/A\*)**.
- **Dedicated `/progress` or `/profile` route** (Progress is displayed inline via the Sidebar progress bar, `Done` badges, and MainStage toggle).
- **Refresh tokens, password reset emails, or rate limiting**.

---

## 2. Test Cases & Priorities

### Priority Legend
- **P0 (Critical):** Core functionality, security boundaries, data integrity, or crashes.
- **P1 (High):** Primary user flows, validation, playback accuracy, API status codes.
- **P2 (Medium):** Edge cases, responsiveness, accessibility, UI polish.

---

### Area 1: Algorithms (Vitest)
| ID | Test Case | Priority |
| :--- | :--- | :--- |
| **ALG-01** | All 5 sorting algorithms on empty `[]`, single `[x]`, duplicates, negatives, already sorted, reverse sorted, floating-point values, and large input (`n = 200`). | **P0** |
| **ALG-02** | Differential property test: compare all 5 sorting algorithms against reference `Array.prototype.sort((a, b) => a - b)` across 100+ randomized arrays of varied sizes. | **P0** |
| **ALG-03** | Step-replay invariant: verify initial step matches input, consecutive steps are immutable snapshots, every step contains valid indices, and final step matches sorted output. | **P0** |
| **ALG-04** | Linear Search & Binary Search: empty, single element, duplicates, target at bounds (`0`, `n-1`), target smaller than min / larger than max, unsorted array guard in Binary Search. | **P0** |
| **ALG-05** | Searching step-replay invariant: verify `low <= high` narrowing in Binary Search, `comparisons` accuracy, and `foundIndex` correctness across 50 random sorted arrays. | **P1** |

### Area 2: Data Structures & Graphs (Vitest)
| ID | Test Case | Priority |
| :--- | :--- | :--- |
| **DS-01** | Stack & Queue: `pop`/`peek`/`dequeue`/`front` on empty structure return `'error'` state without crashing; sequence chaining maintains LIFO/FIFO order. | **P0** |
| **DS-02** | Linked List: `insertHead`/`insertTail` on empty and populated lists; `deleteValue` on head, middle, tail, duplicate values (deletes first match), and missing value; `search` hit/miss. | **P0** |
| **DS-03** | BST: insert duplicate skips cleanly; search empty/missing/root/leaf; `inorder`, `preorder`, `postorder` correctness; skewed tree layout produces finite non-overlapping coordinates. | **P0** |
| **DS-04** | Graph BFS & DFS: cycles (`A-B-C-A`), disconnected components, single isolated node, self-loop / duplicate edge prevention, invalid start node guard. | **P0** |

### Area 3: Playback Engine & Timer Lifecycle (Vitest + React Testing Library)
| ID | Test Case | Priority |
| :--- | :--- | :--- |
| **PLY-01** | Play, Pause, Replay from end, Step Forward, Step Backward, and Reset update `stepIndex` accurately and respect start/end boundaries. | **P0** |
| **PLY-02** | Changing speed (`0.5x` to `4x`) mid-playback adjusts timer delay without creating duplicate parallel timers. | **P1** |
| **PLY-03** | Rapid clicks on Play/Pause/Step Forward/Step Back do not advance out of bounds or leave orphaned timers. | **P1** |
| **PLY-04** | Switching algorithm or applying a new input mid-animation immediately stops playback and resets `stepIndex` to `0`. | **P0** |
| **PLY-05** | Unmounting component mid-playback clears active `setTimeout` cleanly (verified via fake timers / spy). | **P1** |

### Area 4: Input Validation (Vitest + React Testing Library)
| ID | Test Case | Priority |
| :--- | :--- | :--- |
| **VAL-01** | Sorting & Searching array input: letters (`a, b`), blanks (`""`, `" , "`), single item, >25 items (Sorting) / >20 items (Searching), `Infinity`, `1e309`, huge numbers (`1e20`). | **P1** |
| **VAL-02** | Searching target input: letters, blank, whitespace, non-numeric strings. | **P1** |
| **VAL-03** | Stack, Queue, Linked List, BST value inputs: letters, blanks, `Infinity`, `1e309`, exceeding `MAX_ITEMS`/`MAX_NODES`. | **P1** |
| **VAL-04** | AuthModal & SavedInputsPanel: blank/short name, invalid email, short password, blank saved-input label, >80 char label. | **P1** |

### Area 5: Backend API Routes with Real Mongoose (`Supertest` + `mongodb-memory-server`)
| ID | Test Case | Priority |
| :--- | :--- | :--- |
| **API-01** | `GET /api/health` returns `200` with `database: "connected"` when connected to `mongodb-memory-server`. | **P0** |
| **API-02** | Auth routes: `POST /api/auth/register` (`201`, `400`, `409` case-insensitive duplicate), `POST /api/auth/login` (`200`, `400`, `401`), `GET /api/auth/me` (`200`, `401`, `404` if user deleted). | **P0** |
| **API-03** | Saved inputs routes: `POST /api/inputs` (`201`, `400`, `401`), `GET /api/inputs` (all & `?algorithmId=` filter, sorted newest first), `DELETE /api/inputs/:id` (`200`, `404`, `400` malformed ObjectId `CastError`). | **P0** |
| **API-04** | Progress routes: `POST /api/progress` (`200` upsert `true`/`false`, `400` invalid body, `401`), `GET /api/progress` (`200`, `401`). | **P0** |
| **API-05** | Error routes: unknown path (`404`), malformed JSON body (`400`), oversized payload / edge bodies. | **P1** |

### Area 6: Security & Repository Hygiene (Supertest + Node/CLI Audits)
| ID | Test Case | Priority |
| :--- | :--- | :--- |
| **SEC-01** | Password hashing: stored `User.passwordHash` is a valid bcrypt hash (`$2...`), never plain text, and `passwordHash` is absent from all JSON responses. | **P0** |
| **SEC-02** | JWT tampering & expiration: expired JWT, invalid signature, wrong secret, missing `Bearer` prefix, and `alg: none` tokens all return `401`. | **P0** |
| **SEC-03** | Authorization / IDOR isolation: User B cannot read or delete User A's `SavedInput` (`404`) or view/modify User A's `Progress`. | **P0** |
| **SEC-04** | NoSQL injection: operator payloads like `{ "$ne": "" }` or `{ "$gt": "" }` in `email`, `password`, `algorithmId`, or `query.algorithmId` are safely coerced/rejected without bypassing auth or leaking records. | **P0** |
| **SEC-05** | XSS payloads (`<script>alert(1)</script>`, `<img onerror=...>`) in user `name` and `SavedInput.label` render as escaped text in React, never executing scripts. | **P0** |
| **SEC-06** | Repository secrets & dependency audit: verify `.env` files are git-ignored and absent from git history; run `npm audit` on `/client` and `/server`. | **P0** |

### Area 7: UI, Theme, Responsiveness & Accessibility (RTL + Playwright)
| ID | Test Case | Priority |
| :--- | :--- | :--- |
| **UI-01** | Light theme is active by default on first visit; toggling switches to Dark theme, updates `html.dark`, persists across reload in `localStorage`. | **P1** |
| **UI-02** | Responsive layout at mobile (`375x812`) and desktop (`1280x800`): no horizontal page overflow (`scrollWidth <= clientWidth`), mobile `Topics` drawer opens/closes via button, backdrop, and `Escape`. | **P1** |
| **UI-03** | Keyboard navigation: Skip link works, `Tab` skips closed mobile drawer, `Space`/`ArrowLeft`/`ArrowRight` control playback (and do not hijack typing in inputs). | **P1** |
| **UI-04** | Visual & contrast audit: verify calm solid colors (no gradients/neon/glow), legible text/background contrast in Light and Dark modes, and zero `console.error` / `pageerror`. | **P1** |

### Area 8: Full-Stack End-to-End Journeys (Playwright)
| ID | Test Case | Priority |
| :--- | :--- | :--- |
| **E2E-01** | Guest Mode: without logging in, use Sorting, Searching, Stack, Queue, Linked List, BST, and Graph visualizers end-to-end. | **P0** |
| **E2E-02** | Full Authenticated Journey: Sign up -> verify navbar shows user & progress `0/12` -> enter custom array & save input -> randomize/reset -> load saved input & play -> Mark as Learned -> verify `1/12` + `Done` badge -> reload page -> Log out -> Log back in -> verify saved input & `1/12` progress persist. | **P0** |

### Area 9: Failure & Resilience Modes (RTL + Playwright + Supertest)
| ID | Test Case | Priority |
| :--- | :--- | :--- |
| **FAIL-01** | Backend server down: guest visualizers continue working cleanly; login/signup/save shows friendly `"Cannot reach server..."` error without crashing React. | **P0** |
| **FAIL-02** | Database down: `connectDatabase` fails cleanly with descriptive error when MongoDB URI is unreachable; API error middleware returns JSON `500` instead of crashing when DB drops mid-request. | **P1** |
| **FAIL-03** | Slow network: simulated 1.5s latency on login and save disables submit buttons (`Logging in...` / `Saving...`) to prevent duplicate submissions, and unmounting mid-fetch triggers no state-update errors. | **P1** |

---

## 3. Execution Order (Upon Your Approval)
1. Install dev test dependencies (`vitest`, `@testing-library/react`, `@testing-library/jest-dom`, `@testing-library/user-event`, `jsdom` in `/client`; `supertest`, `mongodb-memory-server` in `/server`; `@playwright/test` at root or `/client`).
2. Run all tests across Areas 1–9 **without modifying any app source code**.
3. Log every discovered bug with severity, reproduction steps, actual vs. expected output, and suggested fix in `TEST_REPORT.md`.
4. Review `TEST_REPORT.md` together and fix approved bugs one at a time, adding a regression test for each.

---

## 4. Approved Additions
1. **Complexity Summary vs. Implementation Check:** Verify every algorithm's `complexity` metadata in `client/src/data/algorithms.js` accurately matches the actual code behavior (e.g., Bubble Sort `O(n)` early exit, Insertion Sort `O(n)` best case, Selection Sort `O(n^2)` always, Merge Sort `O(n log n)`, Quick Sort Lomuto worst-case `O(n^2)` on sorted arrays, Binary Search `O(log n)`, Stack/Queue `O(1)` vs `shift()` reality).
2. **Exact Graph Visit Order:** Verify exact node sequences for `bfsSteps` and `dfsSteps` across presets, cycles, and disconnected graphs—not just completion.
3. **Playwright DB Isolation Guard:** Start the backend server explicitly with the `mongodb-memory-server` URI (`MONGODB_URI`) and assert before any test runs that the active connection URI/host is the in-memory instance and NOT the `server/.env` URI.
4. **Coverage & Automated Accessibility:** Generate Vitest coverage reports (`@vitest/coverage-v8`) for `/client` and `/server`, and run `@axe-core/playwright` across Light/Dark themes and viewports to verify accessibility and contrast.
