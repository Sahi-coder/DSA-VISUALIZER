# QA Test Report — DSA Visualizer

**Last Verified:** 2026-12-16 (Day 26 Full QA Re-Run after fixing `BUG-01`, `BUG-02`, `BUG-03`, `BUG-05`, `BUG-06`, `BUG-07`; `BUG-04` skipped by request)  
**Test Database Isolation:** Verified `mongodb-memory-server` ephemeral URI (`mongodb://127.0.0.1:<ephemeral>/`) was used for all backend and Playwright tests, never `server/.env`.

---

## 1. Test Execution Summary

| Suite | Tooling | Passed | Failed | Skipped | Total |
| :--- | :--- | :---: | :---: | :---: | :---: |
| **Client Core Unit & Edge-Case Suite** | `node --test` (`npm --prefix client test`) | 84 | 0 | 0 | 84 |
| **Server Core API Unit Suite** | `node --test` (`npm --prefix server test`) | 14 | 0 | 0 | 14 |
| **Client Algorithms, Playback, Validation, XSS, Theme & Regression** | Vitest 5.1.2 + React Testing Library + jsdom | 36 | 0 | 0 | 36 |
| **Server API, Security, DB Failure Modes & Audit Regression** | Vitest 5.1.2 + Supertest + `mongodb-memory-server` | 7 | 0 | 0 | 7 |
| **Full-Stack E2E, `@axe-core/playwright` (Light/Dark Desktop/Mobile/Modal) & Failures** | Playwright 1.66.0 + `@axe-core/playwright` | 5 | 0 | 0 | 5 |
| **Totals** | | **146** | **0** | **0** | **146** |

### Remaining Untested / Scope Notes
- **Previously untested accessibility scans now verified (`0` violations):**
  - `axeModalDark` (`AuthModal` in Dark Mode, `1280x800`): **PASSED** inside `UI-02, UI-03`.
  - `axeDarkMobile` (Mobile `375x812` in Dark Mode): **PASSED** inside `UI-02, UI-03`.
- **Component RTL mount coverage scope:** `GraphVisualizer`, `BstVisualizer`, and `LinkedListVisualizer` are exercised end-to-end in live Chromium via Playwright `E2E-01` (`PASS`) and in pure-function Vitest suites, rather than separate RTL component unit mounts (reflected in component coverage below).

---

## 2. Actual Command Outputs

### 2.1 Core Unit Tests, Lint & Build
Commands:
```powershell
npm --prefix client test
npm --prefix server test
npm --prefix client run lint
npm --prefix client run build
```
Observed results:
- `npm --prefix client test`: `84` passed, `0` failed across `14` suites (`399.94ms`).
- `npm --prefix server test`: `14` passed, `0` failed across `5` suites (`1762.11ms`).
- `npm --prefix client run lint`: `0` warnings, `0` errors (`66` files, `104` rules).
- `npm --prefix client run build`: Clean Vite production bundle (`dist/assets/index-dDGRbsMz.js`, `220ms`).

### 2.2 Client Vitest QA + Coverage
Command:
```powershell
Set-Location client; npx vitest run --config qa.vitest.config.js --coverage
```
Observed output (excerpt):
```text
 RUN  v5.1.2 C:/Sahithya/Projects/DSA-VISUALIZER/client
      Coverage enabled with v8

 ✓ qa-tests/ui-and-playback.qa.test.jsx (12 tests) 1630ms
 ✓ qa-tests/algorithms.qa.test.js (24 tests) 42241ms

 Test Files  2 passed (2)
      Tests  36 passed (36)
   Duration  44.42s
```

### 2.3 Server Vitest + Supertest + `mongodb-memory-server` + Coverage
Command:
```powershell
Set-Location server; npx vitest run --config qa.vitest.config.js --coverage
```
Observed output:
```text
 RUN  v5.1.2 C:/Sahithya/Projects/DSA-VISUALIZER/server
      Coverage enabled with v8

stdout | qa-tests/api-and-security.qa.test.js > Areas 5, 6 & 9: Express + Real Mongoose (mongodb-memory-server) API, Security & DB Failures
MongoDB connected: 127.0.0.1/test

 ✓ qa-tests/api-and-security.qa.test.js (7 tests) 1225ms

 Test Files  1 passed (1)
      Tests  7 passed (7)
   Duration  2.42s
```

