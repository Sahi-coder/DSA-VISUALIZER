import fs from 'node:fs'
import path from 'node:path'
import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import App from '../src/App'
import { AuthProvider } from '../src/context/AuthProvider'
import { tokenizeCodeLine } from '../src/utils/codeHighlight'

function renderApp(initialPath = '/visualizer') {
  window.history.replaceState({}, '', initialPath)
  return render(
    <AuthProvider>
      <App />
    </AuthProvider>
  )
}

describe('Area 3: Playback controls, rapid clicks, mid-animation switches & timer cleanup', () => {
  beforeEach(() => {
    localStorage.clear()
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
    vi.restoreAllMocks()
  })

  it('supports Play, Pause, Step Forward, Step Back, Reset, Speed, and rapid clicks', () => {
    renderApp()

    const stepForwardBtn = screen.getByRole('button', { name: 'Step Forward' })
    const stepBackBtn = screen.getByRole('button', { name: 'Step Back' })
    const resetBtn = screen.getByRole('button', { name: 'Reset' })

    expect(screen.getByText(/^Step 1 \//)).toBeInTheDocument()
    expect(stepBackBtn).toBeDisabled()

    // Rapid clicks forward
    fireEvent.click(stepForwardBtn)
    fireEvent.click(stepForwardBtn)
    fireEvent.click(stepForwardBtn)
    expect(screen.getByText(/^Step 4 \//)).toBeInTheDocument()

    // Step back & reset
    fireEvent.click(stepBackBtn)
    expect(screen.getByText(/^Step 3 \//)).toBeInTheDocument()
    fireEvent.click(resetBtn)
    expect(screen.getByText(/^Step 1 \//)).toBeInTheDocument()

    // Play and advance timers at 2x speed (300ms per step)
    const speedSlider = screen.getByLabelText('Playback speed')
    fireEvent.change(speedSlider, { target: { value: '2' } })
    fireEvent.click(screen.getByRole('button', { name: 'Play' }))
    expect(screen.getByRole('button', { name: 'Pause' })).toBeInTheDocument()

    act(() => {
      vi.advanceTimersByTime(310)
    })
    expect(screen.getByText(/^Step 2 \//)).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Pause' }))
    act(() => {
      vi.advanceTimersByTime(1200)
    })
    expect(screen.getByText(/^Step 2 \//)).toBeInTheDocument()
  })

  it('stops playback and resets step when switching algorithm or input mid-animation, and cleans timers on unmount', () => {
    const clearTimeoutSpy = vi.spyOn(globalThis, 'clearTimeout')
    const { unmount } = renderApp()

    fireEvent.click(screen.getByRole('button', { name: 'Play' }))
    act(() => {
      vi.advanceTimersByTime(610)
    })
    expect(screen.getByText(/^Step 2 \//)).toBeInTheDocument()

    // Switch algorithm mid-animation
    fireEvent.click(screen.getAllByRole('button', { name: 'Quick Sort' })[0])
    expect(screen.getByText(/^Step 1 \//)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Play' })).toBeInTheDocument()

    // Play again then apply new custom input mid-animation
    fireEvent.click(screen.getByRole('button', { name: 'Play' }))
    act(() => {
      vi.advanceTimersByTime(610)
    })
    const input = screen.getByLabelText(/Custom Array/i)
    fireEvent.change(input, { target: { value: '5, 4, 3, 2, 1' } })
    fireEvent.click(screen.getByRole('button', { name: 'Apply' }))
    expect(screen.getByText(/^Step 1 \//)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Play' })).toBeInTheDocument()

    // Play then unmount -> timer cleared
    fireEvent.click(screen.getByRole('button', { name: 'Play' }))
    const callsBefore = clearTimeoutSpy.mock.calls.length
    unmount()
    expect(clearTimeoutSpy.mock.calls.length).toBeGreaterThan(callsBefore)
  })
})

describe('Area 4 & Area 6 (XSS): Input validation across visualizers & auth', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it('rejects letters, blanks, huge Infinity values, and too many items in Sorting', () => {
    renderApp()
    const input = screen.getByLabelText(/Custom Array/i)
    const apply = screen.getByRole('button', { name: 'Apply' })

    fireEvent.change(input, { target: { value: 'abc, def' } })
    fireEvent.click(apply)
    expect(screen.getByText(/All entries must be valid numbers/i)).toBeInTheDocument()

    fireEvent.change(input, { target: { value: '   ' } })
    fireEvent.click(apply)
    expect(screen.getByText(/Enter at least 2 numbers/i)).toBeInTheDocument()

    fireEvent.change(input, { target: { value: '1e309, 5' } })
    fireEvent.click(apply)
    expect(screen.getByText(/All entries must be valid numbers/i)).toBeInTheDocument()

    const tooMany = Array.from({ length: 26 }, (_, i) => i + 1).join(', ')
    fireEvent.change(input, { target: { value: tooMany } })
    fireEvent.click(apply)
    expect(screen.getByText(/at most 25 numbers/i)).toBeInTheDocument()
  })

  it('validates Searching target & unsorted Binary Search guard', () => {
    renderApp()
    fireEvent.click(screen.getAllByRole('button', { name: 'Binary Search' })[0])

    const arrInput = screen.getByLabelText(/Array \(2–20 numbers\)/i)
    const targetInput = screen.getByLabelText(/^Target$/i)
    const apply = screen.getByRole('button', { name: 'Apply' })

    fireEvent.change(targetInput, { target: { value: 'xyz' } })
    fireEvent.click(apply)
    expect(screen.getByText(/Enter a valid target number/i)).toBeInTheDocument()

    fireEvent.change(targetInput, { target: { value: '10' } })
    fireEvent.change(arrInput, { target: { value: '30, 10, 20' } })
    fireEvent.click(apply)
    expect(screen.getByText(/requires the array to be sorted/i)).toBeInTheDocument()
  })

  it('validates Stack/Queue/LinkedList/BST value inputs and AuthModal fields', () => {
    renderApp()
    fireEvent.click(screen.getAllByRole('button', { name: 'Stack' })[0])
    const stackVal = screen.getByLabelText(/^Value$/i)
    fireEvent.change(stackVal, { target: { value: 'not-a-num' } })
    fireEvent.click(screen.getByRole('button', { name: 'Push' }))
    expect(screen.getByText(/Enter a valid number/i)).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Sign up' }))
    fireEvent.change(screen.getByLabelText('Name'), { target: { value: 'A' } })
    fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'bad-email' } })
    fireEvent.change(screen.getByLabelText('Password'), { target: { value: '123' } })
    fireEvent.change(screen.getByLabelText('Confirm Password'), { target: { value: '123' } })
    fireEvent.click(screen.getByRole('dialog').querySelector('button[type="submit"]'))
    expect(screen.getByText(/Name must be at least 2 characters/i)).toBeInTheDocument()

    // Also verify invalid email formats trigger custom inline validation instead of native popup
    fireEvent.change(screen.getByLabelText('Name'), { target: { value: 'Alice' } })
    fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'bad-email' } })
    fireEvent.click(screen.getByRole('dialog').querySelector('button[type="submit"]'))
    expect(screen.getByText(/Please enter a valid email address/i)).toBeInTheDocument()

    fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'user@' } })
    fireEvent.click(screen.getByRole('dialog').querySelector('button[type="submit"]'))
    expect(screen.getByText(/Please enter a valid email address/i)).toBeInTheDocument()

    // Confirm password mismatch validation & split-panel mode switcher
    fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'alice@example.com' } })
    fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'secret123' } })
    fireEvent.change(screen.getByLabelText('Confirm Password'), { target: { value: 'different123' } })
    fireEvent.click(screen.getByRole('dialog').querySelector('button[type="submit"]'))
    expect(screen.getByText(/Passwords do not match/i)).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Back to Login' }))
    expect(screen.getByRole('heading', { name: 'Login' })).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Create Account' }))
    expect(screen.getByRole('heading', { name: 'Create your account' })).toBeInTheDocument()
  })

  it('safely escapes XSS strings in user name and saved input labels', async () => {
    const xssPayload = '<img src=x onerror="window.__xss=true" />'
    globalThis.fetch = vi.fn(async (url, opts) => {
      if (String(url).includes('/auth/me')) {
        return new Response(
          JSON.stringify({ user: { id: 'u1', name: xssPayload, email: 'x@test.com' } }),
          { status: 200 }
        )
      }
      if (String(url).includes('/progress')) {
        return new Response(JSON.stringify({ progress: [] }), { status: 200 })
      }
      if (String(url).includes('/inputs') && opts?.method === 'POST') {
        return new Response(
          JSON.stringify({
            input: { id: 'i1', algorithmId: 'bubble-sort', label: xssPayload, payload: { array: [1, 2] } },
          }),
          { status: 201 }
        )
      }
      if (String(url).includes('/inputs')) {
        return new Response(
          JSON.stringify({
            inputs: [{ id: 'i1', algorithmId: 'bubble-sort', label: xssPayload, payload: { array: [1, 2] } }],
          }),
          { status: 200 }
        )
      }
      return new Response('{}', { status: 200 })
    })

    localStorage.setItem('dsa-visualizer-token', 'fake-jwt-token')
    renderApp()

    fireEvent.click(screen.getByRole('button', { name: 'Saved Inputs' }))
    await waitFor(() => {
      expect(screen.getAllByText(xssPayload).length).toBeGreaterThanOrEqual(1)
    })
    expect(window.__xss).toBeUndefined()
    expect(document.querySelector('img[src="x"]')).toBeNull()
  })
})

describe('Area 7 & Area 9: Theme persistence, keyboard guards, server-down & slow network resilience', () => {
  beforeEach(() => {
    localStorage.clear()
    document.documentElement.classList.remove('dark')
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('defaults to light theme, toggles dark mode, persists in localStorage, and keeps Guest Mode working when server is down', async () => {
    globalThis.fetch = vi.fn(async () => {
      throw new TypeError('Failed to fetch')
    })

    renderApp()
    expect(document.documentElement.classList.contains('dark')).toBe(false)

    fireEvent.click(screen.getByRole('button', { name: /Switch to dark theme/i }))
    expect(document.documentElement.classList.contains('dark')).toBe(true)
    expect(localStorage.getItem('dsa-visualizer-theme')).toBe('dark')

    // Server is down: Guest Mode visualizer still steps forward cleanly
    fireEvent.click(screen.getByRole('button', { name: 'Step Forward' }))
    expect(screen.getByText(/^Step 2 \//)).toBeInTheDocument()

    // Trying to log in when server is down shows friendly message without crashing
    fireEvent.click(screen.getByRole('button', { name: 'Log in' }))
    fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'a@b.com' } })
    fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'password123' } })
    fireEvent.click(screen.getByRole('dialog').querySelector('button[type="submit"]'))

    await waitFor(() => {
      expect(screen.getByText(/Cannot reach server/i)).toBeInTheDocument()
    })
  })

  it('disables submit during slow network and ignores Space shortcut when typing in input', async () => {
    let resolveLogin
    globalThis.fetch = vi.fn(
      () =>
        new Promise((resolve) => {
          resolveLogin = resolve
        })
    )

    renderApp()

    // Typing space in array input must NOT toggle playback
    const arrayInput = screen.getByLabelText(/Custom Array/i)
    fireEvent.keyDown(arrayInput, { key: ' ' })
    expect(screen.getByRole('button', { name: 'Play' })).toBeInTheDocument()

    // Open login and submit on slow network
    fireEvent.click(screen.getByRole('button', { name: 'Log in' }))
    fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'a@b.com' } })
    fireEvent.change(screen.getByLabelText('Password'), { target: { value: 'password123' } })
    const submitBtn = screen.getByRole('dialog').querySelector('button[type="submit"]')
    fireEvent.click(submitBtn)

    expect(submitBtn).toBeDisabled()
    expect(submitBtn).toHaveTextContent('Logging in...')

    resolveLogin(
      new Response(JSON.stringify({ token: 'tok', user: { id: '1', name: 'Alice', email: 'a@b.com' } }), {
        status: 200,
      })
    )
    await waitFor(() => {
      expect(screen.queryByRole('dialog')).toBeNull()
    })
  })

  it('BUG-02 regression: white-text buttons and badges use dark:bg-teal-700 (never dark:bg-teal-600) in Dark Mode', () => {
    renderApp()
    const whiteTealEls = Array.from(document.querySelectorAll('.text-white'))
    expect(whiteTealEls.length).toBeGreaterThan(0)
    for (const el of whiteTealEls) {
      expect(el.className).not.toMatch(/dark:bg-teal-600/)
      expect(el.className).not.toMatch(/dark:hover:bg-teal-500/)
    }
  })

  it('BUG-03 regression: mobile toggle accessible name always contains its visible label text', () => {
    renderApp()
    const toggleBtn = screen.getByRole('button', { name: /Topics menu/i })
    expect(toggleBtn).toHaveTextContent('Topics')
    expect(toggleBtn).toHaveAttribute('aria-expanded', 'false')
    expect(toggleBtn.getAttribute('aria-label').toLowerCase()).toContain('topics')

    fireEvent.click(toggleBtn)
    expect(toggleBtn).toHaveTextContent('Close')
    expect(toggleBtn).toHaveAttribute('aria-expanded', 'true')
    expect(toggleBtn.getAttribute('aria-label').toLowerCase()).toContain('close')
  })

  it('BUG-05 regression: index.html pre-paint script applies .dark before React mounts', () => {
    const html = fs.readFileSync(path.resolve(import.meta.dirname, '../index.html'), 'utf8')
    const headHtml = html.split('</head>')[0]
    const inlineScripts = Array.from(headHtml.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g))
      .map((match) => match[1].trim())
      .filter(Boolean)

    expect(inlineScripts.length).toBeGreaterThanOrEqual(1)
    const prePaintScript = inlineScripts.find((src) => src.includes('dsa-visualizer-theme'))
    expect(prePaintScript).toBeDefined()

    // Execute pre-paint script directly without rendering React
    document.documentElement.classList.remove('dark')
    localStorage.setItem('dsa-visualizer-theme', 'dark')
    new Function(prePaintScript)()
    expect(document.documentElement.classList.contains('dark')).toBe(true)

    document.documentElement.classList.remove('dark')
    localStorage.setItem('dsa-visualizer-theme', 'light')
    new Function(prePaintScript)()
    expect(document.documentElement.classList.contains('dark')).toBe(false)
  })

  it('BUG-07 regression: Queue page explicitly shows O(n) dequeue complexity and note', () => {
    renderApp()
    fireEvent.click(screen.getAllByRole('button', { name: 'Queue' })[0])
    fireEvent.click(screen.getByRole('button', { name: /Info & Complexity/i }))
    expect(screen.getByText('Dequeue (Array)')).toBeInTheDocument()
    expect(screen.getByText('O(n) shift')).toBeInTheDocument()
    expect(screen.getByText(/shifts remaining items on dequeue/i)).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Close' }))
  })

  it('Day 27: Sidebar filters topics live, preserves keyboard focus, and toggles category collapse', () => {
    renderApp()

    const sidebar = within(screen.getByRole('complementary', { name: 'Algorithms and Data Structures' }))
    const searchInput = sidebar.getByLabelText('Search topics')
    const sortingToggle = sidebar.getByRole('button', { name: /Sorting/i })
    expect(sortingToggle).toHaveAttribute('aria-expanded', 'true')

    // Collapse Sorting -> items disappear inside Sidebar
    fireEvent.click(sortingToggle)
    expect(sortingToggle).toHaveAttribute('aria-expanded', 'false')
    expect(sidebar.queryByRole('button', { name: 'Quick Sort' })).toBeNull()

    // Searching auto-expands matching collapsed category and filters unrelated ones
    fireEvent.change(searchInput, { target: { value: 'quick' } })
    fireEvent.keyDown(searchInput, { key: ' ' }) // Space inside search must not start playback
    expect(screen.getByRole('button', { name: 'Play' })).toBeInTheDocument()
    expect(sidebar.getByRole('button', { name: 'Quick Sort' })).toBeInTheDocument()
    expect(sidebar.queryByRole('button', { name: 'Stack' })).toBeNull()

    // Non-matching query displays calm empty state with Reset filter button
    fireEvent.change(searchInput, { target: { value: 'nonexistent-topic' } })
    expect(sidebar.getByText(/No topics match/i)).toBeInTheDocument()
    fireEvent.click(sidebar.getByRole('button', { name: 'Reset filter' }))
    expect(searchInput).toHaveValue('')
    expect(sidebar.getByRole('button', { name: 'Stack' })).toBeInTheDocument()
  })

  it('Day 28: CodeTabs switches C++/Java/Python tabs, copies code, highlights syntax, and syncs active line with playback', async () => {
    const tokensCpp = tokenizeCodeLine('if (arr[j] > arr[j + 1]) { // compare', 'cpp')
    expect(tokensCpp.some((t) => t.type === 'keyword' && t.text === 'if')).toBe(true)
    expect(tokensCpp.some((t) => t.type === 'comment' && t.text.includes('// compare'))).toBe(true)

    const tokensPy = tokenizeCodeLine('for i in range(n): # loop "ok"', 'python')
    expect(tokensPy.some((t) => t.type === 'keyword' && t.text === 'range')).toBe(true)
    expect(tokensPy.some((t) => t.type === 'comment' && t.text.includes('# loop'))).toBe(true)

    const writeText = vi.fn(async () => {})
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText },
    })

    renderApp()

    const codeSection = within(screen.getByRole('region', { name: 'Implementation code viewer' }))
    expect(codeSection.getByText('Active line: 1')).toBeInTheDocument()

    // Step Forward in Bubble Sort -> moves highlight from line 1 to line 6 (compare)
    fireEvent.click(screen.getByRole('button', { name: 'Step Forward' }))
    expect(codeSection.getByText('Active line: 6')).toBeInTheDocument()
    const cppPanel = codeSection.getByRole('tabpanel')
    expect(cppPanel.querySelector('[data-active-line="true"]')).toHaveTextContent('if (arr[j] > arr[j + 1])')

    // Switch to Java tab & verify Copy button
    const javaTab = codeSection.getByRole('tab', { name: 'Java' })
    fireEvent.click(javaTab)
    expect(javaTab).toHaveAttribute('aria-selected', 'true')
    fireEvent.click(codeSection.getByRole('button', { name: 'Copy' }))
    await waitFor(() => expect(writeText).toHaveBeenCalledTimes(1))
    expect(writeText.mock.calls[0][0]).toContain('static void bubbleSort(int[] arr)')
    expect(codeSection.getByRole('button', { name: 'Copied!' })).toBeInTheDocument()

    // ArrowRight keyboard navigation moves from Java tab -> Python tab
    fireEvent.keyDown(javaTab, { key: 'ArrowRight' })
    expect(codeSection.getByRole('tab', { name: 'Python' })).toHaveAttribute('aria-selected', 'true')
    expect(codeSection.getByRole('tabpanel').querySelector('[data-active-line="true"]')).toHaveTextContent(
      'if arr[j] > arr[j + 1]:'
    )
  })

  it('Day 29: Array Operations validates input, executes update/insert/delete, and syncs CodeTabs', () => {
    renderApp()

    const sidebar = within(screen.getByRole('complementary', { name: 'Algorithms and Data Structures' }))
    fireEvent.click(sidebar.getByRole('button', { name: 'Array Operations' }))

    expect(screen.getByRole('heading', { name: 'Array Operations' })).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: /Info & Complexity/i }))
    expect(screen.getByText('Access / Update')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Close' }))

    // Invalid custom array shows inline error
    fireEvent.change(screen.getByLabelText(/Custom Array/i), { target: { value: '10, bad' } })
    fireEvent.click(screen.getByRole('button', { name: 'Apply Array' }))
    expect(screen.getByText(/All array entries must be valid numbers/i)).toBeInTheDocument()

    // Update index 1 -> value 99 & verify CodeTabs active line updates
    fireEvent.click(screen.getByRole('button', { name: 'Update' }))
    expect(screen.getByText(/Accessing index 1 directly in O\(1\)/i)).toBeInTheDocument()
    const codeSection = within(screen.getByRole('region', { name: 'Implementation code viewer' }))
    expect(codeSection.getByText('Active line: 16')).toBeInTheDocument()
  })

  it('Day 30: Circular Queue renders ring buffer, validates input, and syncs O(1) wrap-around CodeTabs', () => {
    renderApp()

    const sidebar = within(screen.getByRole('complementary', { name: 'Algorithms and Data Structures' }))
    fireEvent.click(sidebar.getByRole('button', { name: 'Circular Queue' }))

    expect(screen.getByRole('heading', { name: 'Circular Queue' })).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: /Info & Complexity/i }))
    expect(screen.getByText('(idx + 1) % cap')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Close' }))

    // Invalid input validation
    const valInput = screen.getByLabelText('Value')
    fireEvent.change(valInput, { target: { value: 'abc' } })
    fireEvent.click(screen.getByRole('button', { name: 'Enqueue' }))
    expect(screen.getByText(/Enter a valid number to enqueue/i)).toBeInTheDocument()

    // Enqueue valid number -> Step 1 advances rear pointer (line 8), Step Forward places item (line 9)
    fireEvent.change(valInput, { target: { value: '77' } })
    fireEvent.click(screen.getByRole('button', { name: 'Enqueue' }))
    expect(screen.getByText(/Advancing rear pointer: \(2 \+ 1\) % 6 = 3/i)).toBeInTheDocument()
    const codeSection = within(screen.getByRole('region', { name: 'Implementation code viewer' }))
    expect(codeSection.getByText('Active line: 8')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Step Forward' }))
    expect(screen.getByText(/Enqueued 77 at slot \[3\] in O\(1\)/i)).toBeInTheDocument()
    expect(codeSection.getByText('Active line: 9')).toBeInTheDocument()
  })

  it('Day 31: Selection, Insertion, Merge, and Quick Sort all render CodeTabs with live codeLine sync', () => {
    renderApp()
    const sidebar = within(screen.getByRole('complementary', { name: 'Algorithms and Data Structures' }))

    for (const [name, fnSignature] of [
      ['Selection Sort', 'void selectionSort(vector<int>& arr)'],
      ['Insertion Sort', 'void insertionSort(vector<int>& arr)'],
      ['Merge Sort', 'void mergeSort(vector<int>& arr, int l, int r)'],
      ['Quick Sort', 'void quickSort(vector<int>& arr, int low, int high)'],
    ]) {
      fireEvent.click(sidebar.getByRole('button', { name }))
      const codeSection = within(screen.getByRole('region', { name: 'Implementation code viewer' }))
      expect(codeSection.getByRole('tabpanel')).toHaveTextContent(fnSignature)
      expect(codeSection.getByText(/^Active line:/)).toBeInTheDocument()

      fireEvent.click(screen.getByRole('button', { name: 'Step Forward' }))
      expect(codeSection.getByText(/^Active line:/)).toBeInTheDocument()
    }
  })

  it('Day 32: Linear/Binary Search, Stack, Queue, and Linked List render CodeTabs with live codeLine sync', () => {
    renderApp()
    const sidebar = within(screen.getByRole('complementary', { name: 'Algorithms and Data Structures' }))

    for (const [name, signature, actionLabel] of [
      ['Linear Search', 'int linearSearch(const vector<int>& arr, int target)', 'Step Forward'],
      ['Binary Search', 'int binarySearch(const vector<int>& arr, int target)', 'Step Forward'],
      ['Stack', 'class Stack', 'Push'],
      ['Queue', 'class ArrayQueue', 'Enqueue'],
      ['Linked List', 'void insertHead(Node*& head, int val)', 'Insert Head'],
    ]) {
      fireEvent.click(sidebar.getByRole('button', { name }))
      const codeSection = within(screen.getByRole('region', { name: 'Implementation code viewer' }))
      expect(codeSection.getByRole('tabpanel')).toHaveTextContent(signature)

      fireEvent.click(screen.getByRole('button', { name: actionLabel }))
      expect(codeSection.getByText(/^Active line:/)).toBeInTheDocument()
    }
  })

  it('Day 33: Binary Search Tree and Graph (BFS & DFS) render CodeTabs with live codeLine sync', () => {
    renderApp()
    const sidebar = within(screen.getByRole('complementary', { name: 'Algorithms and Data Structures' }))

    // Binary Search Tree
    fireEvent.click(sidebar.getByRole('button', { name: 'Binary Search Tree' }))
    const bstCode = within(screen.getByRole('region', { name: 'Implementation code viewer' }))
    expect(bstCode.getByRole('tabpanel')).toHaveTextContent('Node* insertBST(Node* root, int val)')
    fireEvent.click(screen.getByRole('button', { name: 'inorder' }))
    expect(bstCode.getByText('Active line: 18')).toBeInTheDocument()

    // Graph (BFS & DFS)
    fireEvent.click(sidebar.getByRole('button', { name: 'Graph (BFS & DFS)' }))
    const graphCode = within(screen.getByRole('region', { name: 'Implementation code viewer' }))
    expect(graphCode.getByRole('tabpanel')).toHaveTextContent('vector<string> bfs(')
    expect(graphCode.getByText('Active line: 2')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Step Forward' }))
    expect(graphCode.getByText('Active line: 6')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: /DFS \(Stack\)/i }))
    expect(graphCode.getByText('Active line: 18')).toBeInTheDocument()
  })

  it('Day 34: Heap Sort and Binary Heap (Min/Max, Build, Insert, Extract) render views and CodeTabs', () => {
    renderApp()
    const sidebar = within(screen.getByRole('complementary', { name: 'Algorithms and Data Structures' }))

    // Heap Sort
    fireEvent.click(sidebar.getByRole('button', { name: 'Heap Sort' }))
    const sortCode = within(screen.getByRole('region', { name: 'Implementation code viewer' }))
    expect(sortCode.getByRole('tabpanel')).toHaveTextContent('void heapSort(vector<int>& arr)')
    fireEvent.click(screen.getByRole('button', { name: 'Step Forward' }))
    expect(sortCode.getByText('Active line: 13')).toBeInTheDocument()

    // Binary Heap
    fireEvent.click(sidebar.getByRole('button', { name: 'Binary Heap' }))
    expect(screen.getByRole('heading', { name: 'Binary Heap' })).toBeInTheDocument()
    const heapCode = within(screen.getByRole('region', { name: 'Implementation code viewer' }))
    expect(heapCode.getByRole('tabpanel')).toHaveTextContent('struct MinHeap')

    // Validation & Insert sift-up
    const valInput = screen.getByLabelText('Value')
    fireEvent.change(valInput, { target: { value: 'oops' } })
    fireEvent.click(screen.getByRole('button', { name: 'Insert' }))
    expect(screen.getByText(/Enter a valid number to insert/i)).toBeInTheDocument()

    fireEvent.change(valInput, { target: { value: '5' } })
    fireEvent.click(screen.getByRole('button', { name: 'Insert' }))
    expect(screen.getByText(/Appended 5 at index 6/i)).toBeInTheDocument()
    expect(heapCode.getByText('Active line: 4')).toBeInTheDocument()

    // Switch to Max Heap
    fireEvent.click(screen.getByRole('button', { name: 'Max Heap' }))
    expect(screen.getByRole('button', { name: 'Extract Max' })).toBeInTheDocument()
  })

  it('Day 35: Hash Table validates key, switches Chaining/Probing, handles collisions, and syncs CodeTabs', () => {
    renderApp()
    const sidebar = within(screen.getByRole('complementary', { name: 'Algorithms and Data Structures' }))
    fireEvent.click(sidebar.getByRole('button', { name: 'Hash Table' }))

    expect(screen.getByRole('heading', { name: 'Hash Table' })).toBeInTheDocument()
    const codeSection = within(screen.getByRole('region', { name: 'Implementation code viewer' }))
    expect(codeSection.getByRole('tabpanel')).toHaveTextContent('struct HashTableChaining')

    // Validation
    const keyInput = screen.getByLabelText('Integer Key')
    fireEvent.change(keyInput, { target: { value: '3.14' } })
    fireEvent.click(screen.getByRole('button', { name: 'Insert' }))
    expect(screen.getByText(/Enter a valid integer key/i)).toBeInTheDocument()

    // Insert colliding key in Chaining (28 % 7 = 0 alongside 14 & 21)
    fireEvent.change(keyInput, { target: { value: '28' } })
    fireEvent.click(screen.getByRole('button', { name: 'Insert' }))
    expect(screen.getByText(/Computed hash\(28\) = 0/i)).toBeInTheDocument()
    expect(codeSection.getByText('Active line: 7')).toBeInTheDocument()

    // Switch to Linear Probing
    fireEvent.click(screen.getByRole('button', { name: 'Linear Probing' }))
    expect(screen.getByText(/tombstones mark deleted slots/i)).toBeInTheDocument()
  })

  it("Day 36: Dijkstra's Shortest Path validates weights, steps to shortest path, and syncs CodeTabs", () => {
    renderApp()
    const sidebar = within(screen.getByRole('complementary', { name: 'Algorithms and Data Structures' }))
    fireEvent.click(sidebar.getByRole('button', { name: "Dijkstra's Shortest Path" }))

    expect(screen.getByRole('heading', { name: "Dijkstra's Shortest Path" })).toBeInTheDocument()
    const codeSection = within(screen.getByRole('region', { name: 'Implementation code viewer' }))
    expect(codeSection.getByRole('tabpanel')).toHaveTextContent('priority_queue')

    // Validation rejects negative edge weights
    const weightInput = screen.getByLabelText('Edge weight')
    fireEvent.change(weightInput, { target: { value: '-3' } })
    fireEvent.click(screen.getByRole('button', { name: 'Update Edge' }))
    expect(screen.getByText(/non-negative number/i)).toBeInTheDocument()

    // Reset edges and step forward to completion
    fireEvent.click(screen.getByRole('button', { name: 'Reset Edges' }))
    const stepForwardBtn = screen.getByRole('button', { name: 'Step Forward' })
    fireEvent.click(stepForwardBtn)
    expect(screen.getByText(/Popped min-distance node A/i)).toBeInTheDocument()
    expect(codeSection.getByText('Active line: 7')).toBeInTheDocument()

    for (let i = 0; i < 30 && !stepForwardBtn.disabled; i += 1) {
      fireEvent.click(stepForwardBtn)
    }
    expect(screen.getByText(/Shortest path A -> F \(cost 13\): A -> C -> B -> D -> E -> F/i)).toBeInTheDocument()
    expect(codeSection.getByText('Active line: 17')).toBeInTheDocument()
  })

  it('Day 37: Fibonacci (DP) and 0/1 Knapsack validate inputs, step through tables, and sync CodeTabs', { timeout: 15000 }, () => {
    renderApp()
    const sidebar = within(screen.getByRole('complementary', { name: 'Algorithms and Data Structures' }))

    // Fibonacci (DP)
    fireEvent.click(sidebar.getByRole('button', { name: 'Fibonacci (DP)' }))
    expect(screen.getByRole('heading', { name: 'Fibonacci (DP)' })).toBeInTheDocument()
    const fibCode = within(screen.getByRole('region', { name: 'Implementation code viewer' }))
    expect(fibCode.getByRole('tabpanel')).toHaveTextContent('int fibonacci(int n)')

    const fibInput = screen.getByLabelText('Fibonacci n')
    fireEvent.change(fibInput, { target: { value: '20' } })
    fireEvent.click(screen.getByRole('button', { name: 'Build DP Table' }))
    expect(screen.getByText(/Enter an integer n between 0 and 15/i)).toBeInTheDocument()

    fireEvent.change(fibInput, { target: { value: '6' } })
    fireEvent.click(screen.getByRole('button', { name: 'Build DP Table' }))
    const fibStepForward = screen.getByRole('button', { name: 'Step Forward' })
    for (let i = 0; i < 15 && !fibStepForward.disabled; i += 1) {
      fireEvent.click(fibStepForward)
    }
    expect(screen.getByText('Fibonacci complete! F(6) = 8.')).toBeInTheDocument()
    expect(fibCode.getByText('Active line: 9')).toBeInTheDocument()

    // 0/1 Knapsack
    fireEvent.click(sidebar.getByRole('button', { name: '0/1 Knapsack' }))
    expect(screen.getByRole('heading', { name: '0/1 Knapsack' })).toBeInTheDocument()
    const ksCode = within(screen.getByRole('region', { name: 'Implementation code viewer' }))
    expect(ksCode.getByRole('tabpanel')).toHaveTextContent('int knapsack01')

    const capInput = screen.getByLabelText('Knapsack capacity')
    fireEvent.change(capInput, { target: { value: '-1' } })
    fireEvent.click(screen.getByRole('button', { name: 'Set Capacity' }))
    expect(screen.getByText(/Capacity W must be an integer between 0 and 12/i)).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Reset Preset' }))
    const ksStepForward = screen.getByRole('button', { name: 'Step Forward' })
    for (let i = 0; i < 40 && !ksStepForward.disabled; i += 1) {
      fireEvent.click(ksStepForward)
    }
    expect(screen.getByText(/0\/1 Knapsack complete! Max value = 9 using items: B, C\./i)).toBeInTheDocument()
    expect(ksCode.getByText('Active line: 12')).toBeInTheDocument()
  })

  it('Priority 2 (Deque & Priority Queue): validates inputs, executes both-end & heap-priority ops, and syncs CodeTabs', () => {
    renderApp()
    const sidebar = within(screen.getByRole('complementary', { name: 'Algorithms and Data Structures' }))

    // Deque
    fireEvent.click(sidebar.getByRole('button', { name: 'Deque (Double-Ended Queue)' }))
    expect(screen.getByRole('heading', { name: 'Deque (Double-Ended Queue)' })).toBeInTheDocument()
    const dqCode = within(screen.getByRole('region', { name: 'Implementation code viewer' }))
    expect(dqCode.getByRole('tabpanel')).toHaveTextContent('class Deque')

    const dqInput = screen.getByLabelText('Deque value')
    fireEvent.change(dqInput, { target: { value: 'abc' } })
    fireEvent.click(screen.getByRole('button', { name: 'Push Front' }))
    expect(screen.getByText(/Enter a valid integer value to push/i)).toBeInTheDocument()

    fireEvent.change(dqInput, { target: { value: '77' } })
    fireEvent.click(screen.getByRole('button', { name: 'Push Front' }))
    fireEvent.click(screen.getByRole('button', { name: 'Step Forward' }))
    expect(screen.getByText(/Pushed 77 at front slot 5/i)).toBeInTheDocument()
    expect(dqCode.getByText('Active line: 9')).toBeInTheDocument()

    // Priority Queue
    fireEvent.click(sidebar.getByRole('button', { name: 'Priority Queue' }))
    expect(screen.getByRole('heading', { name: 'Priority Queue' })).toBeInTheDocument()
    const pqCode = within(screen.getByRole('region', { name: 'Implementation code viewer' }))
    expect(pqCode.getByRole('tabpanel')).toHaveTextContent('class MinPriorityQueue')

    fireEvent.change(screen.getByLabelText('Priority number'), { target: { value: 'bad' } })
    fireEvent.click(screen.getByRole('button', { name: 'Enqueue' }))
    expect(screen.getByText(/Priority must be a valid integer/i)).toBeInTheDocument()

    fireEvent.change(screen.getByLabelText('Priority number'), { target: { value: '0' } })
    fireEvent.click(screen.getByRole('button', { name: 'Enqueue' }))
    expect(screen.getByText(/Enqueued "Patch" \(p=0\)/i)).toBeInTheDocument()
    expect(pqCode.getByText('Active line: 6')).toBeInTheDocument()
  })

  it('Priority 2 (Doubly & Circular Linked Lists): validates input, executes directional/cycle ops, and syncs CodeTabs', () => {
    renderApp()
    const sidebar = within(screen.getByRole('complementary', { name: 'Algorithms and Data Structures' }))

    // Doubly Linked List
    fireEvent.click(sidebar.getByRole('button', { name: 'Doubly Linked List' }))
    expect(screen.getByRole('heading', { name: 'Doubly Linked List' })).toBeInTheDocument()
    const dllCode = within(screen.getByRole('region', { name: 'Implementation code viewer' }))
    expect(dllCode.getByRole('tabpanel')).toHaveTextContent('struct DNode')

    const dllInput = screen.getByLabelText('Doubly linked list value')
    fireEvent.change(dllInput, { target: { value: 'xyz' } })
    fireEvent.click(screen.getByRole('button', { name: 'Insert Tail' }))
    expect(screen.getByText(/Enter a valid integer value/i)).toBeInTheDocument()

    fireEvent.change(dllInput, { target: { value: '45' } })
    fireEvent.click(screen.getByRole('button', { name: 'Insert Tail' }))
    fireEvent.click(screen.getByRole('button', { name: 'Step Forward' }))
    expect(screen.getByText(/Appended 45 at tail in O\(1\)/i)).toBeInTheDocument()
    expect(dllCode.getByText('Active line: 11, 12')).toBeInTheDocument()

    // Circular Linked List
    fireEvent.click(sidebar.getByRole('button', { name: 'Circular Linked List' }))
    expect(screen.getByRole('heading', { name: 'Circular Linked List' })).toBeInTheDocument()
    const cllCode = within(screen.getByRole('region', { name: 'Implementation code viewer' }))
    expect(cllCode.getByRole('tabpanel')).toHaveTextContent('struct CNode')

    fireEvent.click(screen.getByRole('button', { name: 'Cycle Walk' }))
    const cllStepForward = screen.getByRole('button', { name: 'Step Forward' })
    for (let i = 0; i < 6 && !cllStepForward.disabled; i += 1) {
      fireEvent.click(cllStepForward)
    }
    expect(screen.getByText(/Cycle complete: tail\(30\)\.next wrapped back to head\(10\)/i)).toBeInTheDocument()
    expect(cllCode.getByText('Active line: 21')).toBeInTheDocument()
  })

  it('Priority 2 (Tree Traversals): validates level-order input, runs DFS/BFS traversals, and syncs CodeTabs', () => {
    renderApp()
    const sidebar = within(screen.getByRole('complementary', { name: 'Algorithms and Data Structures' }))
    fireEvent.click(sidebar.getByRole('button', { name: 'Tree Traversals' }))

    expect(screen.getByRole('heading', { name: 'Tree Traversals' })).toBeInTheDocument()
    const treeCode = within(screen.getByRole('region', { name: 'Implementation code viewer' }))
    expect(treeCode.getByRole('tabpanel')).toHaveTextContent('struct TreeNode')

    const input = screen.getByLabelText('Level-order tree input')
    fireEvent.change(input, { target: { value: 'null, 2, 3' } })
    fireEvent.click(screen.getByRole('button', { name: 'Build Tree' }))
    expect(screen.getByText(/Root node cannot be null/i)).toBeInTheDocument()

    fireEvent.change(input, { target: { value: '1, 2, 3, null, 5, 6, null' } })
    fireEvent.click(screen.getByRole('button', { name: 'Build Tree' }))
    fireEvent.click(screen.getByRole('button', { name: 'Level-Order (BFS)' }))

    const stepForwardBtn = screen.getByRole('button', { name: 'Step Forward' })
    for (let i = 0; i < 20 && !stepForwardBtn.disabled; i += 1) {
      fireEvent.click(stepForwardBtn)
    }
    expect(screen.getByText('Traversal complete (levelorder): [1, 2, 3, 5, 6].')).toBeInTheDocument()
    expect(treeCode.getByText('Active line: 29')).toBeInTheDocument()
  })

  it('Priority 2 (Shell, Counting, Radix, Bucket Sort): render bars, step sorting, and sync CodeTabs', () => {
    renderApp()
    const sidebar = within(screen.getByRole('complementary', { name: 'Algorithms and Data Structures' }))

    const cases = [
      { name: 'Shell Sort', snippetMarker: 'void shellSort', activeLine: 'Active line: 3' },
      { name: 'Counting Sort', snippetMarker: 'void countingSort', activeLine: 'Active line: 5' },
      { name: 'Radix Sort', snippetMarker: 'void radixSort', activeLine: 'Active line: 6' },
      { name: 'Bucket Sort', snippetMarker: 'void bucketSort', activeLine: 'Active line: 8, 9' },
    ]

    for (const item of cases) {
      fireEvent.click(sidebar.getByRole('button', { name: item.name }))
      expect(screen.getByRole('heading', { name: item.name })).toBeInTheDocument()
      const codeSection = within(screen.getByRole('region', { name: 'Implementation code viewer' }))
      expect(codeSection.getByRole('tabpanel')).toHaveTextContent(item.snippetMarker)
      expect(codeSection.getByText(item.activeLine)).toBeInTheDocument()
    }
  })

  it('Priority 2 (Jump & Interpolation Search): render sorted search UI, step through probes, and sync CodeTabs', () => {
    renderApp()
    const sidebar = within(screen.getByRole('complementary', { name: 'Algorithms and Data Structures' }))

    // Jump Search
    fireEvent.click(sidebar.getByRole('button', { name: 'Jump Search' }))
    expect(screen.getByRole('heading', { name: 'Jump Search' })).toBeInTheDocument()
    const jumpCode = within(screen.getByRole('region', { name: 'Implementation code viewer' }))
    expect(jumpCode.getByRole('tabpanel')).toHaveTextContent('int jumpSearch')
    expect(jumpCode.getByText('Active line: 2')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Step Forward' }))
    expect(jumpCode.getByText('Active line: 4, 5')).toBeInTheDocument()

    // Interpolation Search
    fireEvent.click(sidebar.getByRole('button', { name: 'Interpolation Search' }))
    expect(screen.getByRole('heading', { name: 'Interpolation Search' })).toBeInTheDocument()
    const interpCode = within(screen.getByRole('region', { name: 'Implementation code viewer' }))
    expect(interpCode.getByRole('tabpanel')).toHaveTextContent('int interpolationSearch')
    expect(interpCode.getByText('Active line: 2')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Step Forward' }))
    expect(interpCode.getByText('Active line: 5, 6')).toBeInTheDocument()
  })

  it('Priority 2 (Tower of Hanoi & N-Queens): validates bounds, solves moves/boards, and syncs CodeTabs', () => {
    renderApp()
    const sidebar = within(screen.getByRole('complementary', { name: 'Algorithms and Data Structures' }))

    // Tower of Hanoi
    fireEvent.click(sidebar.getByRole('button', { name: 'Tower of Hanoi' }))
    expect(screen.getByRole('heading', { name: 'Tower of Hanoi' })).toBeInTheDocument()
    const hanoiCode = within(screen.getByRole('region', { name: 'Implementation code viewer' }))
    expect(hanoiCode.getByRole('tabpanel')).toHaveTextContent('void hanoi')

    const diskInput = screen.getByLabelText('Hanoi disk count')
    fireEvent.change(diskInput, { target: { value: '9' } })
    fireEvent.click(screen.getByRole('button', { name: 'Generate Moves' }))
    expect(screen.getByText(/Enter an integer disk count between 1 and 6/i)).toBeInTheDocument()

    fireEvent.change(diskInput, { target: { value: '2' } })
    fireEvent.click(screen.getByRole('button', { name: 'Generate Moves' }))
    const hanoiNext = screen.getByRole('button', { name: 'Step Forward' })
    for (let i = 0; i < 10 && !hanoiNext.disabled; i += 1) {
      fireEvent.click(hanoiNext)
    }
    expect(screen.getByText('Tower of Hanoi complete! Moved 2 disks to peg C in 3 moves.')).toBeInTheDocument()
    expect(hanoiCode.getByText('Active line: 10')).toBeInTheDocument()

    // N-Queens
    fireEvent.click(sidebar.getByRole('button', { name: 'N-Queens' }))
    expect(screen.getByRole('heading', { name: 'N-Queens' })).toBeInTheDocument()
    const nqCode = within(screen.getByRole('region', { name: 'Implementation code viewer' }))
    expect(nqCode.getByRole('tabpanel')).toHaveTextContent('bool solveNQueens')

    const sizeInput = screen.getByLabelText('N-Queens board size')
    fireEvent.change(sizeInput, { target: { value: '0' } })
    fireEvent.click(screen.getByRole('button', { name: 'Solve N-Queens' }))
    expect(screen.getByText(/Enter an integer N between 1 and 6/i)).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'N=4' }))
    const nqNext = screen.getByRole('button', { name: 'Step Forward' })
    for (let i = 0; i < 80 && !nqNext.disabled; i += 1) {
      fireEvent.click(nqNext)
    }
    expect(screen.getByText(/Solved 4-Queens! Placed 4 non-attacking queens/i)).toBeInTheDocument()
    expect(nqCode.getByText('Active line: 8')).toBeInTheDocument()
  })

  it('Priority 2 (Sudoku Solver & Rat in a Maze): validates grids, backtracks to solutions, and syncs CodeTabs', () => {
    renderApp()
    const sidebar = within(screen.getByRole('complementary', { name: 'Algorithms and Data Structures' }))

    // Sudoku Solver
    fireEvent.click(sidebar.getByRole('button', { name: 'Sudoku Solver' }))
    expect(screen.getByRole('heading', { name: 'Sudoku Solver' })).toBeInTheDocument()
    const sdkCode = within(screen.getByRole('region', { name: 'Implementation code viewer' }))
    expect(sdkCode.getByRole('tabpanel')).toHaveTextContent('bool solveSudoku')

    const gridInput = screen.getByLabelText('Sudoku grid input')
    fireEvent.change(gridInput, { target: { value: '1 1 0 4; 0 0 0 0; 0 0 0 0; 0 0 0 0' } })
    fireEvent.click(screen.getByRole('button', { name: 'Load Grid' }))
    expect(screen.getByText(/Initial conflict with digit 1/i)).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Reset Puzzle' }))
    const sdkNext = screen.getByRole('button', { name: 'Step Forward' })
    for (let i = 0; i < 40 && !sdkNext.disabled; i += 1) {
      fireEvent.click(sdkNext)
    }
    expect(screen.getByText(/Sudoku solved!/i)).toBeInTheDocument()
    expect(sdkCode.getByText('Active line: 22')).toBeInTheDocument()

    // Rat in a Maze
    fireEvent.click(sidebar.getByRole('button', { name: 'Rat in a Maze' }))
    expect(screen.getByRole('heading', { name: 'Rat in a Maze' })).toBeInTheDocument()
    const mazeCode = within(screen.getByRole('region', { name: 'Implementation code viewer' }))
    expect(mazeCode.getByRole('tabpanel')).toHaveTextContent('bool solveMaze')

    const mazeNext = screen.getByRole('button', { name: 'Step Forward' })
    for (let i = 0; i < 30 && !mazeNext.disabled; i += 1) {
      fireEvent.click(mazeNext)
    }
    expect(screen.getByText(/Reached goal \(3, 3\)!/i)).toBeInTheDocument()
    expect(mazeCode.getByText('Active line: 6')).toBeInTheDocument()
  })

  it('Priority 2 (Bellman-Ford & Floyd-Warshall): validates edges, computes shortest paths, and syncs CodeTabs', () => {
    renderApp()
    const sidebar = within(screen.getByRole('complementary', { name: 'Algorithms and Data Structures' }))

    // Bellman-Ford
    fireEvent.click(sidebar.getByRole('button', { name: 'Bellman-Ford Shortest Path' }))
    expect(screen.getByRole('heading', { name: 'Bellman-Ford Shortest Path' })).toBeInTheDocument()
    const bfCode = within(screen.getByRole('region', { name: 'Implementation code viewer' }))
    expect(bfCode.getByRole('tabpanel')).toHaveTextContent('bellmanFord')

    fireEvent.change(screen.getByLabelText('Directed edge weight'), { target: { value: 'abc' } })
    fireEvent.click(screen.getByRole('button', { name: 'Update Edge' }))
    expect(screen.getByText(/Enter an integer edge weight between -99 and 99/i)).toBeInTheDocument()

    const bfNext = screen.getByRole('button', { name: 'Step Forward' })
    for (let i = 0; i < 25 && !bfNext.disabled; i += 1) {
      fireEvent.click(bfNext)
    }
    expect(screen.getByText(/Bellman-Ford complete! No negative cycle reachable from A/i)).toBeInTheDocument()
    expect(bfCode.getByText('Active line: 12')).toBeInTheDocument()

    // Floyd-Warshall
    fireEvent.click(sidebar.getByRole('button', { name: 'Floyd-Warshall All-Pairs' }))
    expect(screen.getByRole('heading', { name: 'Floyd-Warshall All-Pairs' })).toBeInTheDocument()
    const fwCode = within(screen.getByRole('region', { name: 'Implementation code viewer' }))
    expect(fwCode.getByRole('tabpanel')).toHaveTextContent('void floydWarshall')

    const fwNext = screen.getByRole('button', { name: 'Step Forward' })
    for (let i = 0; i < 30 && !fwNext.disabled; i += 1) {
      fireEvent.click(fwNext)
    }
    expect(screen.getByText(/Floyd-Warshall complete! All-pairs shortest path matrix/i)).toBeInTheDocument()
    expect(fwCode.getByText('Active line: 12')).toBeInTheDocument()
  })

  it('Priority 2 Complete (Prim, Kruskal, Disjoint Set, Topological Sort, Cycle Detection): full UI & CodeTabs sync', () => {
    renderApp()
    const sidebar = within(screen.getByRole('complementary', { name: 'Algorithms and Data Structures' }))

    // Disjoint Set (Union-Find)
    fireEvent.click(sidebar.getByRole('button', { name: 'Disjoint Set (Union-Find)' }))
    expect(screen.getByRole('heading', { name: 'Disjoint Set (Union-Find)' })).toBeInTheDocument()
    const dsuCode = within(screen.getByRole('region', { name: 'Implementation code viewer' }))
    expect(dsuCode.getByRole('tabpanel')).toHaveTextContent('struct DSU')
    fireEvent.click(screen.getByRole('button', { name: 'Union (A, B)' }))
    fireEvent.click(screen.getByRole('button', { name: 'Step Forward' }))
    expect(screen.getByText(/Union by rank: attached root 1 under root 0/i)).toBeInTheDocument()
    expect(dsuCode.getByText('Active line: 12')).toBeInTheDocument()

    // Prim's MST
    fireEvent.click(sidebar.getByRole('button', { name: "Prim's MST" }))
    expect(screen.getByRole('heading', { name: "Prim's MST" })).toBeInTheDocument()
    const primCode = within(screen.getByRole('region', { name: 'Implementation code viewer' }))
    expect(primCode.getByRole('tabpanel')).toHaveTextContent('int primMST')
    const primNext = screen.getByRole('button', { name: 'Step Forward' })
    for (let i = 0; i < 30 && !primNext.disabled; i += 1) fireEvent.click(primNext)
    expect(screen.getByText(/Prim's MST complete! 5 edges, total weight = 13/i)).toBeInTheDocument()
    expect(primCode.getByText('Active line: 12')).toBeInTheDocument()

    // Kruskal's MST
    fireEvent.click(sidebar.getByRole('button', { name: "Kruskal's MST" }))
    expect(screen.getByRole('heading', { name: "Kruskal's MST" })).toBeInTheDocument()
    const kruskalCode = within(screen.getByRole('region', { name: 'Implementation code viewer' }))
    expect(kruskalCode.getByRole('tabpanel')).toHaveTextContent('int kruskalMST')
    const kruskalNext = screen.getByRole('button', { name: 'Step Forward' })
    for (let i = 0; i < 20 && !kruskalNext.disabled; i += 1) fireEvent.click(kruskalNext)
    expect(screen.getByText(/Kruskal's MST complete! Selected 5 edges, total weight = 13/i)).toBeInTheDocument()
    expect(kruskalCode.getByText('Active line: 10')).toBeInTheDocument()

    // Topological Sort
    fireEvent.click(sidebar.getByRole('button', { name: 'Topological Sort' }))
    expect(screen.getByRole('heading', { name: 'Topological Sort' })).toBeInTheDocument()
    const topoCode = within(screen.getByRole('region', { name: 'Implementation code viewer' }))
    expect(topoCode.getByRole('tabpanel')).toHaveTextContent('topoSort')
    const topoNext = screen.getByRole('button', { name: 'Step Forward' })
    for (let i = 0; i < 25 && !topoNext.disabled; i += 1) fireEvent.click(topoNext)
    expect(screen.getByText(/Topological Sort complete! Valid DAG order:/i)).toBeInTheDocument()
    expect(topoCode.getByText('Active line: 9')).toBeInTheDocument()

    // Cycle Detection
    fireEvent.click(sidebar.getByRole('button', { name: 'Cycle Detection' }))
    expect(screen.getByRole('heading', { name: 'Cycle Detection' })).toBeInTheDocument()
    const cycCode = within(screen.getByRole('region', { name: 'Implementation code viewer' }))
    expect(cycCode.getByRole('tabpanel')).toHaveTextContent('bool dfsCycle')
    const cycNext = screen.getByRole('button', { name: 'Step Forward' })
    for (let i = 0; i < 20 && !cycNext.disabled; i += 1) fireEvent.click(cycNext)
    expect(screen.getByText(/Cycle detected! Back-edge E -> B/i)).toBeInTheDocument()
    expect(cycCode.getByText('Active line: 4')).toBeInTheDocument()
  })
})

describe('Landing page (/), routing (/visualizer), Bubble preview & auth state', () => {
  beforeEach(() => {
    localStorage.clear()
    vi.useFakeTimers()
  })

  afterEach(() => {
    window.history.replaceState({}, '', '/')
    vi.useRealTimers()
    vi.restoreAllMocks()
  })

  it('renders landing copy, Bubble preview controls, and handles route & modal navigation', () => {
    renderApp('/')

    expect(window.location.pathname).toBe('/')
    expect(screen.getByRole('heading', { name: 'See every step of your code.' })).toBeInTheDocument()
    expect(
      screen.getByText('Watch sorting, searching, stacks, trees and graphs move one step at a time.')
    ).toBeInTheDocument()
    expect(screen.getByText('No account needed to try it.')).toBeInTheDocument()

    // Header on '/' has brand logo, theme toggle, Log in, Sign up — without Topics menu toggle
    expect(screen.getByRole('link', { name: /DSA Visualizer/i })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /Topics menu/i })).not.toBeInTheDocument()

    // Bubble Sort preview starts playing and supports Pause / Play and Step
    const preview = screen.getByRole('region', { name: 'Interactive Bubble Sort preview' })
    expect(within(preview).getByText('Bubble Sort')).toBeInTheDocument()
    expect(within(preview).getByText(/Starting Bubble Sort/i)).toBeInTheDocument()
    fireEvent.click(within(preview).getByRole('button', { name: 'Pause' }))
    expect(within(preview).getByRole('button', { name: 'Play' })).toBeInTheDocument()
    fireEvent.click(within(preview).getByRole('button', { name: 'Step' }))
    expect(within(preview).getByText(/Comparing index 0/i)).toBeInTheDocument()

    // Sign up free opens the signup modal in register mode
    fireEvent.click(screen.getByRole('button', { name: 'Sign up free' }))
    expect(screen.getByRole('dialog')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Create your account' })).toBeInTheDocument()
    fireEvent.keyDown(window, { key: 'Escape' })
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()

    // Start visualizing navigates to '/visualizer' in Guest Mode
    fireEvent.click(screen.getByRole('button', { name: 'Start visualizing' }))
    expect(window.location.pathname).toBe('/visualizer')
    expect(screen.getByRole('heading', { name: 'Bubble Sort' })).toBeInTheDocument()

    // Clicking the header logo returns home to '/'
    fireEvent.click(screen.getByRole('link', { name: /DSA Visualizer/i }))
    expect(window.location.pathname).toBe('/')
    expect(screen.getByRole('heading', { name: 'See every step of your code.' })).toBeInTheDocument()

    // Browser Back button (popstate) returns to '/visualizer'
    act(() => {
      window.history.replaceState({}, '', '/visualizer')
      window.dispatchEvent(new PopStateEvent('popstate'))
    })
    expect(screen.getByRole('complementary', { name: 'Algorithms and Data Structures' })).toBeInTheDocument()
  })

  it('shows user name and hides signup buttons on landing page when authenticated', async () => {
    vi.useRealTimers()
    localStorage.setItem('dsa-visualizer-token', 'valid-jwt-token')
    vi.spyOn(globalThis, 'fetch').mockImplementation(async (url) => {
      if (String(url).includes('/auth/me')) {
        return new Response(JSON.stringify({ user: { id: 'u1', name: 'Asha', email: 'asha@example.com' } }), {
          status: 200,
        })
      }
      return new Response('{}', { status: 200 })
    })

    renderApp('/')

    await waitFor(() => {
      expect(screen.getByText('Asha')).toBeInTheDocument()
    })
    expect(screen.getByRole('button', { name: 'Log out' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Sign up' })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Sign up free' })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Log in' })).not.toBeInTheDocument()
  })

  it('Bubble Sort compact layout: overlay sidebar, Info & Complexity popup, Saved Inputs popup & mobile Visual/Code tabs', () => {
    renderApp('/visualizer')

    // Info & Complexity popup opens and closes cleanly
    fireEvent.click(screen.getByRole('button', { name: /Info & Complexity/i }))
    expect(screen.getByRole('dialog', { name: /Bubble Sort — Overview & Complexity/i })).toBeInTheDocument()
    expect(screen.getByRole('region', { name: 'Time and Space Complexity' })).toBeInTheDocument()
    fireEvent.keyDown(window, { key: 'Escape' })
    expect(screen.queryByRole('dialog')).toBeNull()

    // Saved Inputs popup opens and closes cleanly
    fireEvent.click(screen.getByRole('button', { name: 'Saved Inputs' }))
    expect(screen.getByRole('dialog', { name: 'Saved Inputs' })).toBeInTheDocument()
    expect(screen.getByText(/Log in to save custom inputs/i)).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Close' }))
    expect(screen.queryByRole('dialog')).toBeNull()

    // Mobile Visual / Code tabs toggle aria-selected state cleanly
    const codeTab = screen.getByRole('tab', { name: 'Code' })
    const visualTab = screen.getByRole('tab', { name: 'Visual' })
    expect(visualTab).toHaveAttribute('aria-selected', 'true')
    fireEvent.click(codeTab)
    expect(codeTab).toHaveAttribute('aria-selected', 'true')
    expect(visualTab).toHaveAttribute('aria-selected', 'false')

    // Overlay sidebar toggles via Topics menu button and closes on Escape & selection
    const topicsBtn = screen.getByRole('button', { name: /Topics menu/i })
    expect(topicsBtn).toHaveAttribute('aria-expanded', 'false')
    fireEvent.click(topicsBtn)
    expect(topicsBtn).toHaveAttribute('aria-expanded', 'true')
    fireEvent.keyDown(window, { key: 'Escape' })
    expect(topicsBtn).toHaveAttribute('aria-expanded', 'false')
  })

  it('Whole-website compact layout: Searching selector, Info & Complexity, Saved Inputs & mobile tabs across categories', () => {
    renderApp('/visualizer')

    const sidebar = within(screen.getByRole('complementary', { name: 'Algorithms and Data Structures' }))

    // Searching exposes compact algorithm selector in header
    fireEvent.click(sidebar.getByRole('button', { name: 'Linear Search' }))
    const selector = screen.getByLabelText('Algorithm selector')
    expect(selector).toHaveValue('linear-search')
    fireEvent.change(selector, { target: { value: 'binary-search' } })
    expect(screen.getByRole('heading', { name: 'Binary Search' })).toBeInTheDocument()

    // Non-sorting visualizers open Info & Complexity and Saved Inputs popups cleanly
    for (const topicName of ['Stack', 'Binary Search Tree', 'Graph (BFS & DFS)', '0/1 Knapsack', 'Sudoku Solver']) {
      fireEvent.click(sidebar.getByRole('button', { name: topicName }))
      expect(screen.getByRole('heading', { name: topicName })).toBeInTheDocument()

      fireEvent.click(screen.getByRole('button', { name: /Info & Complexity/i }))
      expect(screen.getByRole('region', { name: 'Time and Space Complexity' })).toBeInTheDocument()
      fireEvent.click(screen.getByRole('button', { name: 'Close' }))

      fireEvent.click(screen.getByRole('button', { name: 'Saved Inputs' }))
      expect(screen.getByRole('dialog', { name: 'Saved Inputs' })).toBeInTheDocument()
      fireEvent.click(screen.getByRole('button', { name: 'Close' }))

      const codeTab = screen.getByRole('tab', { name: 'Code' })
      fireEvent.click(codeTab)
      expect(codeTab).toHaveAttribute('aria-selected', 'true')
      fireEvent.click(screen.getByRole('tab', { name: 'Visual' }))
    }

    // Resizable divider adjusts split percentage via keyboard and resets on Home
    const divider = screen.getByRole('separator', { name: 'Resize visualization and code panels' })
    expect(divider).toHaveAttribute('aria-valuenow', '60')
    fireEvent.keyDown(divider, { key: 'ArrowLeft' })
    expect(divider).toHaveAttribute('aria-valuenow', '56')
    fireEvent.keyDown(divider, { key: 'ArrowRight' })
    expect(divider).toHaveAttribute('aria-valuenow', '60')
    fireEvent.keyDown(divider, { key: 'ArrowLeft' })
    fireEvent.keyDown(divider, { key: 'ArrowLeft' })
    expect(divider).toHaveAttribute('aria-valuenow', '52')
    fireEvent.keyDown(divider, { key: 'Home' })
    expect(divider).toHaveAttribute('aria-valuenow', '60')
  })
})
