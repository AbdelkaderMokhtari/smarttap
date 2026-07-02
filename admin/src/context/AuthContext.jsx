import { createContext, useContext, useState } from 'react'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('smarttab_admin_token'))
  const [admin, setAdmin] = useState(() => {
    const stored = localStorage.getItem('smarttab_admin')
    return stored ? JSON.parse(stored) : null
  })

  const login = (newToken, newAdmin) => {
    localStorage.setItem('smarttab_admin_token', newToken)
    localStorage.setItem('smarttab_admin', JSON.stringify(newAdmin))
    setToken(newToken)
    setAdmin(newAdmin)
  }

  const logout = () => {
    localStorage.removeItem('smarttab_admin_token')
    localStorage.removeItem('smarttab_admin')
    setToken(null)
    setAdmin(null)
  }

  return (
    <AuthContext.Provider value={{ token, admin, login, logout, isAuthenticated: !!token }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}
