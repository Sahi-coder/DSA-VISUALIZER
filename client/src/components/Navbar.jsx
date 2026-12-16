function Navbar({ theme, onToggleTheme, isSidebarOpen, onToggleSidebar }) {
  const isDark = theme === 'dark'

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-4 sm:px-6">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onToggleSidebar}
            aria-label="Toggle algorithm navigation"
            aria-expanded={isSidebarOpen}
            className="inline-flex items-center justify-center rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-100 md:hidden dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            {isSidebarOpen ? 'Close' : 'Topics'}
          </button>

          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-7 w-7 items-center justify-center rounded-md bg-teal-700 text-xs font-semibold text-white dark:bg-teal-600">
              DV
            </span>
            <span className="text-base font-semibold tracking-tight text-slate-900 dark:text-slate-100">
              DSA Visualizer
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
            className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 sm:text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            {isDark ? 'Light Theme' : 'Dark Theme'}
          </button>

          <span className="hidden rounded-md border border-slate-200 bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600 sm:inline-block dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
            Guest Mode
          </span>

          <button
            type="button"
            disabled
            title="Authentication will be added in Phase 7"
            className="hidden cursor-not-allowed rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-400 sm:inline-block sm:text-sm dark:border-slate-800 dark:bg-slate-900 dark:text-slate-500"
          >
            Log in (Soon)
          </button>
        </div>
      </div>
    </header>
  )
}

export default Navbar