### 2.4 Playwright + `@axe-core/playwright` E2E
Command:
```powershell
npx playwright test --config e2e/playwright.config.mjs --reporter=line
```
Observed output:
```text
Running 5 tests using 1 worker

[1/5] ... E2E-01 & UI-04: All visualizers work in Guest Mode with zero console/page errors -> PASSED
[2/5] ... E2E-02: Full Sign Up -> Save Input -> Load & Run -> Progress -> Reload -> Log Out -> Log In -> PASSED
[3/5] ... UI-01 & Addition 4: Light default, Dark persistence & @axe-core/playwright desktop contrast audit -> PASSED
[4/5] ... UI-02, UI-03 & Addition 4: Desktop/Mobile overflow, Drawer Escape, Keyboard & AuthModal axe audit -> PASSED
[5/5] ... FAIL-01 & FAIL-03: Server down and slow network behavior in browser -> PASSED

  5 passed (23.9s)
```

### 2.5 Secrets Scan & `npm audit`
Commands:
```powershell
git ls-files "*env*"
npm --prefix client audit
npm --prefix server audit
```
Observed output:
- Tracked `*env*` files: only `client/.env.example` and `server/.env.example` (`server/.env` is ignored by `.gitignore`).
- `/client` `npm audit`: `found 0 vulnerabilities`
- `/server` `npm audit`: `found 0 vulnerabilities`

---

## 3. Code Coverage Reports (V8)

### Server Coverage (`91.71%` Statements, `100%` Functions)
```text
File               | % Stmts | % Branch | % Funcs | % Lines | Uncovered Line #s
-------------------|---------|----------|---------|---------|-------------------
All files          |   91.71 |    83.33 |     100 |   91.71 |
 src/app.js        |   95.65 |    85.71 |     100 |   95.65 | 51
 src/config/db.js  |     100 |       80 |     100 |     100 | 11
 middleware/auth   |     100 |      100 |     100 |     100 |
 models/*          |     100 |      100 |     100 |     100 |
 routes/authRoutes |   89.36 |    77.41 |     100 |   89.36 | 31,34,51,70,85
 routes/inputRoutes|   91.42 |    91.66 |     100 |   91.42 | 33-35,64
 routes/progress   |      85 |    76.92 |     100 |      85 | 22,33,56
 src/utils/jwt.js  |   83.33 |       50 |     100 |   83.33 | 6
```

### Client Coverage (`64.08%` Statements, `65.49%` Lines)
- **Sorting algorithms (`bubbleSort.js`, `selectionSort.js`, `insertionSort.js`, `mergeSort.js`, `quickSort.js`):** `100%` Stmts / `100%` Branch / `100%` Funcs / `100%` Lines
- **Searching algorithms (`linearSearch.js`, `binarySearch.js`):** `100%` Stmts / `97.22%` Branch / `100%` Lines
- **Graphs (`graphData.js`, `traversal.js`):** `93.54%` Stmts / `94.91%` Lines
- **Trees (`bst.js`):** `81.35%` Stmts / `82.88%` Lines
- **Linear (`stack.js`, `queue.js`, `linkedList.js`, `stepHelpers.js`):** `73.01%` Stmts / `73.55%` Lines
- **Hooks (`useStepPlayer.js`, `useTheme.js`, `useAuth.js`, `useProgress.js`):** `77.57%` Stmts / `79%` Lines
- **Components:** `39.03%` Stmts (`Navbar.jsx` `100%`, `StackQueueView.jsx` `94.11%`, `SortingBars.jsx` `92.59%`, `Sidebar.jsx` `88.88%`, `ComplexityCard.jsx` `83.33%`, `MainStage.jsx` `81.81%`, `AuthModal.jsx` `80%`)

---

## 4. Complexity Summary vs. Code Verification

