import { spawn } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'
import { MongoMemoryServer } from '../server/node_modules/mongodb-memory-server/index.js'
import mongoose from '../server/node_modules/mongoose/index.js'
import { createApp } from '../server/src/app.js'
import { connectDatabase } from '../server/src/config/db.js'
import { TOTAL_ALGORITHM_COUNT } from '../client/src/data/algorithms.js'
import { Progress } from '../server/src/models/Progress.js'
import { SavedInput } from '../server/src/models/SavedInput.js'
import { User } from '../server/src/models/User.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const BACKEND_PORT = 5055
const FRONTEND_PORT = 5175

function readEnvMongoUri() {
  const envPath = path.resolve(__dirname, '../server/.env')
  if (!fs.existsSync(envPath)) return ''
  const lines = fs.readFileSync(envPath, 'utf8').split(/\r?\n/)
  const match = lines.find((line) => line.startsWith('MONGODB_URI='))
  return match ? match.slice('MONGODB_URI='.length).trim() : ''
}

async function waitForUrl(url, timeoutMs = 20000) {
  const start = Date.now()
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(url)
      if (res.ok) return
    } catch {
      // retry
    }
    await new Promise((r) => setTimeout(r, 250))
  }
  throw new Error(`Timed out waiting for ${url}`)
}

