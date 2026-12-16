import { useEffect, useState } from 'react'
import { apiRequest } from '../api/client'
import { useAuth } from '../hooks/useAuth'

function SavedInputsPanel({
  algorithmId,
  currentPayload,
  onLoadPayload,
  onOpenAuth,
}) {
  const { isAuthenticated, token } = useAuth()
  const [label, setLabel] = useState('')
  const [inputs, setInputs] = useState([])
  const [loadedKey, setLoadedKey] = useState('')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const queryKey = isAuthenticated && token ? `${token}:${algorithmId}` : ''
  const isLoading = Boolean(queryKey) && loadedKey !== queryKey

  useEffect(() => {
    if (!queryKey) {
      return undefined
    }

    let cancelled = false
    apiRequest(`/inputs?algorithmId=${encodeURIComponent(algorithmId)}`, {
      token,
    })
      .then((data) => {
        if (!cancelled) {
          setInputs(data.inputs || [])
          setError('')
          setLoadedKey(queryKey)
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err.message || 'Failed to load saved inputs.')
          setLoadedKey(queryKey)
        }
      })

    return () => {
      cancelled = true
    }
  }, [queryKey, algorithmId, token])

  async function handleSave(event) {
    event.preventDefault()
    const trimmed = label.trim()
    if (!trimmed) {
      setError('Enter a short label for this input before saving.')
      return
    }

    setError('')
    setSaving(true)
    try {
      const data = await apiRequest('/inputs', {
        method: 'POST',
        token,
        body: {
          algorithmId,
          label: trimmed,
          payload: currentPayload,
        },
      })
      setInputs((prev) => [data.input, ...prev])
      setLabel('')
    } catch (err) {
      setError(err.message || 'Could not save input.')
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete(id) {
    setError('')
    try {
      await apiRequest(`/inputs/${id}`, {
        method: 'DELETE',
        token,
      })
      setInputs((prev) => prev.filter((item) => item.id !== id))
    } catch (err) {
      setError(err.message || 'Could not delete saved input.')
    }
  }

  if (!isAuthenticated) {
    return (
      <section className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 dark:border-slate-800 dark:bg-slate-900">
        <p className="text-xs text-slate-600 sm:text-sm dark:text-slate-400">
          Log in to save custom inputs for this visualizer and load them anytime.
        </p>
        {onOpenAuth && (
          <button
            type="button"
            onClick={() => onOpenAuth('login')}
            className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            Log in to save
          </button>
        )}
      </section>
    )
  }

  return (
    <section className="space-y-3 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          My Saved Inputs
        </h2>
        {isLoading && (
          <span className="text-xs text-slate-500 dark:text-slate-400">
            Loading...
          </span>
        )}
      </div>

      <form onSubmit={handleSave} className="flex flex-wrap items-center gap-2">
        <input
          type="text"
          value={label}
          onChange={(event) => setLabel(event.target.value)}
          placeholder="Label (e.g. Reverse sorted, Edge case)"
          maxLength={80}
          aria-label="Saved input label"
          className="min-w-48 flex-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-900 focus:border-teal-700 focus:outline-none dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100 dark:focus:border-teal-500"
        />
        <button
          type="submit"
          disabled={saving}
          className="rounded-lg bg-teal-700 px-3.5 py-1.5 text-sm font-medium text-white hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-teal-600 dark:hover:bg-teal-500"
        >
          {saving ? 'Saving...' : 'Save Current Input'}
        </button>
      </form>

      {error && (
        <p className="text-xs font-medium text-rose-700 dark:text-rose-400">
          {error}
        </p>
      )}

      {!isLoading && inputs.length === 0 ? (
        <p className="text-xs text-slate-500 dark:text-slate-400">
          No saved inputs for this topic yet.
        </p>
      ) : (
        <ul className="flex flex-wrap gap-2">
          {inputs.map((item) => (
            <li
              key={item.id}
              className="flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-800"
            >
              <span className="font-medium text-slate-800 dark:text-slate-200">
                {item.label}
              </span>
              <button
                type="button"
                onClick={() => onLoadPayload(item.payload)}
                className="rounded bg-white px-2 py-0.5 font-medium text-teal-700 border border-slate-200 hover:bg-teal-50 dark:border-slate-600 dark:bg-slate-900 dark:text-teal-300 dark:hover:bg-slate-700"
              >
                Load
              </button>
              <button
                type="button"
                onClick={() => handleDelete(item.id)}
                aria-label={`Delete ${item.label}`}
                className="rounded px-1.5 py-0.5 font-medium text-rose-700 hover:bg-rose-100 dark:text-rose-400 dark:hover:bg-rose-950/60"
              >
                Delete
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

export default SavedInputsPanel
