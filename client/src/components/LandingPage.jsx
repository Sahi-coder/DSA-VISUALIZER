import { useAuth } from '../hooks/useAuth'
import LandingBubblePreview from './LandingBubblePreview'

function LandingPage({ onStartVisualizing, onSignUpFree }) {
  const { isAuthenticated } = useAuth()

  return (
    <main
      id="main-content"
      className="mx-auto flex w-full max-w-6xl flex-1 items-center px-4 py-10 sm:px-6 sm:py-16"
    >
      <div className="grid w-full grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
        <div className="min-w-0 lg:col-span-6">
          <h1 className="max-w-md text-4xl font-bold tracking-tight text-slate-900 sm:text-5xl dark:text-slate-100">
            See every step of your code.
          </h1>
          <p className="mt-5 max-w-md text-base leading-relaxed text-slate-600 sm:text-lg dark:text-slate-300">
            Watch sorting, searching, stacks, trees and graphs move one step at a time.
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onStartVisualizing}
              className="rounded-lg bg-teal-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-teal-800 dark:bg-teal-700 dark:hover:bg-teal-800"
            >
              Start visualizing
            </button>
            {!isAuthenticated && (
              <button
                type="button"
                onClick={onSignUpFree}
                className="rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800"
              >
                Sign up free
              </button>
            )}
          </div>

          <p className="mt-3 text-sm text-slate-600 dark:text-slate-400">
            No account needed to try it.
          </p>
        </div>

        <div className="min-w-0 lg:col-span-6">
          <LandingBubblePreview />
        </div>
      </div>
    </main>
  )
}

export default LandingPage