test.describe('Full-Stack E2E, Accessibility (@axe-core/playwright) & Failure Modes', () => {
  let mongoServer
  let httpServer
  let viteProc
  let memUri

  test.beforeAll(async () => {
    const realEnvUri = readEnvMongoUri()
    mongoServer = await MongoMemoryServer.create()
    memUri = mongoServer.getUri()

    // Approved Addition 3: Confirm backend uses mongodb-memory-server and NOT server/.env database
    expect(memUri).toMatch(/^mongodb:\/\/127\.0\.0\.1:\d+\//)
    expect(memUri).not.toBe(realEnvUri)
    if (realEnvUri.includes(':27017')) {
      expect(memUri).not.toContain(':27017/')
    }

    process.env.MONGODB_URI = memUri
    process.env.JWT_SECRET = 'playwright-e2e-isolated-secret'
    process.env.CLIENT_ORIGIN = `http://127.0.0.1:${FRONTEND_PORT}`

    await connectDatabase(memUri)
    expect(mongoose.connection.readyState).toBe(1)
    expect(mongoose.connection.port).not.toBe(27017)

    const app = createApp()
    await new Promise((resolve) => {
      httpServer = app.listen(BACKEND_PORT, '127.0.0.1', resolve)
    })

    const healthRes = await fetch(`http://127.0.0.1:${BACKEND_PORT}/api/health`)
    expect(healthRes.status).toBe(200)
    const health = await healthRes.json()
    expect(health.database).toBe('connected')

    const clientDir = path.resolve(__dirname, '../client')
    const viteBin = path.resolve(clientDir, 'node_modules/vite/bin/vite.js')
    viteProc = spawn(
      process.execPath,
      [viteBin, '--host', '127.0.0.1', '--port', String(FRONTEND_PORT), '--strictPort'],
      {
        cwd: clientDir,
        stdio: 'ignore',
        env: {
          ...process.env,
          VITE_API_URL: `http://127.0.0.1:${BACKEND_PORT}/api`,
        },
      }
    )
    await waitForUrl(`http://127.0.0.1:${FRONTEND_PORT}/`)
  })

  test.beforeEach(async () => {
    await User.deleteMany({})
    await SavedInput.deleteMany({})
    await Progress.deleteMany({})
  })

  test.afterAll(async () => {
    if (viteProc && !viteProc.killed) {
      viteProc.kill('SIGKILL')
    }
    if (httpServer) {
      httpServer.closeAllConnections?.()
      httpServer.close()
    }
    await Promise.race([
      mongoose.disconnect(),
      new Promise((resolve) => setTimeout(resolve, 1000)),
    ])
    if (mongoServer) {
      await Promise.race([
        mongoServer.stop({ doCleanup: true, force: true }),
        new Promise((resolve) => setTimeout(resolve, 2000)),
      ])
    }
  })

  test('E2E-01 & UI-04: All visualizers work in Guest Mode with zero console/page errors', async ({ page }) => {
    test.setTimeout(150000)
    const consoleErrors = []
    const pageErrors = []
    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text())
    })
    page.on('pageerror', (err) => pageErrors.push(err.message))

    await page.setViewportSize({ width: 1280, height: 800 })
    await page.goto('/')

    await expect(page.getByRole('heading', { name: 'Bubble Sort' })).toBeVisible()
    await page.getByRole('button', { name: 'Step Forward' }).click()
    await expect(page.getByText(/^Step 2 \//)).toBeVisible()
    await expect(page.getByText('Active line: 6')).toBeVisible()
    await page.getByRole('tab', { name: 'Python' }).click()
    await expect(page.getByRole('tab', { name: 'Python' })).toHaveAttribute('aria-selected', 'true')
    await page.getByRole('tab', { name: 'C++' }).click()

    // Quick Sort
    await page.getByRole('button', { name: 'Quick Sort' }).first().click()
    await expect(page.getByRole('heading', { name: 'Quick Sort' })).toBeVisible()
    await expect(page.getByText(/Active line:/i)).toBeVisible()

    // Heap Sort (Day 34)
    await page.getByRole('button', { name: 'Heap Sort' }).first().click()
    await expect(page.getByRole('heading', { name: 'Heap Sort' })).toBeVisible()
    await expect(page.getByText(/Active line:/i)).toBeVisible()

    // Binary Search
    await page.getByRole('button', { name: 'Binary Search' }).first().click()
    await page.getByRole('button', { name: 'Step Forward' }).click()
    await expect(page.getByText(/^Step 2 \//)).toBeVisible()
    await expect(page.getByText(/Active line:/i)).toBeVisible()

    // Array Operations
    await page.getByRole('button', { name: 'Array Operations' }).first().click()
    await page.getByRole('button', { name: 'Insert', exact: true }).click()
    await expect(page.getByText(/Inserted 99 at index 1/i)).toBeVisible()
    await page.getByRole('button', { name: 'Traverse', exact: true }).click()
    await expect(page.getByText(/Traversal complete/i)).toBeVisible()
    await expect(page.getByText(/Active line:/i)).toBeVisible()

    // Stack
    await page.getByRole('button', { name: 'Stack' }).first().click()
    await page.getByRole('button', { name: 'Push' }).click()
    await expect(page.getByText(/Pushed 64/i)).toBeVisible()

    // Queue (BUG-07 O(n) note + Dequeue)
    await page.getByRole('button', { name: 'Queue' }).first().click()
    await expect(page.getByText('O(n) shift', { exact: true })).toBeVisible()
    await expect(page.getByText(/shifts remaining items on dequeue/i)).toBeVisible()
    await page.getByRole('button', { name: 'Dequeue' }).click()
    await expect(page.getByText(/Dequeued 12/i)).toBeVisible()
    await expect(page.getByText(/Active line:/i)).toBeVisible()

    // Circular Queue (Day 30 O(1) wrap-around ring)
    await page.getByRole('button', { name: 'Circular Queue' }).first().click()
    await page.getByRole('button', { name: 'Wrap-Around Demo' }).click()
    await expect(page.getByText(/Front element at slot \[2\] is 30/i)).toBeVisible({ timeout: 15000 })
    await expect(page.getByText(/Active line:/i)).toBeVisible()

    // Linked List
    await page.getByRole('button', { name: 'Linked List' }).first().click()
    await page.getByRole('button', { name: 'Insert Head' }).click()
    await expect(page.getByText(/Inserted 45 at head/i)).toBeVisible()

    // Hash Table (Day 35)
    await page.getByRole('button', { name: 'Hash Table' }).first().click()
    await page.getByRole('button', { name: 'Linear Probing' }).click()
    await page.getByRole('button', { name: 'Collision Demo' }).click()
    await expect(page.getByText(/Found 16 at slot \[4\]/i)).toBeVisible({ timeout: 15000 })
    await expect(page.getByText(/Active line:/i)).toBeVisible()

    // BST
    await page.getByRole('button', { name: 'Binary Search Tree' }).first().click()
    await page.getByRole('button', { name: 'inorder' }).click()
    await expect(page.getByText('Traversal Output:')).toBeVisible()
    await expect(page.getByText(/Active line:/i)).toBeVisible()

    // Binary Heap (Day 34)
    await page.getByRole('button', { name: 'Binary Heap' }).first().click()
    await page.getByRole('button', { name: 'Build Heap' }).click()
    await expect(page.getByText(/Built valid Min Heap/i)).toBeVisible({ timeout: 15000 })
    await expect(page.getByText(/Active line:/i)).toBeVisible()

    // Graph BFS
    await page.getByRole('button', { name: 'Graph (BFS & DFS)' }).first().click()
    await page.getByRole('button', { name: 'Step Forward' }).click()
    await expect(page.getByText(/Dequeued A/i)).toBeVisible()
    await expect(page.getByText('Active line: 6')).toBeVisible()

    // Dijkstra's Shortest Path (Day 36)
    await page.getByRole('button', { name: "Dijkstra's Shortest Path" }).first().click()
    await page.getByRole('button', { name: 'Step Forward' }).click()
    await expect(page.getByText(/Popped min-distance node A/i)).toBeVisible()
    await expect(page.getByText('Active line: 7')).toBeVisible()

    // Fibonacci (DP) & 0/1 Knapsack (Day 37)
    await page.getByRole('button', { name: 'Fibonacci (DP)' }).first().click()
    await page.getByRole('button', { name: 'Step Forward' }).click()
    await expect(page.getByText(/Base case: set dp\[0\] = 0/i)).toBeVisible()
    await expect(page.getByText('Active line: 4')).toBeVisible()

    await page.getByRole('button', { name: '0/1 Knapsack' }).first().click()
    await page.getByRole('button', { name: 'Step Forward' }).click()
    await expect(page.getByText(/Capacity 0 cannot hold A/i)).toBeVisible()
    await expect(page.getByText('Active line: 6')).toBeVisible()

    // Priority 2: Deque & Priority Queue
    await page.getByRole('button', { name: 'Deque (Double-Ended Queue)' }).first().click()
    await page.getByRole('button', { name: 'Push Front' }).click()
    await expect(page.getByText(/Pushed 15 at front slot 5/i)).toBeVisible({ timeout: 15000 })
    await expect(page.getByText('Active line: 9')).toBeVisible()

    await page.getByRole('button', { name: 'Priority Queue' }).first().click()
    await page.getByRole('button', { name: 'Enqueue' }).click()
    await expect(page.getByText(/Enqueue complete: "Patch" \(p=0\)/i)).toBeVisible({ timeout: 15000 })
    await expect(page.getByText('Active line: 6')).toBeVisible()

    // Priority 2 Day 2: Doubly & Circular Linked Lists
    await page.getByRole('button', { name: 'Doubly Linked List' }).first().click()
    await page.getByRole('button', { name: 'Insert Tail' }).click()
    await expect(page.getByText(/Appended 25 at tail in O\(1\)/i)).toBeVisible({ timeout: 15000 })
    await expect(page.getByText('Active line: 11, 12')).toBeVisible()

    await page.getByRole('button', { name: 'Circular Linked List' }).first().click()
    await page.getByRole('button', { name: 'Insert Tail' }).click()
    await expect(page.getByText(/Inserted 40 as new tail/i)).toBeVisible({ timeout: 15000 })
    await expect(page.getByText('Active line: 10, 11')).toBeVisible()

    // Priority 2 Day 3: Tree Traversals
    await page.getByRole('button', { name: 'Tree Traversals' }).first().click()
    await page.getByRole('button', { name: 'Preorder (N-L-R)' }).click()
    await page.getByRole('button', { name: 'Step Forward' }).click()
    await expect(page.getByText(/Preorder visit Root \(10\)/i)).toBeVisible()
    await expect(page.getByText('Active line: 5')).toBeVisible()

    // Priority 2 Day 4: Shell, Counting, Radix, Bucket Sort
    for (const [sortName, activeLineText] of [
      ['Shell Sort', 'Active line: 3'],
      ['Counting Sort', 'Active line: 5'],
      ['Radix Sort', 'Active line: 6'],
      ['Bucket Sort', 'Active line: 8, 9'],
    ]) {
      await page.getByRole('button', { name: sortName }).first().click()
      await expect(page.getByRole('heading', { name: sortName })).toBeVisible()
      await expect(page.getByText(activeLineText)).toBeVisible()
    }

    // Priority 2 Day 5: Jump & Interpolation Search
    await page.getByRole('button', { name: 'Jump Search' }).first().click()
    await page.getByRole('button', { name: 'Step Forward' }).click()
    await expect(page.getByText(/Jump check at block end/i)).toBeVisible()
    await expect(page.getByText('Active line: 4, 5')).toBeVisible()

    await page.getByRole('button', { name: 'Interpolation Search' }).first().click()
    await page.getByRole('button', { name: 'Step Forward' }).click()
    await expect(page.getByText(/Probing interpolated index/i)).toBeVisible()
    await expect(page.getByText('Active line: 5, 6')).toBeVisible()

    // Priority 2 Day 6: Tower of Hanoi & N-Queens
    await page.getByRole('button', { name: 'Tower of Hanoi' }).first().click()
    await page.getByRole('button', { name: 'Step Forward' }).click()
    await expect(page.getByText(/Recursively moving top 2 disks/i)).toBeVisible()
    await expect(page.getByText('Active line: 7')).toBeVisible()

    await page.getByRole('button', { name: 'N-Queens' }).first().click()
    await page.getByRole('button', { name: 'Step Forward' }).click()
    await expect(page.getByText(/Placed queen at \(0, 0\)/i)).toBeVisible()
    await expect(page.getByText('Active line: 11')).toBeVisible()

    // Priority 2 Day 7: Sudoku Solver & Rat in a Maze
    await page.getByRole('button', { name: 'Sudoku Solver' }).first().click()
    await page.getByRole('button', { name: 'Step Forward' }).click()
    await expect(page.getByText(/Placed 2 at \(1, 2\)/i)).toBeVisible()
    await expect(page.getByText('Active line: 14')).toBeVisible()

    await page.getByRole('button', { name: 'Rat in a Maze' }).first().click()
    await page.getByRole('button', { name: 'Step Forward' }).click()
    await expect(page.getByText(/Entered start cell \(0, 0\)/i)).toBeVisible()
    await expect(page.getByText('Active line: 5')).toBeVisible()

    // Priority 2 Day 8: Bellman-Ford & Floyd-Warshall
    await page.getByRole('button', { name: 'Bellman-Ford Shortest Path' }).first().click()
    await page.getByRole('button', { name: 'Step Forward' }).click()
    await expect(page.getByText(/Starting edge-relaxation round 1/i)).toBeVisible()
    await expect(page.getByText('Active line: 4')).toBeVisible()

    await page.getByRole('button', { name: 'Floyd-Warshall All-Pairs' }).first().click()
    await page.getByRole('button', { name: 'Step Forward' }).click()
    await expect(page.getByText(/Considering paths via intermediate vertex k = A/i)).toBeVisible()
    await expect(page.getByText('Active line: 3')).toBeVisible()

    // Priority 2 Final 5: Disjoint Set, Prim, Kruskal, Topological Sort, Cycle Detection
    await page.getByRole('button', { name: 'Disjoint Set (Union-Find)' }).first().click()
    await page.getByRole('button', { name: 'Union (A, B)' }).click()
    await expect(page.getByText(/Union by rank: attached root 1 under root 0/i)).toBeVisible({ timeout: 15000 })
    await expect(page.getByText('Active line: 12')).toBeVisible()

    await page.getByRole('button', { name: "Prim's MST" }).first().click()
    await page.getByRole('button', { name: 'Step Forward' }).click()
    await expect(page.getByText(/Added start vertex A to MST/i)).toBeVisible()
    await expect(page.getByText('Active line: 8')).toBeVisible()

    await page.getByRole('button', { name: "Kruskal's MST" }).first().click()
    await page.getByRole('button', { name: 'Step Forward' }).click()
    await expect(page.getByText(/Accepted B-C/i)).toBeVisible()
    await expect(page.getByText('Active line: 8')).toBeVisible()

    await page.getByRole('button', { name: 'Topological Sort' }).first().click()
    await page.getByRole('button', { name: 'Step Forward' }).click()
    await expect(page.getByText(/Seeded queue with zero in-degree vertices/i)).toBeVisible()
    await expect(page.getByText('Active line: 4')).toBeVisible()

    await page.getByRole('button', { name: 'Cycle Detection' }).first().click()
    await page.getByRole('button', { name: 'Step Forward' }).click()
    await expect(page.getByText(/Entered A -> marked Visiting/i)).toBeVisible()
    await expect(page.getByText('Active line: 2')).toBeVisible()

    expect(consoleErrors).toEqual([])
    expect(pageErrors).toEqual([])
  })

  test('E2E-02: Full Sign Up -> Save Input -> Load & Run -> Progress -> Reload -> Log Out -> Log In', async ({ page }) => {
    const consoleErrors = []
    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text())
    })

    await page.setViewportSize({ width: 1280, height: 800 })
    await page.goto('/')

    // 1. Verify BUG-01 inline validation works in real browser, then sign up
    await page.locator('header').getByRole('button', { name: 'Sign up' }).click()
    await page.getByLabel('Name').fill('Sahithya QA')
    await page.getByLabel('Email').fill('bad-email')
    await page.getByLabel('Password').fill('password123')
    await page.locator('[role="dialog"] button[type="submit"]').click()
    await expect(page.getByText('Please enter a valid email address.')).toBeVisible()

    await page.getByLabel('Email').fill('sahithya@qa.dev')
    await page.locator('[role="dialog"] button[type="submit"]').click()

    await expect(page.getByText('Sahithya QA')).toBeVisible()
    await expect(page.getByText(`0/${TOTAL_ALGORITHM_COUNT}`)).toBeVisible()

    // 2. Enter custom array and save it
    const arrayInput = page.getByLabel(/Custom Array/i)
    await arrayInput.fill('25, 10, 35, 5')
    await page.getByRole('button', { name: 'Apply' }).click()
    await page.getByLabel('Saved input label').fill('My QA Array')
    await page.getByRole('button', { name: 'Save Current Input' }).click()
    await expect(page.getByText('My QA Array')).toBeVisible()

    // 3. Randomize then load saved input & step through it
    await page.getByRole('button', { name: 'Randomize' }).click()
    await page.getByRole('button', { name: 'Load' }).click()
    await expect(arrayInput).toHaveValue('25, 10, 35, 5')
    await page.getByRole('button', { name: 'Play' }).click()
    await expect(page.getByText('Bubble Sort complete!')).toBeVisible({ timeout: 15000 })

    // 4. Mark as Learned and check progress
    await page.getByRole('button', { name: 'Mark as Learned' }).click()
    await expect(page.getByRole('button', { name: 'Learned' })).toBeVisible()
    await expect(page.getByText(`1/${TOTAL_ALGORITHM_COUNT}`)).toBeVisible()
    await expect(page.getByText('Done')).toBeVisible()

    // 5. Reload page -> session, saved input, and progress persist
    await page.reload()
    await expect(page.getByText('Sahithya QA')).toBeVisible()
    await expect(page.getByText(`1/${TOTAL_ALGORITHM_COUNT}`)).toBeVisible()
    await expect(page.getByText('My QA Array')).toBeVisible()

    // 6. Log out -> guest mode restored, progress hidden
    await page.getByRole('button', { name: 'Log out' }).click()
    await expect(page.getByText('Guest Mode')).toBeVisible()
    await expect(page.getByText(`1/${TOTAL_ALGORITHM_COUNT}`)).toBeHidden()

    // 7. Log back in -> saved input & progress restored
    await page.locator('header').getByRole('button', { name: 'Log in' }).click()
    await page.getByLabel('Email').fill('sahithya@qa.dev')
    await page.getByLabel('Password').fill('password123')
    await page.locator('[role="dialog"] button[type="submit"]').click()

    await expect(page.getByText(`1/${TOTAL_ALGORITHM_COUNT}`)).toBeVisible()
    await expect(page.getByText('My QA Array')).toBeVisible()
    expect(consoleErrors).toEqual([])
  })

  test('UI-01 & Addition 4: Light default, Dark persistence & @axe-core/playwright desktop contrast audit', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 })
    await page.goto('/')

    const hasDarkInitially = await page.evaluate(() => document.documentElement.classList.contains('dark'))
    expect(hasDarkInitially).toBe(false)

    const axeLightDesktop = await new AxeBuilder({ page }).analyze()
    expect(axeLightDesktop.violations, JSON.stringify(axeLightDesktop.violations, null, 2)).toEqual([])

    // Toggle Dark Theme & verify pre-paint .dark (BUG-05) before React mounts
    await page.getByRole('button', { name: /Switch to dark theme/i }).click()
    await page.route('**/src/main.jsx*', (route) =>
      route.fulfill({ status: 200, contentType: 'application/javascript', body: '' })
    )
    await page.reload()
    const hasDarkBeforeReact = await page.evaluate(() => document.documentElement.classList.contains('dark'))
    expect(hasDarkBeforeReact).toBe(true)
    await page.unroute('**/src/main.jsx*')

    // Reload normally with React mounted & verify persistence + contrast
    await page.reload()
    const hasDarkAfterReload = await page.evaluate(() => document.documentElement.classList.contains('dark'))
    expect(hasDarkAfterReload).toBe(true)
    await page.waitForTimeout(250)

    const axeDarkDesktop = await new AxeBuilder({ page }).analyze()
    expect(axeDarkDesktop.violations, JSON.stringify(axeDarkDesktop.violations, null, 2)).toEqual([])

    // Hover state regression check for BUG-02 (dark:hover:bg-teal-800)
    await page.getByRole('button', { name: 'Play' }).hover()
    const axeDarkHover = await new AxeBuilder({ page }).analyze()
    expect(axeDarkHover.violations, JSON.stringify(axeDarkHover.violations, null, 2)).toEqual([])
  })

  test('UI-02, UI-03 & Addition 4: Desktop/Mobile overflow, Drawer Escape, Keyboard & AuthModal axe audit', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 })
    await page.goto('/')

    const desktopOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth
    )
    expect(desktopOverflow).toBe(false)

    // Keyboard shortcuts: ArrowRight & Space
    await page.locator('body').press('ArrowRight')
    await expect(page.getByText(/^Step 2 \//)).toBeVisible()

    // Sidebar collapse & live search (Day 27)
    const sidebar = page.locator('aside')
    const sortingToggle = sidebar.getByRole('button', { name: /Sorting/i })
    await sortingToggle.click()
    await expect(sortingToggle).toHaveAttribute('aria-expanded', 'false')
    await expect(sidebar.getByRole('button', { name: 'Quick Sort' })).toBeHidden()
    await sortingToggle.click()
    await expect(sortingToggle).toHaveAttribute('aria-expanded', 'true')

    const topicSearch = sidebar.getByLabel('Search topics')
    await topicSearch.fill('binary search')
    await expect(sidebar.getByRole('button', { name: 'Binary Search', exact: true })).toBeVisible()
    await expect(sidebar.getByRole('button', { name: 'Stack', exact: true })).toBeHidden()
    await sidebar.getByRole('button', { name: 'Clear topic search' }).click()
    await expect(topicSearch).toHaveValue('')

    // Open AuthModal & run axe-core on dialog in Light Mode
    await page.locator('header').getByRole('button', { name: 'Log in' }).click()
    const axeModalLight = await new AxeBuilder({ page }).analyze()
    expect(axeModalLight.violations, JSON.stringify(axeModalLight.violations, null, 2)).toEqual([])
    await page.keyboard.press('Escape')
    await expect(page.getByRole('dialog')).toBeHidden()

    // Mobile Viewport (375x812): drawer open/close & overflow + axe-core Light Mode
    await page.setViewportSize({ width: 375, height: 812 })
    const mobileOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth
    )
    expect(mobileOverflow).toBe(false)

    const toggleNav = page.locator('header button[aria-expanded]')
    await toggleNav.click()
    await expect(toggleNav).toHaveAttribute('aria-expanded', 'true')
    await expect(toggleNav).toHaveText('Close')
    await page.keyboard.press('Escape')
    await expect(toggleNav).toHaveAttribute('aria-expanded', 'false')
    await expect(toggleNav).toHaveText('Topics')

    const axeLightMobile = await new AxeBuilder({ page }).analyze()
    expect(axeLightMobile.violations, JSON.stringify(axeLightMobile.violations, null, 2)).toEqual([])

    // Dark Mobile (375x812) axe-core scan
    await page.getByRole('button', { name: /Switch to dark theme/i }).click()
    await expect(page.locator('html')).toHaveClass(/\bdark\b/)
    await page.waitForTimeout(250)
    const axeDarkMobile = await new AxeBuilder({ page }).analyze()
    expect(axeDarkMobile.violations, JSON.stringify(axeDarkMobile.violations, null, 2)).toEqual([])

    // Dark AuthModal axe-core scan (Desktop)
    await page.setViewportSize({ width: 1280, height: 800 })
    await page.locator('header').getByRole('button', { name: 'Log in' }).click()
    const axeModalDark = await new AxeBuilder({ page }).analyze()
    expect(axeModalDark.violations, JSON.stringify(axeModalDark.violations, null, 2)).toEqual([])
    await page.keyboard.press('Escape')
    await expect(page.getByRole('dialog')).toBeHidden()
  })

  test('FAIL-01 & FAIL-03: Server down and slow network behavior in browser', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 })
    await page.goto('/')

    await page.route('**/api/auth/login', async (route) => {
      await new Promise((r) => setTimeout(r, 800))
      await route.abort('connectionrefused')
    })

    await page.locator('header').getByRole('button', { name: 'Log in' }).click()
    await page.getByLabel('Email').fill('a@b.com')
    await page.getByLabel('Password').fill('password123')
    const submit = page.locator('[role="dialog"] button[type="submit"]')
    await submit.click()

    await expect(submit).toBeDisabled()
    await expect(page.getByText(/Cannot reach server/i)).toBeVisible()
    await page.keyboard.press('Escape')

    // Guest visualizers continue working cleanly after server failure
    await page.getByRole('button', { name: 'Step Forward' }).click()
    await expect(page.getByText(/^Step 2 \//)).toBeVisible()
  })
})
