# DSA Visualizer

A full-stack Data Structures & Algorithms (DSA) Visualizer built with React, Vite, Tailwind CSS, Express, MongoDB, and JWT authentication.

Every algorithm runs as a **pure JavaScript step function** returning immutable snapshots, paired with a deterministic playback engine (`Play`, `Pause`, `Step Back`, `Step Forward`, `Reset`, `Speed`, and keyboard shortcuts) and synchronized **C++**, **Java**, and **Python** code tabs (`CodeTabs`) with live line highlighting.

All 42 visualizers work in **Guest Mode** with no account required; signing up lets users save custom inputs and track completed topics.

---

## Key Features

- **Landing Page (`/`) & Visualizer App (`/visualizer`):** Interactive Bubble Sort hero preview on `/`, History API navigation with SPA fallback (`client/vercel.json`, `client/public/_redirects`), and a quick logo link back home.
- **Fit-to-Screen 60/40 Workspace & Movable Divider:** Side-by-side visualization and code viewer that fits laptop and desktop viewports (`1366x768`, `1536x730`, `1920x1080`) with a draggable/keyboard-accessible split bar (plus double-click reset) and mobile `Visual` / `Code` tabs.
- **Searchable Overlay Sidebar & Popups:** Collapsible topic menu grouped by category with live filtering, plus dedicated `Info & Complexity` and `Saved Inputs` dialogs.
- **Synchronized Code Tabs:** C++, Java, and Python implementations with syntax highlighting, active line tracking, and one-click copy.
- **Auth, Saved Inputs & Progress:** Split-panel Login / Register modal (`Confirm Password` validation, JWT + `bcryptjs`), per-user saved inputs, and topic completion tracking.
- **Light & Dark Themes:** Calm solid color palette (Light default, Dark toggle persisted in `localStorage`) built for WCAG AA contrast.

---

## Demo Video & Screenshots

### Full-Flow Screen Recording (Quick Sort)
Walks through Landing Page (`/`), Sign Up, Quick Sort custom input & Saved Inputs, synchronized C++/Python code highlighting, movable split divider, Info & Complexity popup, Mark as Learned progress tracking, Dark Theme toggle, Log Out, and Log In:

> **[Watch Full-Flow Demo Recording (`docs/media/full-flow-demo.webm`)](docs/media/full-flow-demo.webm)**  
> *(Click the preview below or the link above to view/download the `.webm` recording.)*

[![Watch Full-Flow Walkthrough Video — Quick Sort](docs/screenshots/quick-sort-light.png)](docs/media/full-flow-demo.webm)

### Screenshots

**Landing Page & Live Bubble Sort Preview (Light)**
![Landing Page Light](docs/screenshots/landing-light.png)

**Split-Panel Sign Up / Login Modal**
![Split-Panel Auth Modal](docs/screenshots/auth-split-modal.png)

**60/40 Workspace & Synchronized Code Highlighting — Sudoku Solver (Light)**
![Sudoku Solver Light](docs/screenshots/sudoku-light.png)

**Graph & Compact Distance Table — Bellman-Ford Shortest Path (Dark)**
![Bellman-Ford Shortest Path Dark](docs/screenshots/bellman-ford-dark.png)

**Mobile Layout with Visual / Code Tabs (`375x812` Dark)**
![Mobile Layout Dark](docs/screenshots/mobile-visual-dark.png)

---

## Tech Stack

- **Frontend (`/client`):** React 19, Vite 8, Tailwind CSS 4
- **Backend (`/server`):** Node.js, Express 5
- **Database:** MongoDB with Mongoose
- **Authentication:** JWT (`jsonwebtoken`) + `bcryptjs`
- **Testing & Quality:** Node built-in test runner, Vitest, React Testing Library, Supertest, `mongodb-memory-server`, Playwright, `@axe-core/playwright`, `oxlint`

---

## Implemented Visualizers (42 Topics)

- **Sorting (10):** Bubble Sort, Selection Sort, Insertion Sort, Merge Sort, Quick Sort, Heap Sort, Shell Sort, Counting Sort, Radix Sort, Bucket Sort
- **Searching (4):** Linear Search, Binary Search, Jump Search, Interpolation Search
- **Data Structures (10):** Array Operations, Stack, Queue (`O(n)` array-shift note), Circular Queue (`O(1)` ring buffer), Deque (`O(1)` both ends), Priority Queue (Min/Max), Linked List, Doubly Linked List, Circular Linked List, Hash Table (Separate Chaining & Linear Probing)
- **Trees & Graphs (12):** Binary Search Tree, Tree Traversals (Pre/In/Post/Level-Order), Binary Heap (Min/Max), Graph (BFS & DFS), Dijkstra's Shortest Path, Bellman-Ford Shortest Path, Floyd-Warshall All-Pairs, Prim's MST, Kruskal's MST, Disjoint Set (Union-Find), Topological Sort, Cycle Detection
- **Dynamic Programming (2):** Fibonacci (1D DP table), 0/1 Knapsack (2D DP matrix + traceback)
- **Recursion & Backtracking (4):** Tower of Hanoi, N-Queens, Sudoku Solver, Rat in a Maze

---

## Repository Structure

