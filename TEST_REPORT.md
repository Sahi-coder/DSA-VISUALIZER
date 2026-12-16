# QA Test Report — DSA Visualizer

**Test Date:** 2026-12-16  
**Codebase State:** Unmodified application code (`client/src/**` and `server/src/**` untouched during QA)  
**Test Database Isolation:** Verified `mongodb-memory-server` ephemeral URI (`mongodb://127.0.0.1:<ephemeral>/`) was used for all backend and Playwright tests, never `server/.env`.

---

## 1. Test Execution Summary

| Suite | Tooling | Passed | Failed | Skipped | Total |
| :--- | :--- | :---: | :---: | :---: | :---: |
| **Client Algorithms, Playback, Validation, Security (XSS), Resilience** | Vitest 5.1.2 + React Testing Library + jsdom | 30 | 1 | 0 | 31 |
| **Server API, Security & DB Failure Modes** | Vitest 5.1.2 + Supertest + `mongodb-memory-server` | 6 | 0 | 0 | 6 |
| **Full-Stack E2E, Accessibility & Network Failures** | Playwright 1.66.0 + `@axe-core/playwright` | 3 | 2 | 0 | 5 |
| **Totals** | | **39** | **3** | **0** | **42** |

### Untested / Blocked Items
- **`axeModalDark` (AuthModal contrast scan in Dark Mode):** Not run separately because `UI-01` halted on `axeDarkDesktop`; shares the same `dark:bg-teal-600 text-white` submit button flagged in `BUG-02`.
- **`axeDarkMobile` (Mobile 375x812 contrast scan in Dark Mode):** Not run separately because `UI-02` failed on `label-content-name-mismatch` (`BUG-03`) in Light Mobile mode.
- **Individual visualizers' RTL unit mounts for `GraphVisualizer`, `BstVisualizer`, `LinkedListVisualizer`:** Covered by Playwright `E2E-01` (live browser clicks) and pure-function Vitest suites, not separate RTL component tests (reflected in component coverage below).

---

## 2. Actual Command Outputs

### 2.1 Client Vitest + Coverage
Command:
```powershell
npx --prefix client vitest run --root client --config qa.vitest.config.js --coverage --coverage.reportOnFailure
```
Observed output (excerpt):
```text
 RUN  v5.1.2 C:/Sahithya/Projects/DSA-VISUALIZER/client
      Coverage enabled with v8

 ❯ qa-tests/ui-and-playback.qa.test.jsx (8 tests | 1 failed) 1533ms
   ✓ Area 3: Playback controls, rapid clicks, mid-animation switches & timer cleanup (2)
     ✓ supports Play, Pause, Step Forward, Step Back, Reset, Speed, and rapid clicks 451ms
     ✓ stops playback and resets step when switching algorithm or input mid-animation, and cleans timers on unmount 287ms
   ❯ Area 4 & Area 6 (XSS): Input validation across visualizers & auth (4)
     ✓ rejects letters, blanks, huge Infinity values, and too many items in Sorting 93ms
     ✓ validates Searching target & unsorted Binary Search guard 123ms
     × validates Stack/Queue/LinkedList/BST value inputs and AuthModal fields 230ms
     ✓ safely escapes XSS strings in user name and saved input labels 47ms
   ✓ Area 7 & Area 9: Theme persistence, keyboard guards, server-down & slow network resilience (2)
     ✓ defaults to light theme, toggles dark mode, persists in localStorage, and keeps Guest Mode working when server is down 194ms
     ✓ disables submit during slow network and ignores Space shortcut when typing in input 107ms
 ✓ qa-tests/algorithms.qa.test.js (23 tests) 46090ms
   ✓ Area 1: Sorting algorithms correctness, differential & replay invariants (10)
     ✓ Bubble Sort (bubble-sort) handles edge cases, large input (n=200), and replay invariants 11617ms
     ✓ Selection Sort (selection-sort) handles edge cases, large input (n=200), and replay invariants 9864ms
     ✓ Insertion Sort (insertion-sort) handles edge cases, large input (n=200), and replay invariants 22833ms
     ✓ Merge Sort (merge-sort) handles edge cases, large input (n=200), and replay invariants 414ms
     ✓ Quick Sort (quick-sort) handles edge cases, large input (n=200), and replay invariants 1303ms

 FAIL  qa-tests/ui-and-playback.qa.test.jsx > Area 4 & Area 6 (XSS): Input validation across visualizers & auth > validates Stack/Queue/LinkedList/BST value inputs and AuthModal fields
TestingLibraryElementError: Unable to find an element with the text: /Please enter a valid email address/i.

 Test Files  1 failed | 1 passed (2)
      Tests  1 failed | 30 passed (31)
   Duration  52.41s
```

