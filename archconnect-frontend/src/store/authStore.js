import { create } from 'zustand'

export const useAuthStore = create((set) => ({
  user: null,
  isAuthenticated: false,
  isLoading: false,
  error: null,

  // Set user after successful login/register
  setUser: (user) => set({ user, isAuthenticated: true, error: null }),

  // Clear user on logout
  logout: () => set({ user: null, isAuthenticated: false, error: null }),

  // Set error message
  setError: (error) => set({ error }),

  // Check if user is authenticated (from localStorage)
  checkAuth: () => {
    const token = localStorage.getItem('authToken')
    const rawUser = localStorage.getItem('user')
    if (token && rawUser) {
      try {
        const user = JSON.parse(rawUser)
        if (user && typeof user === 'object') {
          set({ isAuthenticated: true, user })
          return
        }
      } catch {
        // Corrupted localStorage entry — clear it cleanly
      }
    }
    localStorage.removeItem('authToken')
    localStorage.removeItem('user')
    set({ isAuthenticated: false, user: null })
  },

  // Set loading state
  setLoading: (loading) => set({ isLoading: loading }),
}))