```text
DSA-VISUALIZER/
├── client/                  # React + Vite + Tailwind CSS frontend
│   ├── public/              # Static assets + Netlify/Cloudflare _redirects
│   ├── qa-tests/            # Vitest + React Testing Library QA suites
│   ├── src/
│   │   ├── algorithms/      # Pure step-generating functions + unit tests
│   │   ├── api/             # Fetch wrapper reading VITE_API_URL
│   │   ├── components/      # LandingPage, MainStage, Visualizers, CodeTabs, AuthModal, etc.
│   │   ├── context/         # AuthProvider
│   │   ├── data/            # Topic metadata & C++/Java/Python code snippets
│   │   ├── hooks/           # useAppRoute, useAuth, useProgress, useStepPlayer, useTheme
│   │   └── utils/           # Code tokenizer & sorting bar color helpers
│   ├── .env.example
│   └── vercel.json          # SPA rewrite rule for /visualizer refresh
├── server/                  # Node.js + Express + Mongoose API
│   ├── qa-tests/            # Supertest + mongodb-memory-server API & security suite
│   ├── src/
│   │   ├── config/          # MongoDB connection helper
│   │   ├── middleware/      # JWT requireAuth middleware
│   │   ├── models/          # User, SavedInput, Progress schemas + tests
│   │   └── routes/          # /api/auth, /api/inputs, /api/progress + tests
│   └── .env.example
├── docs/                    # Screenshots & full-flow demo recording for README
├── e2e/                     # Playwright full-stack E2E + axe-core accessibility suite
└── package.json             # Root helper scripts
```

---

## Local Setup (Windows / macOS / Linux)

### 1. Prerequisites
- **Node.js (v20+ LTS recommended)** and npm
- **Git**
- **MongoDB** — either **MongoDB Community Server** installed locally (or running via Docker) OR a free **MongoDB Atlas** cluster

On Windows with MongoDB Community Server installed as a service, start it from PowerShell if needed:
```powershell
net start MongoDB
```

### 2. Install Dependencies
Run in the repository root:
```powershell
npm install
npm --prefix client install
npm --prefix server install
```

### 3. Configure Environment Variables
Copy the example templates to `.env` files (all `.env` files are git-ignored):

- **`server/.env`** (from [`server/.env.example`](server/.env.example)):
  ```env
  PORT=5000
  CLIENT_ORIGIN=http://localhost:5173
  MONGODB_URI=mongodb://127.0.0.1:27017/dsa-visualizer
  JWT_SECRET=replace-with-a-long-random-secret
  ```
  *(If using MongoDB Atlas, replace `MONGODB_URI` with your `mongodb+srv://<username>:<password>@<cluster-url>/dsa-visualizer?retryWrites=true&w=majority` connection string.)*

- **`client/.env`** (from [`client/.env.example`](client/.env.example)):
  ```env
  VITE_API_URL=http://localhost:5000/api
  ```

### 4. Start Backend & Frontend (Two Terminals)

**Terminal 1 — Backend API:**
```powershell
npm run dev:server
```
Expected output:
```text
MongoDB connected: ...
Server listening on http://localhost:5000
```

**Terminal 2 — Frontend:**
```powershell
npm run dev:client
```

### 5. Open & Verify
- **Landing Page:** `http://localhost:5173/`
- **Visualizer Workspace:** `http://localhost:5173/visualizer`
- **API & DB Health Check:** `http://localhost:5000/api/health` (returns `"status": "ok"` and `"database": "connected"`)

Press `Ctrl + C` in each terminal to stop the servers.

### Common Troubleshooting
- **`MONGODB_URI is not set`:** Ensure `server/.env` exists (not `.env.txt`) and defines `MONGODB_URI`.
- **`connect ECONNREFUSED 127.0.0.1:27017`:** Start the local `MongoDB` service (`net start MongoDB` on Windows) or switch to a MongoDB Atlas URI.
- **`EADDRINUSE` on port `5000`:** Another backend process is running; stop it or update `PORT` in `server/.env` and `VITE_API_URL` in `client/.env`.
- **CORS error in browser:** If Vite starts on another port (such as `5174`), update `CLIENT_ORIGIN` in `server/.env` to match and restart the backend.

---

## Testing, Linting & Build

```powershell
# Core unit & API tests
npm test

# Lint & production build
npm run lint
npm run build

# Extended Vitest QA suites (algorithms, UI/playback, API/security with mongodb-memory-server)
cd client; npx vitest run --config qa.vitest.config.js
cd server; npx vitest run --config qa.vitest.config.js

# End-to-end Playwright + @axe-core/playwright accessibility suite
npx playwright test --config e2e/playwright.config.mjs --reporter=line
```

*(Note: When Playwright is run on a machine where root Playwright packages are not installed yet, run `npx playwright install chromium` once.)*

---

## Deployment Guide

1. **Database (MongoDB Atlas):**
   - Create a free M0 cluster, add a database user, whitelist network access, and copy your `MONGODB_URI`.
2. **Backend (`/server` on Render / Railway):**
   - **Root Directory:** `server`
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
   - **Environment Variables:** `MONGODB_URI`, `JWT_SECRET`, `CLIENT_ORIGIN` (your deployed frontend URL), `PORT`
3. **Frontend (`/client` on Vercel / Netlify):**
   - **Root Directory:** `client`
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
   - **Environment Variable:** `VITE_API_URL=https://<your-backend-domain>/api`
   - Both [`client/vercel.json`](client/vercel.json) and [`client/public/_redirects`](client/public/_redirects) are included so direct refreshes on `/visualizer` resolve cleanly.