### 2.2 Server Vitest + Supertest + `mongodb-memory-server` + Coverage
Command:
```powershell
npx --prefix server vitest run --root server --config qa.vitest.config.js --coverage
```
Observed output:
```text
 RUN  v5.1.2 C:/Sahithya/Projects/DSA-VISUALIZER/server
      Coverage enabled with v8

stdout | qa-tests/api-and-security.qa.test.js > Areas 5, 6 & 9: Express + Real Mongoose (mongodb-memory-server) API, Security & DB Failures
MongoDB connected: 127.0.0.1/test

 ✓ qa-tests/api-and-security.qa.test.js (6 tests) 4427ms

 Test Files  1 passed (1)
      Tests  6 passed (6)
   Duration  6.37s
```

### 2.3 Playwright + `@axe-core/playwright` E2E
Command:
```powershell
npx playwright test --config e2e/playwright.config.mjs --reporter=line
```
Observed output:
```text
Running 5 tests using 1 worker

[1/5] ... E2E-01 & UI-04: All visualizers work in Guest Mode with zero console/page errors -> PASSED
[2/5] ... E2E-02: Full Sign Up -> Save Input -> Load & Run -> Progress -> Reload -> Log Out -> Log In -> PASSED
[3/5] ... UI-01 & Addition 4: Light default, Dark persistence & @axe-core/playwright desktop contrast audit -> FAILED (color-contrast on 4 dark:bg-teal-600 text-white nodes, ratio 3.66 < 4.5:1)
[4/5] ... UI-02, UI-03 & Addition 4: Desktop/Mobile overflow, Drawer Escape, Keyboard & AuthModal axe audit -> FAILED (label-content-name-mismatch on mobile toggle button)
[5/5] ... FAIL-01 & FAIL-03: Server down and slow network behavior in browser -> PASSED

  2 failed
  3 passed (28.4s)
```

### 2.4 Secrets Scan & `npm audit`
Commands:
```powershell
git ls-files "*env*"
npm --prefix client audit
npm --prefix server audit
```
Observed output:
- Tracked `*env*` files: only `client/.env.example` and `server/.env.example` (`server/.env` is ignored by `.gitignore`). No hardcoded secrets found in tracked source files via `git grep`.
- `/client` `npm audit`: `found 0 vulnerabilities`
- `/server` `npm audit`: `2 moderate severity vulnerabilities` in dev dependency `nodemon -> minimatch` (`GHSA-g3hv-75wg-m249`, `GHSA-c859-jr93-m5j4`).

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

### Client Coverage (`63.29%` Statements, `64.79%` Lines)
- **Sorting algorithms (`bubbleSort.js`, `selectionSort.js`, `insertionSort.js`, `mergeSort.js`, `quickSort.js`):** `100%` Stmts / `100%` Branch / `100%` Funcs / `100%` Lines
- **Searching algorithms (`linearSearch.js`, `binarySearch.js`):** `100%` Stmts / `97.22%` Branch / `100%` Lines
- **Graphs (`graphData.js`, `traversal.js`):** `93.54%` Stmts / `94.91%` Lines
- **Trees (`bst.js`):** `81.35%` Stmts / `82.88%` Lines
- **Linear (`stack.js`, `queue.js`, `linkedList.js`):** `72.22%` Stmts / `72.72%` Lines
- **Hooks (`useStepPlayer.js`, `useTheme.js`, `useAuth.js`, `useProgress.js`):** `77.57%` Stmts / `79%` Lines
- **Components:** `37.74%` Stmts (Sorting/Searching/AuthModal/Navbar/Sidebar/PlaybackControls covered; BST/Graph/LinkedList component JSX mostly exercised in Playwright E2E rather than Vitest RTL).

