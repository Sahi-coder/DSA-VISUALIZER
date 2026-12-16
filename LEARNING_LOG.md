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
