import { createContext, useContext, useState } from 'react'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('smarttab_token'))
  const [user, setUser] = useState(() => {
    const stored = localStorage.getItem('smarttab_user')
    return stored ? JSON.parse(stored) : null
  })

  const login = (newToken, newUser) => {
    localStorage.setItem('smarttab_token', newToken)
    localStorage.setItem('smarttab_user', JSON.stringify(newUser))
    setToken(newToken)
    setUser(newUser)
  }

  const logout = () => {
    localStorage.removeItem('smarttab_token')
    localStorage.removeItem('smarttab_user')
    setToken(null)
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ token, user, login, logout, isAuthenticated: !!token }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}