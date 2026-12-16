import { useAuth } from '../hooks/useAuth'

function Navbar({
  theme,
  onToggleTheme,
  isSidebarOpen,
  onToggleSidebar,
  onOpenAuth,
}) {
  const { user, isAuthenticated, isLoading, logout } = useAuth()
  const isDark = theme === 'dark'

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-4 sm:px-6">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onToggleSidebar}
            aria-label={isSidebarOpen ? 'Close topics' : 'Topics menu'}
            aria-expanded={isSidebarOpen}
            className="inline-flex items-center justify-center rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-100 md:hidden dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            {isSidebarOpen ? 'Close' : 'Topics'}
          </button>

          <div className="flex items-center gap-2">
            <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-teal-700 text-xs font-semibold text-white dark:bg-teal-700">
              DV
            </span>
            <span className="truncate text-sm font-semibold tracking-tight text-slate-900 sm:text-base dark:text-slate-100">
              DSA Visualizer
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-2.5">
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
            className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 sm:px-3 sm:text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            <span className="sm:hidden">{isDark ? 'Light' : 'Dark'}</span>
            <span className="hidden sm:inline">{isDark ? 'Light Theme' : 'Dark Theme'}</span>
          </button>

          {isAuthenticated ? (
            <div className="flex items-center gap-2">
              <span className="hidden rounded-md border border-teal-200 bg-teal-50 px-2.5 py-1 text-xs font-medium text-teal-800 sm:inline-block dark:border-teal-800 dark:bg-slate-800 dark:text-teal-300">
                {user.name}
              </span>
              <button
                type="button"
                onClick={logout}
                className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 sm:text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                Log out
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <span className="hidden rounded-md border border-slate-200 bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600 lg:inline-block dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
                {isLoading ? 'Checking session...' : 'Guest Mode'}
              </span>
              <button
                type="button"
                onClick={() => onOpenAuth('login')}
                className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 sm:px-3 sm:text-sm dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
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
