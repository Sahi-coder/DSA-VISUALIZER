import { useAuth } from '../hooks/useAuth'

function Navbar({
  theme,
  onToggleTheme,
  isSidebarOpen,
  onToggleSidebar,
  onOpenAuth,
  showSidebarToggle = true,
  onNavigateHome,
}) {
  const { user, isAuthenticated, isLoading, logout } = useAuth()
  const isDark = theme === 'dark'

  function handleBrandClick(event) {
    if (
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey ||
      event.button !== 0
    ) {
      return
    }
    if (onNavigateHome) {
      event.preventDefault()
      onNavigateHome()
    }
  }

  return (
    <header className="sticky top-0 z-30 shrink-0 border-b border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
      <div className="mx-auto flex h-12 max-w-[1600px] items-center justify-between gap-2 px-3 sm:px-5">
        <div className="flex min-w-0 items-center gap-2">
          {showSidebarToggle && (
            <button
              type="button"
              onClick={onToggleSidebar}
              aria-label={isSidebarOpen ? 'Close topics' : 'Topics menu'}
              aria-expanded={isSidebarOpen}
              className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100 sm:text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                className="h-4 w-4 shrink-0"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d={
                    isSidebarOpen
                      ? 'M6 18L18 6M6 6l12 12'
                      : 'M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5'
                  }
                />
              </svg>
              <span>{isSidebarOpen ? 'Close' : 'Topics'}</span>
            </button>
          )}

          <a
            href="/"
            onClick={handleBrandClick}
            className="flex min-w-0 items-center gap-2 rounded-md py-0.5 text-slate-900 hover:opacity-90 dark:text-slate-100"
          >
            <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-teal-700 text-xs font-semibold text-white dark:bg-teal-700">
              DV
            </span>
            <span className="truncate text-sm font-semibold tracking-tight sm:text-base">
              DSA Visualizer
            </span>
          </a>
        </div>

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2.5">
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
            className="rounded-lg border border-slate-200 bg-slate-50 px-2 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 sm:px-3 sm:text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            <span className="sm:hidden">{isDark ? 'Light' : 'Dark'}</span>
            <span className="hidden sm:inline">{isDark ? 'Light Theme' : 'Dark Theme'}</span>
          </button>

          {isAuthenticated ? (
            <div className="flex items-center gap-1.5 sm:gap-2">
              <span className="inline-block max-w-[96px] truncate rounded-md border border-teal-200 bg-teal-50 px-2 py-1 text-xs font-medium text-teal-800 sm:max-w-none sm:px-2.5 dark:border-teal-800 dark:bg-slate-800 dark:text-teal-300">
                {user.name}
              </span>
              <button
                type="button"
                onClick={logout}
                className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 sm:px-3 sm:text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                Log out
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-1.5 sm:gap-2">
              <span className="hidden rounded-md border border-slate-200 bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600 lg:inline-block dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
                {isLoading ? 'Checking session...' : 'Guest Mode'}
              </span>
              <button
                type="button"
                onClick={() => onOpenAuth('login')}
                className="rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 sm:px-3 sm:text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                Log in
              </button>
              <button
                type="button"
                onClick={() => onOpenAuth('register')}
                className="rounded-lg bg-teal-700 px-2.5 py-1.5 text-xs font-medium text-white hover:bg-teal-800 sm:px-3 sm:text-sm dark:bg-teal-700 dark:hover:bg-teal-800"
              >
                Sign up
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}

export default Navbar
