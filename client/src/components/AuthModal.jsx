import { useEffect, useState } from 'react'
import { useAuth } from '../hooks/useAuth'

const EMAIL_REGEX = /^\S+@\S+\.\S+$/

function AuthModal({ initialMode = 'login', onClose }) {
  const { login, register } = useAuth()
  const [mode, setMode] = useState(initialMode)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        onClose()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [onClose])

  function switchMode(nextMode) {
    setMode(nextMode)
    setConfirmPassword('')
    setError('')
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')

    const trimmedEmail = email.trim()
    const trimmedName = name.trim()

    if (mode === 'register' && trimmedName.length < 2) {
      setError('Name must be at least 2 characters.')
      return
    }
    if (!EMAIL_REGEX.test(trimmedEmail)) {
      setError('Please enter a valid email address.')
      return
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters.')
      return
    }
    if (mode === 'register' && password !== confirmPassword) {
      setError('Passwords do not match.')
      return
    }

    setSubmitting(true)
    try {
      if (mode === 'register') {
        await register(trimmedName, trimmedEmail, password)
      } else {
        await login(trimmedEmail, password)
      }
      onClose()
    } catch (err) {
      setError(err.message || 'Authentication failed.')
    } finally {
      setSubmitting(false)
    }
  }

  const isRegister = mode === 'register'

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="auth-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-900/50 p-3 sm:p-5"
      onClick={onClose}
    >
      <div
        className="flex w-full max-w-[780px] flex-col overflow-hidden rounded-[20px] border border-slate-200 bg-white shadow-2xl md:flex-row dark:border-slate-800 dark:bg-slate-900"
        onClick={(event) => event.stopPropagation()}
      >
        {/* Left Accent Panel */}
        <div className="flex flex-col items-center justify-center bg-teal-700 p-6 text-center text-white sm:p-10 md:w-[44%] dark:bg-teal-800 dark:text-slate-100">
          <div className="max-w-[280px]">
            <p className="text-2xl font-bold tracking-tight sm:text-3xl">
              {isRegister ? 'Hello, Learner!' : 'Welcome Back'}
            </p>
            <p className="mt-3 text-sm leading-relaxed text-teal-50 dark:text-teal-100">
              {isRegister
                ? 'Already have an account? Log in to access your saved custom inputs and progress.'
                : 'Sign up free to save your custom arrays, inputs, and track your DSA progress.'}
            </p>
            <button
              type="button"
              onClick={() => switchMode(isRegister ? 'login' : 'register')}
              className="mt-6 w-full rounded-full bg-white px-7 py-3 text-sm font-bold text-teal-800 transition-transform hover:-translate-y-0.5 hover:bg-teal-50 sm:w-auto dark:border dark:border-teal-300 dark:bg-slate-950 dark:text-teal-200 dark:hover:bg-slate-900"
            >
              {isRegister ? 'Back to Login' : 'Create Account'}
            </button>
          </div>
        </div>

        {/* Right Form Panel */}
        <div className="relative flex flex-1 flex-col justify-center bg-white p-6 sm:p-10 dark:bg-slate-900">
          <button
            type="button"
            onClick={onClose}
            aria-label="Close authentication modal"
            className="absolute right-4 top-4 rounded-full border border-slate-200 px-3 py-1 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            Close
          </button>

          <div className="w-full">
            <h2
              id="auth-modal-title"
              className="pr-16 text-2xl font-bold text-slate-900 sm:text-[28px] dark:text-slate-100"
            >
              {isRegister ? 'Create your account' : 'Login'}
            </h2>
            <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-400">
              Visualizers always work in Guest Mode — sign in anytime to sync progress.
            </p>

            <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-3.5">
              {isRegister && (
                <div>
                  <label
                    htmlFor="auth-name"
                    className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300"
                  >
                    Name
                  </label>
                  <input
                    id="auth-name"
                    type="text"
                    autoComplete="name"
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    placeholder="Full Name"
                    className="w-full rounded-[10px] border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 transition-colors focus:border-teal-700 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:border-teal-400"
                  />
                </div>
              )}

              <div>
                <label
                  htmlFor="auth-email"
                  className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300"
                >
                  Email
                </label>
                <input
                  id="auth-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="you@example.com"
                  className="w-full rounded-[10px] border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 transition-colors focus:border-teal-700 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:border-teal-400"
                />
              </div>

              <div>
                <label
                  htmlFor="auth-password"
                  className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300"
                >
                  Password
                </label>
                <input
                  id="auth-password"
                  type="password"
                  autoComplete={isRegister ? 'new-password' : 'current-password'}
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="At least 6 characters"
                  className="w-full rounded-[10px] border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 transition-colors focus:border-teal-700 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:border-teal-400"
                />
              </div>

              {isRegister && (
                <div>
                  <label
                    htmlFor="auth-confirm-password"
                    className="mb-1 block text-xs font-medium text-slate-700 dark:text-slate-300"
                  >
                    Confirm Password
                  </label>
                  <input
                    id="auth-confirm-password"
                    type="password"
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(event) => setConfirmPassword(event.target.value)}
                    placeholder="Confirm Password"
                    className="w-full rounded-[10px] border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 transition-colors focus:border-teal-700 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:border-teal-400"
                  />
                </div>
              )}

              {error && (
                <p className="rounded-[10px] border border-rose-300 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-800 dark:border-rose-800 dark:bg-rose-950/50 dark:text-rose-200">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-[10px] bg-teal-700 px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-teal-700 dark:hover:bg-teal-800"
              >
                {submitting
                  ? isRegister
                    ? 'Creating account...'
                    : 'Logging in...'
                  : isRegister
                    ? 'Register'
                    : 'Login'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  )
}

export default AuthModal