- **Bubble Sort:** Confirmed `O(n)` best case (`19` comparisons, `0` swaps on sorted `n = 20`) via `swappedInPass` early exit. **Matches.**
- **Selection Sort:** Confirmed `O(n^2)` best/avg/worst (`190` comparisons on both sorted and reversed `n = 20`). **Matches.**
- **Insertion Sort:** Confirmed `O(n)` best (`19` comparisons, `0` swaps) and `O(n^2)` worst (`190` comparisons). **Matches.**
- **Merge Sort:** Confirmed `O(n log n)` comparisons (`<= 160` on reversed `n = 32`). **Matches.**
- **Quick Sort (Lomuto):** Confirmed `O(n^2)` worst case (`190` comparisons on sorted `n = 20`). **Matches.**
- **Linear & Binary Search:** Confirmed `O(1)` best / `O(n)` worst and `O(1)` best / `O(log n)` worst respectively. **Matches.**
- **Linked List:** Confirmed `insertHead` always emits 2 steps (`O(1)`) regardless of list length (`n = 2` vs `n = 50`). **Matches.**
- **Queue (`BUG-07` Fixed):** `ComplexityCard` now accurately states `Best Time: O(1)`, `Average Time: O(n)`, `Worst Time: O(n)`, and `Dequeue (Array): O(n) shift`, matching `queue.js` (`items.slice(1)`), with an explicit note on the Queue page (true `O(1)` array dequeue will be covered by Circular Queue on Day 30). **Matches.**

---

## 5. Bugs Status Ledger

| ID | Severity | Summary | Status | Regression Coverage |
| :--- | :--- | :--- | :--- | :--- |
| `BUG-02` | High / A11y | Dark Mode `dark:bg-teal-600` (`3.66:1`) failed WCAG 2 AA contrast | **Fixed & Verified** (`3343fff` / `fc14123`: `dark:bg-teal-700 dark:hover:bg-teal-800` across 11 components) | `ui-and-playback.qa.test.jsx`, Playwright `UI-01` + `UI-02` (desktop, hover, modal, mobile dark `@axe-core/playwright`) |
| `BUG-01` | Medium | `AuthModal` native `<input type="email">` blocked custom React validation | **Fixed & Verified** (`3343fff`: `noValidate` + `/^\S+@\S+\.\S+$/`) | `ui-and-playback.qa.test.jsx`, Playwright `E2E-02` |
| `BUG-03` | Medium / A11y | Mobile toggle `aria-label` mismatched visible `Topics` / `Close` text | **Fixed & Verified** (`56fd8c6`: `{isSidebarOpen ? 'Close topics' : 'Topics menu'}`) | `ui-and-playback.qa.test.jsx`, Playwright `UI-02` (`label-content-name-mismatch` resolved) |
| `BUG-05` | Low / UX | Brief Light-to-Dark flash on page reload before `useEffect` ran | **Fixed & Verified** (`18f17ec`: synchronous `<head>` script in `client/index.html`) | `ui-and-playback.qa.test.jsx`, Playwright `UI-01` (pre-React reload check) |
| `BUG-07` | Accuracy | Queue displayed `O(1)` dequeue while `queue.js` used `O(n)` `slice(1)` | **Fixed & Verified** (`7d5a56b`: aligned `algorithms.js`, JSDoc, and on-page Queue note) | `algorithms.qa.test.js`, `ui-and-playback.qa.test.jsx`, Playwright `E2E-01` |
| `BUG-06` | Low / Security | 2 moderate `nodemon` -> `minimatch` advisories in `/server` | **Fixed & Verified** (`aee4114`: replaced with `node --watch src/index.js`, removed `nodemon`) | `api-and-security.qa.test.js`, `npm --prefix server audit` (`0` vulnerabilities) |
| `BUG-04` | Low / Perf | Full array clones in quadratic `n = 200` step generators | **Skipped / Deferred** (per user instruction; UI caps sorting input at `25` items) | Tracked in `algorithms.qa.test.js` |

---

## 6. Missing / Roadmap Features (Tracked for Priorities 1–3)
The baseline visualizers cover 12 core algorithms cleanly (`146/146` checks passing). Upcoming roadmap items tracked in `PLAN.md`:
- **Phase 11 (Days 27–28):** Searchable, collapsible sidebar categories + reusable C++ / Java / Python `CodeTabs` with active line highlighting.
- **Priority 1 (Days 29–39):** Array Operations, Circular Queue (`O(1)`), Binary Heap & Heap Sort, Hash Table, Dijkstra's Shortest Path, Fibonacci & 0/1 Knapsack, plus verified C++/Java/Python snippets on all Priority 1 topics, full QA, and deployment.
- **Priority 2 (Days 40–55) & Priority 3 (Days 56–70):** Advanced structures, sorting/searching extensions, backtracking, advanced graph/greedy/DP/string algorithms, and final full-stack QA.
