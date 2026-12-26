import React, { createContext, useCallback, useEffect, useState } from 'react'
import * as authService from '../providers/services/auth'
import { type User } from '../../types/user'

type Props = {
  children: React.ReactNode
}

// AuthContextはAuthProviderが呼び出されると、最後に.
// AuthContext.Providerとして自動で呼ばれる.
// eslint-disable-next-line react-refresh/only-export-components
export const AuthContext = createContext<{
  isLogin: boolean | null
  currentUser: User | null
  updateAuthStatus: () => Promise<User | null>
}>({
  isLogin: false,
  currentUser: null,
  updateAuthStatus: async () => null,
})

export const AuthProvider = ({ children }: Props) => {
  const [isLogin, setIsLogin] = useState<boolean | null>(null)
  const [currentUser, setCurrentUser] = useState<User | null>(null)

  const updateAuthStatus = useCallback(async () => {
    const user: User | null = (await authService.fetchCurrentUser()) ?? null
    setIsLogin(!!user)
    setCurrentUser(user)
    return user
  }, [])

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    updateAuthStatus()
  }, [updateAuthStatus])

  return (
    <AuthContext.Provider value={{ isLogin, currentUser, updateAuthStatus }}>
      {children}
    </AuthContext.Provider>
  )
}
