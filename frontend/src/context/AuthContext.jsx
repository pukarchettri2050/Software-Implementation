import React, { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { api } from '../api/client'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    let mounted = true
    ;(async () => {
      try {
        // Ensure CSRF cookie exists for any immediate POSTs.
        await api.csrf().catch(() => {})
        const me = await api.me()
        if (mounted) setUser(me)
      } catch (e) {
        if (mounted) setUser(null)
      } finally {
        if (mounted) setLoading(false)
      }
    })()
    return () => {
      mounted = false
    }
  }, [])

  async function login(username, password) {
    setError(null)
    await api.csrf().catch(() => {})
    const res = await api.login({ username, password })
    setUser(res.user)
    return res
  }

  async function register(payload) {
    setError(null)
    await api.csrf().catch(() => {})
    const res = await api.register(payload)
    setUser(res.user)
    return res
  }

  async function logout() {
    setError(null)
    await api.csrf().catch(() => {})
    await api.logout()
    setUser(null)
  }

  const value = useMemo(() => ({ user, loading, error, setError, login, register, logout }), [user, loading, error])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
