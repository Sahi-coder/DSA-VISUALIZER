import { useEffect, useMemo, useState } from 'react'
import { apiRequest } from '../api/client'
import { useAuth } from './useAuth'

export function useProgress() {
  const { isAuthenticated, token } = useAuth()
  const [completedList, setCompletedList] = useState([])
  const [loadedToken, setLoadedToken] = useState('')
  const [savingId, setSavingId] = useState('')
  const [error, setError] = useState('')

  const activeToken = isAuthenticated && token ? token : ''
  const isLoading = Boolean(activeToken) && loadedToken !== activeToken

  useEffect(() => {
    if (!activeToken) {
      return undefined
    }

    let cancelled = false
    apiRequest('/progress', { token: activeToken })
      .then((data) => {
        if (!cancelled) {
          const doneIds = (data.progress || [])
            .filter((item) => item.completed)
            .map((item) => item.algorithmId)
          setCompletedList(doneIds)
          setError('')
          setLoadedToken(activeToken)
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err.message || 'Could not load progress.')
          setLoadedToken(activeToken)
        }
      })

    return () => {
      cancelled = true
    }
  }, [activeToken])

  const completedIds = useMemo(
    () => (activeToken ? new Set(completedList) : new Set()),
    [activeToken, completedList]
  )

  function isCompleted(algorithmId) {
    return completedIds.has(algorithmId)
  }

  async function toggleProgress(algorithmId) {
    if (!activeToken) return
    const nextCompleted = !completedIds.has(algorithmId)

    setError('')
    setSavingId(algorithmId)
    try {
      await apiRequest('/progress', {
        method: 'POST',
        token: activeToken,
        body: { algorithmId, completed: nextCompleted },
      })

      setCompletedList((prev) => {
        if (nextCompleted) {
          return prev.includes(algorithmId) ? prev : [...prev, algorithmId]
        }
        return prev.filter((id) => id !== algorithmId)
      })
    } catch (err) {
      setError(err.message || 'Could not update progress.')
    } finally {
      setSavingId('')
    }
  }

  return {
    completedIds,
    completedCount: completedIds.size,
    isLoading,
    savingId,
    error,
    isCompleted,
    toggleProgress,
  }
}