---

## 4. Complexity Summary vs. Code Verification

- **Bubble Sort:** Confirmed `O(n)` best case (`19` comparisons, `0` swaps on sorted `n = 20`) via `swappedInPass` early exit. **Matches.**
- **Selection Sort:** Confirmed `O(n^2)` best/avg/worst (`190` comparisons on both sorted and reversed `n = 20`). **Matches.**
- **Insertion Sort:** Confirmed `O(n)` best (`19` comparisons, `0` swaps) and `O(n^2)` worst (`190` comparisons). **Matches.**
- **Merge Sort:** Confirmed `O(n log n)` comparisons (`<= 160` on reversed `n = 32`). **Matches.**
- **Quick Sort (Lomuto):** Confirmed `O(n^2)` worst case (`190` comparisons on sorted `n = 20`). **Matches.**
- **Linear & Binary Search:** Confirmed `O(1)` best / `O(n)` worst and `O(1)` best / `O(log n)` worst respectively. **Matches.**
- **Linked List:** Confirmed `insertHead` always emits 2 steps (`O(1)`) regardless of list length (`n = 2` vs `n = 50`). **Matches.**
- **Queue (`BUG-07` / Accuracy Note):** `ComplexityCard` displays `O(1)` dequeue (standard circular-buffer/linked-list ADT complexity), whereas `queue.js` uses `items.slice(1)` which is `O(n)` in JS arrays.

---

## 5. Bugs & Issues Found (Prioritized)

### `BUG-01` (Medium) — `AuthModal` native `<input type="email">` validation blocks custom inline validation
- **Location:** `client/src/components/AuthModal.jsx` (lines 125 & 155)
- **Steps to Reproduce:**
  1. Click `Sign up` in the navbar.
  2. Enter Name `"A"`, Email `"bad-email"`, Password `"123"`.
  3. Click the `Sign up` submit button.
- **Actual Result:** Native HTML5 validation on `<input type="email">` intercepts and silently cancels `onSubmit`; our custom rose error banner (`"Name must be at least 2 characters."` / `"Please enter a valid email address."`) never renders. Additionally, `!trimmedEmail.includes('@')` accepts invalid emails like `"user@"` that fail the server's `/^\S+@\S+\.\S+$/` check.
- **Expected Result:** Clicking submit runs React validation consistently and displays the calm inline error banner inside the modal.
- **Suggested Fix:** Add `noValidate` to `<form onSubmit={handleSubmit}>` and align the email regex with `/^\S+@\S+\.\S+$/`.

### `BUG-02` (High / Serious Accessibility) — Insufficient WCAG 2 AA color contrast in Dark Mode (`3.66:1 < 4.5:1`)
- **Location:** `dark:bg-teal-600` paired with `text-white` in `Navbar.jsx`, `PlaybackControls.jsx`, `SortingVisualizer.jsx`, `SearchingVisualizer.jsx`, `StackQueueVisualizer.jsx`, `LinkedListVisualizer.jsx`, `BstVisualizer.jsx`, `GraphVisualizer.jsx`, `SavedInputsPanel.jsx`, `AuthModal.jsx`, and `MainStage.jsx`.
- **Steps to Reproduce:**
  1. Switch to **Dark Theme** on desktop (`1280x800`).
  2. Run `@axe-core/playwright` (`new AxeBuilder({ page }).analyze()`).
- **Actual Result:** `@axe-core/playwright` reports serious `color-contrast` violations (`#ffffff` on `#009689` = `3.66:1`, failing the `4.5:1` threshold) on the `DV` badge, `Sign up` button, active `Bubble Sort` pill, and `Play` button.
- **Expected Result:** Zero WCAG 2 AA `color-contrast` violations (`>= 4.5:1`).
- **Suggested Fix:** Use `dark:bg-teal-700 dark:hover:bg-teal-600` (teal-700 `#00786f` on white is `>= 5.3:1`, passing `4.5:1`) or `dark:bg-teal-500 dark:text-slate-950` consistently for primary teal buttons/badges in Dark Mode.

