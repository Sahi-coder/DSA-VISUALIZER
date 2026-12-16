# DSA Visualizer

A full-stack Data Structures & Algorithms (DSA) Visualizer built in JavaScript as a structured learning project.

Every algorithm runs as a **pure JavaScript function** in the frontend that returns an immutable list of step snapshots, and the React UI acts as a deterministic playback engine (`Play`, `Pause`, `Step Back`, `Step Forward`, `Reset`, `Speed`, and keyboard shortcuts) with synchronized C++, Java, and Python code tabs (`CodeTabs`). All visualizers work in **Guest Mode** without logging in; signing in unlocks saved custom inputs and learning progress tracking.

---

## Tech Stack
- **Frontend (`/client`):** React, Vite, Tailwind CSS (Light theme default + Dark theme toggle, calm solid colors)
- **Backend (`/server`):** Node.js, Express
- **Database:** MongoDB with Mongoose
- **Auth:** JWT (`jsonwebtoken`) + password hashing (`bcryptjs`)

---

## Implemented Visualizers (20 Priority 1 Topics)
- **Sorting:** Bubble Sort, Selection Sort, Insertion Sort, Merge Sort, Quick Sort, Heap Sort
- **Searching:** Linear Search, Binary Search (with ascending sort check)
- **Data Structures:** Array Operations (`update`, `insert`, `delete`, `traverse`), Stack (`push`, `pop`, `peek`), Queue (`enqueue`, `dequeue`, `front`), Circular Queue (modulo ring buffer, `O(1)` dequeue), Linked List (`insertHead`, `insertTail`, `delete`, `search`), Hash Table (Separate Chaining & Linear Probing)
- **Trees & Graphs:** Binary Search Tree (`insert`, `search`, `inorder`, `preorder`, `postorder`), Binary Heap (Min/Max Heap + bottom-up `O(n)` build), Graph (`BFS` with Queue & `DFS` with Stack), Dijkstra's Shortest Path (weighted graph + priority queue relaxation)
- **Dynamic Programming:** Fibonacci (1D DP table), 0/1 Knapsack (2D DP matrix + item traceback)

---

## Repository Structure
```text
DSA-VISUALIZER/
├── client/                 # React + Vite + Tailwind CSS frontend
│   ├── src/algorithms/     # Pure step-generating functions + unit tests
│   ├── src/components/     # Visualizers, SVG views, AuthModal, SavedInputsPanel
│   ├── src/context/        # AuthProvider
│   └── src/hooks/          # useStepPlayer, useTheme, useAuth, useProgress
├── server/                 # Node.js + Express + Mongoose API
│   ├── src/config/         # MongoDB connection helper
│   ├── src/middleware/     # JWT requireAuth middleware
│   ├── src/models/         # User, SavedInput, Progress schemas
│   └── src/routes/         # /api/auth, /api/inputs, /api/progress + tests
├── PLAN.md                 # 20-day learning roadmap
├── LEARNING_LOG.md         # Daily log of work, concepts, and problems solved
└── package.json            # Root convenience scripts
```

---

## Local Setup

### 1. Install Dependencies
```powershell
npm --prefix client install
npm --prefix server install
```

### 2. Configure Environment Variables
Copy the example templates to `.env` files (both `.env` files are git-ignored):
- `server/.env` (from [`server/.env.example`](server/.env.example)):
  ```env
  PORT=5000
  CLIENT_ORIGIN=http://localhost:5173
  MONGODB_URI=mongodb://127.0.0.1:27017/dsa-visualizer
  JWT_SECRET=replace-with-a-long-random-secret
  ```
- `client/.env` (optional locally; defaults to `http://localhost:5000/api`, template in [`client/.env.example`](client/.env.example)):
  ```env
  VITE_API_URL=http://localhost:5000/api
  ```

### 3. Run Locally
Start the frontend (works standalone in Guest Mode):
```powershell
npm run dev:client
```

Start the backend API (requires a running local MongoDB or MongoDB Atlas URI in `server/.env`):
```powershell
npm run dev:server
```

---

## Testing, Linting & Build
```powershell
npm test        # Runs all client algorithm tests + server model/API tests
npm run lint    # Runs oxlint across /client
npm run build   # Builds production frontend bundle into client/dist/
```

---

## Deployment Guide

1. **Database (MongoDB Atlas):**
   - Create a free cluster in MongoDB Atlas and copy your connection string into `MONGODB_URI`.
2. **Backend (`/server` on Render / Railway):**
   - Root Directory: `server`
   - Build Command: `npm install`
   - Start Command: `npm start`
   - Environment Variables: `MONGODB_URI`, `JWT_SECRET` (strong random string), `CLIENT_ORIGIN` (your deployed frontend URL), `PORT` (provided automatically by host or `5000`).
3. **Frontend (`/client` on Vercel / Netlify):**
   - Root Directory: `client`
   - Build Command: `npm run build`
   - Output Directory: `dist`
   - Environment Variable: `VITE_API_URL=https://<your-backend-domain>/api`
