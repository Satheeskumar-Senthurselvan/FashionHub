import { create } from 'zustand'
import { persist } from 'zustand/middleware'

interface User {
  id: string
  name: string
  email: string
  role: string
}

interface AuthStore {
  user: User | null
  token: string | null
  setAuth: (user: User, token: string) => void
  logout: () => void
  isAuthenticated: () => boolean
  isAdmin: () => boolean
  isSuperAdmin: () => boolean
  hasAdminAccess: () => boolean
  hasStaffAccess: () => boolean
}

export const useAuthStore = create<AuthStore>()(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      setAuth: (user, token) => {
        localStorage.setItem('token', token)
        set({ user, token })
      },
      logout: () => {
        localStorage.removeItem('token')
        set({ user: null, token: null })
      },
      isAuthenticated: () => !!get().user,
      isAdmin: () => {
        const role = get().user?.role;
        return role === 'super_admin' || role === 'admin' || role === 'staff';
      },
      isSuperAdmin: () => get().user?.role === 'super_admin',
      hasAdminAccess: () => {
        const role = get().user?.role;
        return role === 'super_admin' || role === 'admin';
      },
      hasStaffAccess: () => {
        const role = get().user?.role;
        return role === 'super_admin' || role === 'admin' || role === 'staff';
      },
    }),
    {
      name: 'auth-storage',
    }
  )
)

