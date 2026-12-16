import { useEffect, useState } from 'react'
import { apiRequest } from '../api/client'
import { AuthContext } from './AuthContext'

const TOKEN_STORAGE_KEY = 'dsa-visualizer-token'

function readStoredToken() {
  try {
    return localStorage.getItem(TOKEN_STORAGE_KEY) || ''
  } catch {
    return ''
  }
}

function writeStoredToken(token) {
  try {
    if (token) {
      localStorage.setItem(TOKEN_STORAGE_KEY, token)
    } else {
      localStorage.removeItem(TOKEN_STORAGE_KEY)
    }
  } catch {
    // Ignore storage errors
  }
}

export function AuthProvider({ children }) {
  const [token, setToken] = useState(readStoredToken)
  const [user, setUser] = useState(null)
  const [isLoading, setIsLoading] = useState(() => Boolean(readStoredToken()))

  useEffect(() => {
    if (!token) {
      return undefined
    }

    let cancelled = false

    apiRequest('/auth/me', { token })
      .then((data) => {
        if (!cancelled) {
          setUser(data.user)
        }
      })
      .catch((error) => {
        if (!cancelled && error.status === 401) {
          setToken('')
          setUser(null)
          writeStoredToken('')
        }
      })
      .finally(() => {
        if (!cancelled) {
          setIsLoading(false)
        }
      })

    return () => {
      cancelled = true
    }
  }, [token])

  async function login(email, password) {
    const data = await apiRequest('/auth/login', {
      method: 'POST',
      body: { email, password },
    })
    writeStoredToken(data.token)
    setToken(data.token)
    setUser(data.user)
    return data.user
  }

  async function register(name, email, password) {
    const data = await apiRequest('/auth/register', {
      method: 'POST',
      body: { name, email, password },
    })
    writeStoredToken(data.token)
    setToken(data.token)
    setUser(data.user)
    return data.user
  }

  function logout() {
    writeStoredToken('')
    setToken('')
    setUser(null)
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: Boolean(user && token),
        isLoading,
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}
