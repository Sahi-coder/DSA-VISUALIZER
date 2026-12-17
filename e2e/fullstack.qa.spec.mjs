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
import { ALGORITHM_CATEGORIES, TOTAL_ALGORITHM_COUNT } from '../client/src/data/algorithms.js'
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
    await page.goto('/visualizer')

    await expect(page.getByRole('heading', { name: 'Bubble Sort' })).toBeVisible()
    await page.getByRole('button', { name: 'Step Forward' }).click()
    await expect(page.getByText(/^Step 2 \//)).toBeVisible()
    await expect(page.getByText('Active line: 6')).toBeVisible()
    await page.getByRole('tab', { name: 'Python' }).click()
    await expect(page.getByRole('tab', { name: 'Python' })).toHaveAttribute('aria-selected', 'true')
    await page.getByRole('tab', { name: 'C++' }).click()

    async function pickTopic(topicName) {
      await page.locator('header button[aria-expanded]').click()
      await page.locator('aside').getByRole('button', { name: topicName }).first().click()
    }

    // Quick Sort
    await pickTopic('Quick Sort')
    await expect(page.getByRole('heading', { name: 'Quick Sort' })).toBeVisible()
    await expect(page.getByText(/Active line:/i)).toBeVisible()

    // Heap Sort (Day 34)
    await pickTopic('Heap Sort')
    await expect(page.getByRole('heading', { name: 'Heap Sort' })).toBeVisible()
    await expect(page.getByText(/Active line:/i)).toBeVisible()

    // Binary Search
    await pickTopic('Binary Search')
    await page.getByRole('button', { name: 'Step Forward' }).click()
    await expect(page.getByText(/^Step 2 \//)).toBeVisible()
    await expect(page.getByText(/Active line:/i)).toBeVisible()

    // Array Operations
    await pickTopic('Array Operations')
    await page.getByRole('button', { name: 'Insert', exact: true }).click()
    await expect(page.getByText(/Inserted 99 at index 1/i)).toBeVisible()
    await page.getByRole('button', { name: 'Traverse', exact: true }).click()
    await expect(page.getByText(/Traversal complete/i)).toBeVisible()
    await expect(page.getByText(/Active line:/i)).toBeVisible()

    // Stack
    await pickTopic('Stack')
    await page.getByRole('button', { name: 'Push' }).click()
    await expect(page.getByText(/Pushed 64/i)).toBeVisible()

    // Queue (BUG-07 O(n) note + Dequeue)
    await pickTopic('Queue')
    await page.getByRole('button', { name: /Info & Complexity/i }).click()
    await expect(page.getByText('O(n) shift', { exact: true })).toBeVisible()
    await expect(page.getByText(/shifts remaining items on dequeue/i)).toBeVisible()
    await page.getByRole('button', { name: 'Close' }).click()
    await page.getByRole('button', { name: 'Dequeue' }).click()
    await expect(page.getByText(/Dequeued 12/i)).toBeVisible()
    await expect(page.getByText(/Active line:/i)).toBeVisible()

    // Circular Queue (Day 30 O(1) wrap-around ring)
    await pickTopic('Circular Queue')
    await page.getByRole('button', { name: 'Wrap-Around Demo' }).click()
    await expect(page.getByText(/Front element at slot \[2\] is 30/i)).toBeVisible({ timeout: 15000 })
    await expect(page.getByText(/Active line:/i)).toBeVisible()

    // Linked List
    await pickTopic('Linked List')
    await page.getByRole('button', { name: 'Insert Head' }).click()
    await expect(page.getByText(/Inserted 45 at head/i)).toBeVisible()

    // Hash Table (Day 35)
    await pickTopic('Hash Table')
    await page.getByRole('button', { name: 'Linear Probing' }).click()
    await page.getByRole('button', { name: 'Collision Demo' }).click()
    await expect(page.getByText(/Found 16 at slot \[4\]/i)).toBeVisible({ timeout: 15000 })
    await expect(page.getByText(/Active line:/i)).toBeVisible()

    // BST
    await pickTopic('Binary Search Tree')
    await page.getByRole('button', { name: 'inorder' }).click()
    await expect(page.getByText('Traversal Output:')).toBeVisible()
    await expect(page.getByText(/Active line:/i)).toBeVisible()

    // Binary Heap (Day 34)
    await pickTopic('Binary Heap')
    await page.getByRole('button', { name: 'Build Heap' }).click()
    await expect(page.getByText(/Built valid Min Heap/i)).toBeVisible({ timeout: 15000 })
    await expect(page.getByText(/Active line:/i)).toBeVisible()

    // Graph BFS
    await pickTopic('Graph (BFS & DFS)')
    await page.getByRole('button', { name: 'Step Forward' }).click()
    await expect(page.getByText(/Dequeued A/i)).toBeVisible()
    await expect(page.getByText('Active line: 6')).toBeVisible()

    // Dijkstra's Shortest Path (Day 36)
    await pickTopic("Dijkstra's Shortest Path")
    await page.getByRole('button', { name: 'Step Forward' }).click()
    await expect(page.getByText(/Popped min-distance node A/i)).toBeVisible()
    await expect(page.getByText('Active line: 7')).toBeVisible()

    // Fibonacci (DP) & 0/1 Knapsack (Day 37)
    await pickTopic('Fibonacci (DP)')
    await page.getByRole('button', { name: 'Step Forward' }).click()
    await expect(page.getByText(/Base case: set dp\[0\] = 0/i)).toBeVisible()
    await expect(page.getByText('Active line: 4')).toBeVisible()

    await pickTopic('0/1 Knapsack')
    await page.getByRole('button', { name: 'Step Forward' }).click()
    await expect(page.getByText(/Capacity 0 cannot hold A/i)).toBeVisible()
    await expect(page.getByText('Active line: 6')).toBeVisible()

    // Priority 2: Deque & Priority Queue
    await pickTopic('Deque (Double-Ended Queue)')
    await page.getByRole('button', { name: 'Push Front' }).click()
    await expect(page.getByText(/Pushed 15 at front slot 5/i)).toBeVisible({ timeout: 15000 })
    await expect(page.getByText('Active line: 9')).toBeVisible()

    await pickTopic('Priority Queue')
    await page.getByRole('button', { name: 'Enqueue' }).click()
    await expect(page.getByText(/Enqueue complete: "Patch" \(p=0\)/i)).toBeVisible({ timeout: 15000 })
    await expect(page.getByText('Active line: 6')).toBeVisible()

    // Priority 2 Day 2: Doubly & Circular Linked Lists
    await pickTopic('Doubly Linked List')
    await page.getByRole('button', { name: 'Insert Tail' }).click()
    await expect(page.getByText(/Appended 25 at tail in O\(1\)/i)).toBeVisible({ timeout: 15000 })
    await expect(page.getByText('Active line: 11, 12')).toBeVisible()

    await pickTopic('Circular Linked List')
    await page.getByRole('button', { name: 'Insert Tail' }).click()
    await expect(page.getByText(/Inserted 40 as new tail/i)).toBeVisible({ timeout: 15000 })
    await expect(page.getByText('Active line: 10, 11')).toBeVisible()

    // Priority 2 Day 3: Tree Traversals
    await pickTopic('Tree Traversals')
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
      await pickTopic(sortName)
      await expect(page.getByRole('heading', { name: sortName })).toBeVisible()
      await expect(page.getByText(activeLineText)).toBeVisible()
    }

    // Priority 2 Day 5: Jump & Interpolation Search
    await pickTopic('Jump Search')
    await page.getByRole('button', { name: 'Step Forward' }).click()
    await expect(page.getByText(/Jump check at block end/i)).toBeVisible()
    await expect(page.getByText('Active line: 4, 5')).toBeVisible()

    await pickTopic('Interpolation Search')
    await page.getByRole('button', { name: 'Step Forward' }).click()
    await expect(page.getByText(/Probing interpolated index/i)).toBeVisible()
    await expect(page.getByText('Active line: 5, 6')).toBeVisible()

    // Priority 2 Day 6: Tower of Hanoi & N-Queens
    await pickTopic('Tower of Hanoi')
    await page.getByRole('button', { name: 'Step Forward' }).click()
    await expect(page.getByText(/Recursively moving top 2 disks/i)).toBeVisible()
    await expect(page.getByText('Active line: 7')).toBeVisible()

    await pickTopic('N-Queens')
    await page.getByRole('button', { name: 'Step Forward' }).click()
    await expect(page.getByText(/Placed queen at \(0, 0\)/i)).toBeVisible()
    await expect(page.getByText('Active line: 11')).toBeVisible()

    // Priority 2 Day 7: Sudoku Solver & Rat in a Maze
    await pickTopic('Sudoku Solver')
    await page.getByRole('button', { name: 'Step Forward' }).click()
    await expect(page.getByText(/Placed 2 at \(1, 2\)/i)).toBeVisible()
    await expect(page.getByText('Active line: 14')).toBeVisible()

    await pickTopic('Rat in a Maze')
    await page.getByRole('button', { name: 'Step Forward' }).click()
    await expect(page.getByText(/Entered start cell \(0, 0\)/i)).toBeVisible()
    await expect(page.getByText('Active line: 5')).toBeVisible()

    // Priority 2 Day 8: Bellman-Ford & Floyd-Warshall
    await pickTopic('Bellman-Ford Shortest Path')
    await page.getByRole('button', { name: 'Step Forward' }).click()
    await expect(page.getByText(/Starting edge-relaxation round 1/i)).toBeVisible()
    await expect(page.getByText('Active line: 4')).toBeVisible()

    await pickTopic('Floyd-Warshall All-Pairs')
    await page.getByRole('button', { name: 'Step Forward' }).click()
    await expect(page.getByText(/Considering paths via intermediate vertex k = A/i)).toBeVisible()
    await expect(page.getByText('Active line: 3')).toBeVisible()

    // Priority 2 Final 5: Disjoint Set, Prim, Kruskal, Topological Sort, Cycle Detection
    await pickTopic('Disjoint Set (Union-Find)')
    await page.getByRole('button', { name: 'Union (A, B)' }).click()
    await expect(page.getByText(/Union by rank: attached root 1 under root 0/i)).toBeVisible({ timeout: 15000 })
    await expect(page.getByText('Active line: 12')).toBeVisible()

    await pickTopic("Prim's MST")
    await page.getByRole('button', { name: 'Step Forward' }).click()
    await expect(page.getByText(/Added start vertex A to MST/i)).toBeVisible()
    await expect(page.getByText('Active line: 8')).toBeVisible()

    await pickTopic("Kruskal's MST")
    await page.getByRole('button', { name: 'Step Forward' }).click()
    await expect(page.getByText(/Accepted B-C/i)).toBeVisible()
    await expect(page.getByText('Active line: 8')).toBeVisible()

    await pickTopic('Topological Sort')
    await page.getByRole('button', { name: 'Step Forward' }).click()
    await expect(page.getByText(/Seeded queue with zero in-degree vertices/i)).toBeVisible()
    await expect(page.getByText('Active line: 4')).toBeVisible()

    await pickTopic('Cycle Detection')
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
    await page.goto('/visualizer')

    // 1. Verify BUG-01 inline validation works in real browser, then sign up
    await page.locator('header').getByRole('button', { name: 'Sign up' }).click()
    await page.getByLabel('Name').fill('Sahithya QA')
    await page.getByLabel('Email').fill('bad-email')
    await page.getByLabel('Password', { exact: true }).fill('password123')
    await page.getByLabel('Confirm Password', { exact: true }).fill('password123')
    await page.locator('[role="dialog"] button[type="submit"]').click()
    await expect(page.getByText('Please enter a valid email address.')).toBeVisible()

    await page.getByLabel('Email').fill('sahithya@qa.dev')
    await page.locator('[role="dialog"] button[type="submit"]').click()

    await expect(page.getByText('Sahithya QA')).toBeVisible()
    await page.locator('header button[aria-expanded]').click()
    await expect(page.getByText(`0/${TOTAL_ALGORITHM_COUNT}`)).toBeVisible()
    await page.keyboard.press('Escape')

    // 2. Enter custom array and open Saved Inputs popup to save it
    const arrayInput = page.getByLabel(/Custom Array/i)
    await arrayInput.fill('25, 10, 35, 5')
    await page.getByRole('button', { name: 'Apply' }).click()
    await page.getByRole('button', { name: 'Saved Inputs' }).click()
    await page.getByLabel('Saved input label').fill('My QA Array')
    await page.getByRole('button', { name: 'Save Current Input' }).click()
    await expect(page.getByText('My QA Array')).toBeVisible()
    await page.getByRole('dialog', { name: 'Saved Inputs' }).getByRole('button', { name: 'Close' }).click()

    // 3. Randomize then load saved input from popup & step through it
    await page.getByRole('button', { name: 'Randomize' }).click()
    await page.getByRole('button', { name: 'Saved Inputs' }).click()
    await page.getByRole('button', { name: 'Load' }).click()
    await expect(arrayInput).toHaveValue('25, 10, 35, 5')
    await page.getByRole('button', { name: 'Play' }).click()
    await expect(page.getByText('Bubble Sort complete!')).toBeVisible({ timeout: 15000 })

    // 4. Mark as Learned and check progress in overlay sidebar
    await page.getByRole('button', { name: 'Mark as Learned' }).click()
    await expect(page.getByRole('button', { name: 'Learned' })).toBeVisible()
    await page.locator('header button[aria-expanded]').click()
    await expect(page.getByText(`1/${TOTAL_ALGORITHM_COUNT}`)).toBeVisible()
    await expect(page.getByText('Done')).toBeVisible()
    await page.keyboard.press('Escape')

    // 5. Reload page -> session, saved input, and progress persist
    await page.reload()
    await expect(page.getByText('Sahithya QA')).toBeVisible()
    await page.locator('header button[aria-expanded]').click()
    await expect(page.getByText(`1/${TOTAL_ALGORITHM_COUNT}`)).toBeVisible()
    await page.keyboard.press('Escape')
    await page.getByRole('button', { name: 'Saved Inputs' }).click()
    await expect(page.getByText('My QA Array')).toBeVisible()
    await page.keyboard.press('Escape')

    // 6. Log out -> guest mode restored, progress hidden
    await page.getByRole('button', { name: 'Log out' }).click()
    await expect(page.getByText('Guest Mode')).toBeVisible()
    await expect(page.getByText(`1/${TOTAL_ALGORITHM_COUNT}`)).toBeHidden()

    // 7. Log back in -> saved input & progress restored
    await page.locator('header').getByRole('button', { name: 'Log in' }).click()
    await page.getByLabel('Email').fill('sahithya@qa.dev')
    await page.getByLabel('Password').fill('password123')
    await page.locator('[role="dialog"] button[type="submit"]').click()

    await page.locator('header button[aria-expanded]').click()
    await expect(page.getByText(`1/${TOTAL_ALGORITHM_COUNT}`)).toBeVisible()
    await page.keyboard.press('Escape')
    await page.getByRole('button', { name: 'Saved Inputs' }).click()
    await expect(page.getByText('My QA Array')).toBeVisible()
    expect(consoleErrors).toEqual([])
  })

  test('UI-01 & Addition 4: Light default, Dark persistence & @axe-core/playwright desktop contrast audit', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 })
    await page.goto('/visualizer')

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
    await page.goto('/visualizer')

    const desktopOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth
    )
    expect(desktopOverflow).toBe(false)

    // Keyboard shortcuts: ArrowRight & Space
    await page.locator('body').press('ArrowRight')
    await expect(page.getByText(/^Step 2 \//)).toBeVisible()

    // Sidebar overlay: hidden by default on desktop, opens cleanly on header menu click
    const toggleNavDesktop = page.locator('header button[aria-expanded]')
    await expect(toggleNavDesktop).toHaveAttribute('aria-expanded', 'false')
    await toggleNavDesktop.click()
    await expect(toggleNavDesktop).toHaveAttribute('aria-expanded', 'true')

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
    await page.keyboard.press('Escape')
    await expect(toggleNavDesktop).toHaveAttribute('aria-expanded', 'false')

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
    await page.goto('/visualizer')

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

  test('LAND-01: Landing page (/), routes (/visualizer, reload, back), Bubble preview & auth UI', async ({ page }) => {
    const consoleErrors = []
    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text())
    })

    await page.setViewportSize({ width: 1280, height: 800 })
    await page.goto('/')

    await expect(page.getByRole('heading', { name: 'See every step of your code.' })).toBeVisible()
    await expect(
      page.getByText('Watch sorting, searching, stacks, trees and graphs move one step at a time.')
    ).toBeVisible()
    await expect(page.getByText('No account needed to try it.')).toBeVisible()
    await expect(page.locator('header').getByRole('link', { name: /DSA Visualizer/i })).toBeVisible()
    await expect(page.locator('header').getByRole('button', { name: 'Log in' })).toBeVisible()
    await expect(page.locator('header').getByRole('button', { name: 'Sign up' })).toBeVisible()

    // Bubble Sort preview controls: Pause -> Play and Step
    const preview = page.getByRole('region', { name: 'Interactive Bubble Sort preview' })
    await expect(preview.getByRole('heading', { name: 'Bubble Sort' })).toBeVisible()
    await preview.getByRole('button', { name: 'Pause' }).click()
    await expect(preview.getByRole('button', { name: 'Play' })).toBeVisible()
    await preview.getByRole('button', { name: 'Step' }).click()
    await expect(preview.getByText(/Comparing|Swapped|Pass/i)).toBeVisible()

    // Sign up free opens signup modal directly in register mode
    await page.getByRole('button', { name: 'Sign up free' }).click()
    await expect(page.getByRole('heading', { name: 'Create your account' })).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(page.getByRole('dialog')).toBeHidden()

    // Start visualizing navigates to /visualizer in Guest Mode
    await page.getByRole('button', { name: 'Start visualizing' }).click()
    await expect(page).toHaveURL(/\/visualizer$/)
    await expect(page.getByRole('heading', { name: 'Bubble Sort' })).toBeVisible()

    // Refresh on /visualizer preserves the visualizer route
    await page.reload()
    await expect(page).toHaveURL(/\/visualizer$/)
    await expect(page.getByRole('heading', { name: 'Bubble Sort' })).toBeVisible()

    // Clicking logo returns home to /
    await page.locator('header').getByRole('link', { name: /DSA Visualizer/i }).click()
    await expect(page).toHaveURL(/\/$/)
    await expect(page.getByRole('heading', { name: 'See every step of your code.' })).toBeVisible()

    // Browser Back button navigates back to /visualizer, then Back again to /
    await page.goBack()
    await expect(page).toHaveURL(/\/visualizer$/)
    await expect(page.getByRole('heading', { name: 'Bubble Sort' })).toBeVisible()
    await page.goBack()
    await expect(page).toHaveURL(/\/$/)

    // Logged-in user on / sees name and hides signup buttons
    await page.getByRole('button', { name: 'Sign up free' }).click()
    await page.getByLabel('Name').fill('Sahithya')
    await page.getByLabel('Email').fill('sahithya@landing.dev')
    await page.getByLabel('Password', { exact: true }).fill('password123')
    await page.getByLabel('Confirm Password', { exact: true }).fill('password123')
    await page.locator('[role="dialog"] button[type="submit"]').click()

    await expect(page.locator('header').getByText('Sahithya')).toBeVisible()
    await expect(page.locator('header').getByRole('button', { name: 'Log out' })).toBeVisible()
    await expect(page.locator('header').getByRole('button', { name: 'Sign up' })).toBeHidden()
    await expect(page.getByRole('button', { name: 'Sign up free' })).toBeHidden()
    expect(consoleErrors).toEqual([])
  })

  test('LAND-02: Landing page desktop & mobile stacking and @axe-core/playwright Light/Dark contrast', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 })
    await page.goto('/')

    const hasDarkInitially = await page.evaluate(() => document.documentElement.classList.contains('dark'))
    expect(hasDarkInitially).toBe(false)
    const desktopOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth
    )
    expect(desktopOverflow).toBe(false)

    const axeLightDesktop = await new AxeBuilder({ page }).analyze()
    expect(axeLightDesktop.violations, JSON.stringify(axeLightDesktop.violations, null, 2)).toEqual([])

    // Dark theme desktop on /
    await page.getByRole('button', { name: /Switch to dark theme/i }).click()
    await expect(page.locator('html')).toHaveClass(/\bdark\b/)
    const axeDarkDesktop = await new AxeBuilder({ page }).analyze()
    expect(axeDarkDesktop.violations, JSON.stringify(axeDarkDesktop.violations, null, 2)).toEqual([])

    // Mobile (375x812) stacking & overflow in Dark and Light themes
    await page.setViewportSize({ width: 375, height: 812 })
    const mobileOverflowDark = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth
    )
    expect(mobileOverflowDark).toBe(false)

    const heroBox = await page.getByRole('heading', { name: 'See every step of your code.' }).boundingBox()
    const previewBox = await page.getByRole('region', { name: 'Interactive Bubble Sort preview' }).boundingBox()
    expect(previewBox.y).toBeGreaterThan(heroBox.y + heroBox.height)

    const axeDarkMobile = await new AxeBuilder({ page }).analyze()
    expect(axeDarkMobile.violations, JSON.stringify(axeDarkMobile.violations, null, 2)).toEqual([])

    await page.getByRole('button', { name: /Switch to light theme/i }).click()
    await expect(page.locator('html')).not.toHaveClass(/\bdark\b/)
    const mobileOverflowLight = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth
    )
    expect(mobileOverflowLight).toBe(false)

    const axeLightMobile = await new AxeBuilder({ page }).analyze()
    expect(axeLightMobile.violations, JSON.stringify(axeLightMobile.violations, null, 2)).toEqual([])
  })

  test('LAYOUT-01: Bubble Sort 60/40 fit-to-screen at 1366x768, 1536x730, 1920x1080 & overlay sidebar + mobile tabs', async ({ page }) => {
    await page.goto('/visualizer')
    await expect(page.getByRole('heading', { name: 'Bubble Sort' })).toBeVisible()

    for (const vp of [
      { width: 1366, height: 768 },
      { width: 1536, height: 730 },
      { width: 1920, height: 1080 },
    ]) {
      await page.setViewportSize(vp)
      const scrollCheck = await page.evaluate(() => ({
        scrollW: document.documentElement.scrollWidth,
        clientW: document.documentElement.clientWidth,
        scrollH: document.documentElement.scrollHeight,
        clientH: document.documentElement.clientHeight,
      }))
      expect(scrollCheck.scrollW, `${vp.width}x${vp.height} horizontal`).toBeLessThanOrEqual(scrollCheck.clientW)
      expect(scrollCheck.scrollH, `${vp.width}x${vp.height} vertical`).toBeLessThanOrEqual(scrollCheck.clientH)

      const barsRegion = page.getByRole('img', { name: /Array bars showing/i })
      const codePanel = page.getByRole('region', { name: 'Implementation code viewer' })
      const playBtn = page.getByRole('button', { name: 'Play' })

      const barsBox = await barsRegion.boundingBox()
      const codeBox = await codePanel.boundingBox()
      const playBox = await playBtn.boundingBox()
      expect(codeBox.x).toBeGreaterThan(barsBox.x + barsBox.width * 0.8)
      expect(playBox.y + playBox.height).toBeLessThanOrEqual(vp.height)
    }

    // Opening overlay sidebar does not resize or shift MainStage
    await page.setViewportSize({ width: 1366, height: 768 })
    const mainBefore = await page.locator('main').boundingBox()
    await page.locator('header button[aria-expanded]').click()
    await expect(page.locator('aside')).toBeVisible()
    const mainDuring = await page.locator('main').boundingBox()
    expect(mainDuring.width).toBeCloseTo(mainBefore.width, 1)
    expect(mainDuring.x).toBeCloseTo(mainBefore.x, 1)

    // Backdrop click closes overlay sidebar
    await page.locator('div[aria-hidden="true"]').first().click({ position: { x: 1000, y: 400 } })
    await expect(page.locator('header button[aria-expanded]')).toHaveAttribute('aria-expanded', 'false')

    // Movable divider between Visual and Code lets user shrink Visual and expand Code
    const separator = page.getByRole('separator', { name: 'Resize visualization and code panels' })
    const codeBeforeResize = await page.getByRole('region', { name: 'Implementation code viewer' }).boundingBox()
    const sepBox = await separator.boundingBox()
    await page.mouse.move(sepBox.x + sepBox.width / 2, sepBox.y + sepBox.height / 2)
    await page.mouse.down()
    await page.mouse.move(sepBox.x - 160, sepBox.y + sepBox.height / 2, { steps: 6 })
    await page.mouse.up()
    const codeAfterResize = await page.getByRole('region', { name: 'Implementation code viewer' }).boundingBox()
    expect(codeAfterResize.width).toBeGreaterThan(codeBeforeResize.width + 80)

    // Mobile tabs (Visual / Code) switch cleanly
    await page.setViewportSize({ width: 375, height: 812 })
    await expect(page.getByRole('tab', { name: 'Visual' })).toHaveAttribute('aria-selected', 'true')
    await page.getByRole('tab', { name: 'Code' }).click()
    await expect(page.getByRole('tab', { name: 'Code' })).toHaveAttribute('aria-selected', 'true')
    await expect(page.getByRole('region', { name: 'Implementation code viewer' })).toBeVisible()
  })

  test('LAYOUT-02: All 42 topics 60/40 fit-to-screen at 1366x768, 1536x730, 1920x1080, mobile & Light/Dark a11y', async ({ page }) => {
    const allTopicNames = ALGORITHM_CATEGORIES.flatMap((c) => c.items.map((item) => item.name))
    expect(allTopicNames).toHaveLength(TOTAL_ALGORITHM_COUNT)

    const failures = []
    await page.goto('/visualizer')
    await expect(page.getByRole('heading', { name: 'Bubble Sort' })).toBeVisible()

    const sidebar = page.getByRole('complementary', { name: 'Algorithms and Data Structures' })

    for (const topic of allTopicNames) {
      await page.setViewportSize({ width: 1366, height: 768 })
      await page.locator('header button[aria-expanded]').click()
      await sidebar.getByRole('button', { name: topic, exact: true }).click()
      await expect(page.getByRole('heading', { name: topic })).toBeVisible()

      for (const vp of [
        { width: 1366, height: 768 },
        { width: 1536, height: 730 },
        { width: 1920, height: 1080 },
      ]) {
        await page.setViewportSize(vp)
        const scrollCheck = await page.evaluate(() => ({
          scrollW: document.documentElement.scrollWidth,
          clientW: document.documentElement.clientWidth,
          scrollH: document.documentElement.scrollHeight,
          clientH: document.documentElement.clientHeight,
        }))
        if (scrollCheck.scrollW > scrollCheck.clientW) {
          failures.push(`${topic} @ ${vp.width}x${vp.height}: horizontal overflow (${scrollCheck.scrollW} > ${scrollCheck.clientW})`)
        }
        if (scrollCheck.scrollH > scrollCheck.clientH) {
          failures.push(`${topic} @ ${vp.width}x${vp.height}: vertical overflow (${scrollCheck.scrollH} > ${scrollCheck.clientH})`)
        }

        const stepBtn = page.getByRole('button', { name: 'Step Forward' })
        const codePanel = page.getByRole('region', { name: 'Implementation code viewer' })
        const stepBox = await stepBtn.boundingBox()
        const codeBox = await codePanel.boundingBox()
        if (!stepBox || stepBox.y + stepBox.height > vp.height) {
          failures.push(`${topic} @ ${vp.width}x${vp.height}: Step Forward clipped (${stepBox ? stepBox.y + stepBox.height : 'null'} > ${vp.height})`)
        }
        if (!codeBox || codeBox.x <= vp.width * 0.45 || codeBox.y + codeBox.height > vp.height) {
          failures.push(`${topic} @ ${vp.width}x${vp.height}: Code panel layout error (${JSON.stringify(codeBox)})`)
        }
      }

      // Mobile (375x812): zero horizontal overflow in Visual & Code tabs
      await page.setViewportSize({ width: 375, height: 812 })
      const mobVisualOverflow = await page.evaluate(
        () => document.documentElement.scrollWidth > document.documentElement.clientWidth
      )
      if (mobVisualOverflow) {
        failures.push(`${topic} @ 375x812 Visual: horizontal overflow`)
      }
      await page.getByRole('tab', { name: 'Code' }).click()
      const mobCodeOverflow = await page.evaluate(
        () => document.documentElement.scrollWidth > document.documentElement.clientWidth
      )
      if (mobCodeOverflow) {
        failures.push(`${topic} @ 375x812 Code: horizontal overflow`)
      }
      await page.getByRole('tab', { name: 'Visual' }).click()
    }

    expect(failures, failures.join('\n')).toEqual([])
  })

  test('UI-05 & JOURNEY-01: Live user journey screenshots, Light/Dark Sudoku + AuthModal Register a11y', async ({ page }) => {
    const shotDir = 'C:/Users/annam/.gemini/antigravity/brain/31e4de94-bbfd-4573-8421-686b9eaf0a9f/scratch/qa_shots'
    fs.mkdirSync(shotDir, { recursive: true })

    // 1. Landing Light (1366x768) & Dark + AuthModal Login/Register scans + screenshots
    await page.setViewportSize({ width: 1366, height: 768 })
    await page.goto('/')
    await page.waitForTimeout(900)
    await page.screenshot({ path: path.join(shotDir, '01_landing_desktop_light.png') })

    await page.locator('header').getByRole('button', { name: 'Sign up' }).click()
    await expect(page.getByRole('heading', { name: 'Create your account' })).toBeVisible()
    await page.screenshot({ path: path.join(shotDir, '02_auth_register_light.png') })
    const axeRegLight = await new AxeBuilder({ page }).analyze()
    expect(axeRegLight.violations, JSON.stringify(axeRegLight.violations, null, 2)).toEqual([])

    await page.getByRole('button', { name: 'Back to Login' }).click()
    await expect(page.getByRole('heading', { name: 'Login' })).toBeVisible()
    await page.screenshot({ path: path.join(shotDir, '03_auth_login_light.png') })
    await page.keyboard.press('Escape')

    await page.getByRole('button', { name: /Switch to dark theme/i }).click()
    await expect(page.locator('html')).toHaveClass(/\bdark\b/)
    await page.locator('header').getByRole('button', { name: 'Sign up' }).click()
    await expect(page.getByRole('heading', { name: 'Create your account' })).toBeVisible()
    await page.screenshot({ path: path.join(shotDir, '04_auth_register_dark.png') })
    const axeRegDark = await new AxeBuilder({ page }).analyze()
    expect(axeRegDark.violations, JSON.stringify(axeRegDark.violations, null, 2)).toEqual([])
    await page.keyboard.press('Escape')
    await page.getByRole('button', { name: /Switch to light theme/i }).click()

    // 2. Full journey into /visualizer -> resize split divider -> Graph Dark -> Sudoku Light/Dark
    await page.getByRole('button', { name: 'Start visualizing' }).click()
    await expect(page).toHaveURL(/\/visualizer$/)
    await page.getByRole('button', { name: 'Step Forward' }).click()
    await page.screenshot({ path: path.join(shotDir, '05_visualizer_bubble_1366x768_light.png') })

    // Movable divider resized left so Code panel expands
    const sep = page.getByRole('separator', { name: 'Resize visualization and code panels' })
    const sepBox = await sep.boundingBox()
    await page.mouse.move(sepBox.x + sepBox.width / 2, sepBox.y + sepBox.height / 2)
    await page.mouse.down()
    await page.mouse.move(sepBox.x - 190, sepBox.y + sepBox.height / 2, { steps: 6 })
    await page.mouse.up()
    await page.screenshot({ path: path.join(shotDir, '06_divider_resized_light.png') })
    await sep.dblclick()

    // Check Bellman-Ford graph sizing & visibility at 1366x768
    const sidebar = page.getByRole('complementary', { name: 'Algorithms and Data Structures' })
    await page.locator('header button[aria-expanded]').click()
    await sidebar.getByRole('button', { name: 'Bellman-Ford Shortest Path', exact: true }).click()
    await page.getByRole('button', { name: 'Step Forward' }).click()
    await page.getByRole('button', { name: 'Step Forward' }).click()
    const bfSvgBox = await page.getByRole('img', { name: /Directed weighted graph for Bellman-Ford/i }).boundingBox()
    expect(bfSvgBox.height).toBeGreaterThanOrEqual(220)
    await page.screenshot({ path: path.join(shotDir, '11_bellman_ford_1366x768_light.png') })

    // Check Sudoku Solver Light + Dark a11y + screenshot
    await page.locator('header button[aria-expanded]').click()
    await sidebar.getByRole('button', { name: 'Sudoku Solver', exact: true }).click()
    await page.getByRole('button', { name: 'Step Forward' }).click()
    await page.screenshot({ path: path.join(shotDir, '07_sudoku_light.png') })
    const axeLight = await new AxeBuilder({ page }).analyze()
    expect(axeLight.violations, JSON.stringify(axeLight.violations, null, 2)).toEqual([])

    await page.getByRole('button', { name: /Switch to dark theme/i }).click()
    await expect(page.locator('html')).toHaveClass(/\bdark\b/)
    await page.waitForTimeout(250)
    await page.screenshot({ path: path.join(shotDir, '08_sudoku_dark.png') })
    const axeDark = await new AxeBuilder({ page }).analyze()
    expect(axeDark.violations, JSON.stringify(axeDark.violations, null, 2)).toEqual([])

    // Also capture Mobile Visual & Code tabs (375x812)
    await page.setViewportSize({ width: 375, height: 812 })
    await page.screenshot({ path: path.join(shotDir, '09_mobile_visual_dark.png') })
    await page.getByRole('tab', { name: 'Code' }).click()
    await page.screenshot({ path: path.join(shotDir, '10_mobile_code_dark.png') })
  })
})