### `BUG-03` (Medium / Serious Accessibility) — Mobile menu toggle violates WCAG 2.5.3 Label in Name
- **Location:** `client/src/components/Navbar.jsx` (lines 17–25)
- **Steps to Reproduce:**
  1. Resize viewport to mobile (`375x812`).
  2. Run `@axe-core/playwright` (`new AxeBuilder({ page }).analyze()`).
- **Actual Result:** `@axe-core/playwright` flags `label-content-name-mismatch`: visible text is `"Topics"` (or `"Close"`), while `aria-label="Toggle algorithm navigation"` replaces the accessible name without containing `"Topics"` or `"Close"`.
- **Expected Result:** Accessible name includes or matches the visible label (e.g., `"Topics — toggle algorithm navigation"` / `"Close algorithm navigation"` or removing redundant `aria-label` / using clear text).
- **Suggested Fix:** Update `aria-label={isSidebarOpen ? 'Close algorithm navigation' : 'Topics — open algorithm navigation'}` (or use clear visible text without overriding it).

### `BUG-04` (Low / Performance) — Quadratic sorting step generators allocate full array clones on every step
- **Location:** `client/src/algorithms/sorting/bubbleSort.js`, `selectionSort.js`, `insertionSort.js`, `stepHelpers.js`
- **Steps to Reproduce:**
  1. Call `bubbleSortSteps`, `selectionSortSteps`, or `insertionSortSteps` with `n = 200` elements.
- **Actual Result:** Generates tens of thousands of step snapshots with full `[...array]` and `[...sorted]` copies (`11.6s`, `9.8s`, `22.8s` under Vitest+v8, exceeding Vitest's 5s default timeout).
- **Expected Result:** Fast execution (or documented/enforced maximum input guard if intended only for visualization sizes).
- **Suggested Fix:** Keep UI capped at 25 items and optionally guard/cap or optimize step array allocation (`sorted` snapshot reuse when unchanged) if larger arrays are tested.

### `BUG-05` (Low / UX) — Brief Light-to-Dark theme flash on page reload
- **Location:** `client/src/hooks/useTheme.js` & `client/index.html`
- **Steps to Reproduce:**
  1. Enable Dark Theme (`localStorage` stores `'dark'`).
  2. Reload the page (`page.reload()`).
- **Actual Result:** `.dark` is applied inside `useEffect` after React's first paint, causing a brief flash of Light Theme before transitioning to Dark Theme.
- **Expected Result:** Dark Theme class is present before first paint with zero flash.
- **Suggested Fix:** Add a tiny synchronous inline script in `client/index.html` `<head>` to apply `document.documentElement.classList.add('dark')` if `localStorage.getItem('dsa-visualizer-theme') === 'dark'` before React mounts.

### `BUG-06` (Low / Security) — 2 moderate dev-dependency vulnerabilities in `/server`
- **Location:** `server/package.json` (`nodemon` -> `minimatch`)
- **Steps to Reproduce:** Run `npm --prefix server audit`.
- **Actual Result:** Reports 2 moderate severity ReDoS/glob advisories (`GHSA-g3hv-75wg-m249`, `GHSA-c859-jr93-m5j4`) inside devDependency `nodemon`.
- **Expected Result:** Clean `npm audit` or updated `nodemon` / Node `--watch` alternative.
- **Suggested Fix:** Run `npm --prefix server audit fix` or replace `nodemon` with Node's built-in `node --watch src/index.js`.

---

## 6. Missing / Out-of-Scope Features (Reported Separately)
- BST node deletion
- Directed / weighted graphs and custom graph node creation
- Doubly / Circular Linked Lists, Heaps, Tries, Shortest Path algorithms
- Dedicated `/progress` or `/profile` route
- Refresh tokens, password reset, and API rate limiting

---

**Next Step:** Review this report and let me know which bug you'd like to fix first—we will fix them one at a time and add a regression test for each!
