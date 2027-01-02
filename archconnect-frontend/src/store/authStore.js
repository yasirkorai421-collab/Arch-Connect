import { create } from 'zustand'
import { supabase } from '../services/supabaseClient'

export const useAuthStore = create((set) => ({
  user: null,
  isAuthenticated: false,
  isLoading: false,
  error: null,

  setUser: (user) => set({ user, isAuthenticated: Boolean(user), error: null }),

  logout: () => set({ user: null, isAuthenticated: false, error: null }),

  setError: (error) => set({ error }),

  setLoading: (loading) => set({ isLoading: loading }),

  // Restore the session from the Supabase auth store on app start
  checkAuth: () => {
    const load = async () => {
      try {
        const { data } = await supabase.auth.getSession()
        const session = data?.session
        if (!session?.user) {
          localStorage.removeItem('authToken')
          set({ isAuthenticated: false, user: null })
          return
        }

        let user = null
        try {
          const raw = localStorage.getItem('user')
          user = raw ? JSON.parse(raw) : null
        } catch {
          user = null
        }

        if (!user || user.id !== session.user.id) {
          const { data: profile } = await supabase
            .from('user_profiles')
            .select('*')
            .eq('id', session.user.id)
            .maybeSingle()

          user = profile
            ? {
                ...profile,
                id: profile.id,
                _id: profile.id,
                rating: {
                  average: profile.rating_average || 0,
                  count: profile.rating_count || 0
                },
                completedProjects: profile.completed_projects || 0,
                hourlyRate: profile.hourly_rate,
                approvalStatus:
                  profile.approval_status ||
                  (profile.role === 'designer' ? 'pending' : 'approved')
              }
            : {
                id: session.user.id,
                _id: session.user.id,
                name: session.user.user_metadata?.name || 'User',
                email: session.user.email,
                role: session.user.user_metadata?.role || 'client'
              }
          localStorage.setItem('user', JSON.stringify(user))
        }

        localStorage.setItem('authToken', session.access_token)
        set({ isAuthenticated: true, user })
      } catch {
        set({ isAuthenticated: false, user: null })
      }
    }

    load()
  }
}))
