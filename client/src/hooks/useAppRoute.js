import { useCallback, useEffect, useState } from 'react'

export const ROUTES = {
  home: '/',
  visualizer: '/visualizer',
}

/**
 * Normalizes any incoming path to a supported SPA route ('/' or '/visualizer').
 */
export function normalizeAppPath(pathname = '/') {
  if (typeof pathname !== 'string') return ROUTES.home
  const trimmed = pathname.replace(/\/+$/, '') || '/'
  if (trimmed === ROUTES.visualizer) {
    return ROUTES.visualizer
  }
  return ROUTES.home
}

function getCurrentPath() {
  if (typeof window === 'undefined') return ROUTES.home
  return normalizeAppPath(window.location.pathname)
}

/**
 * Lightweight History API router supporting '/', '/visualizer', Back/Forward, and refreshes.
 */
export function useAppRoute() {
  const [route, setRoute] = useState(getCurrentPath)

  useEffect(() => {
    function handlePopState() {
      setRoute(getCurrentPath())
    }

    window.addEventListener('popstate', handlePopState)
    return () => window.removeEventListener('popstate', handlePopState)
  }, [])

  const navigate = useCallback((to) => {
    const target = normalizeAppPath(to)
    if (typeof window === 'undefined') {
      setRoute(target)
      return
    }

    const currentNormalized = normalizeAppPath(window.location.pathname)
    if (currentNormalized !== target || window.location.pathname !== target) {
      window.history.pushState({}, '', target)
    }
    setRoute(target)
    window.scrollTo?.({ top: 0 })
  }, [])

  return {
    route,
    navigate,
    isHome: route === ROUTES.home,
    isVisualizer: route === ROUTES.visualizer,
  }
}
