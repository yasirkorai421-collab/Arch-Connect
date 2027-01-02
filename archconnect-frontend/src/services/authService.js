import api from './api'
import { supabase } from './supabaseClient'

const extractError = (error, fallback) => {
  const data = error?.response?.data
  if (typeof data === 'string' && data.trim()) return data
  if (data?.message) return data.message
  if (error?.message) return error.message
  return fallback
}

const isNetworkFailure = (error) => !error?.response

// Pull the profile row for a Supabase auth user, mapping it to the app's user shape
const buildUserFromProfile = (profile) =>
  profile
    ? {
        ...profile,
        id: profile.id,
        _id: profile.id,
        name: profile.name,
        email: profile.email,
        role: profile.role,
        avatar: profile.avatar,
        bio: profile.bio,
        skills: profile.skills || [],
        experience: profile.experience,
        education: profile.education,
        hourlyRate: profile.hourly_rate,
        availability: profile.availability,
        rating: {
          average: profile.rating_average || 0,
          count: profile.rating_count || 0
        },
        completedProjects: profile.completed_projects || 0,
        approvalStatus:
          profile.approval_status ||
          (profile.role === 'designer' ? 'pending' : 'approved'),
        approvedAt: profile.approved_at
      }
    : null

const buildUserFromAuth = (authUser) => ({
  id: authUser.id,
  _id: authUser.id,
  name: authUser.user_metadata?.name || 'User',
  email: authUser.email,
  role: authUser.user_metadata?.role || 'client',
  avatar:
    authUser.user_metadata?.avatar_url ||
    `https://ui-avatars.com/api/?name=${encodeURIComponent(
      authUser.user_metadata?.name || 'User'
    )}&background=1dbf73&color=fff`
})

const fetchProfileUser = async (authUserId) => {
  const { data: profile, error } = await supabase
    .from('user_profiles')
    .select('*')
    .eq('id', authUserId)
    .maybeSingle()

  if (error) {
    console.warn('Profile fetch failed:', error.message)
    return null
  }
  return buildUserFromProfile(profile)
}

const persistSession = (token, user) => {
  if (token) localStorage.setItem('authToken', token)
  if (user) localStorage.setItem('user', JSON.stringify(user))
}

const getCachedUser = () => {
  try {
    const raw = localStorage.getItem('user')
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

export const authService = {
  // Register — backend creates a confirmed Supabase auth user + profile row.
  // Falls back to direct Supabase signUp if the backend is offline.
  register: async (userData) => {
    const payload = {
      name: userData.name.trim(),
      email: userData.email.trim().toLowerCase(),
      password: userData.password,
      role: userData.role || 'client'
    }

    try {
      const response = await api.post('/auth/register', payload)
      persistSession(null, response.data.user)
      return { user: response.data.user, isLocal: false }
    } catch (error) {
      if (!isNetworkFailure(error)) {
        throw new Error(extractError(error, 'Sign up failed. Please try again.'))
      }

      const { data, error: signUpError } = await supabase.auth.signUp({
        email: payload.email,
        password: payload.password,
        options: { data: { name: payload.name, role: payload.role } }
      })

      if (signUpError) {
        throw new Error(extractError({ message: signUpError.message }, 'Sign up failed.'))
      }

      const user = data?.user ? buildUserFromAuth(data.user) : null
      persistSession(data?.session?.access_token || null, user)
      return { user, isLocal: false, requiresEmailConfirmation: !data?.session }
    }
  },

  // Login — Supabase password grant, then load the profile row.
  login: async (email, password) => {
    const normalizedEmail = String(email).trim().toLowerCase()

    const { data, error } = await supabase.auth.signInWithPassword({
      email: normalizedEmail,
      password
    })

    if (error || !data?.user) {
      const message =
        error?.message === 'Invalid login credentials'
          ? 'Invalid email or password.'
          : error?.message || 'Login failed. Please try again.'
      throw new Error(message)
    }

    const user = (await fetchProfileUser(data.user.id)) || buildUserFromAuth(data.user)
    persistSession(data.session?.access_token, user)
    return { token: data.session?.access_token, user }
  },

  // Logout
  logout: async () => {
    try {
      await supabase.auth.signOut()
    } catch {
      // ignore network/signOut errors during cleanup
    }
    localStorage.removeItem('authToken')
    localStorage.removeItem('user')
    localStorage.removeItem('archconnect_local_users')
  },

  // Current user from the live Supabase session
  getCurrentUser: async () => {
    const { data } = await supabase.auth.getUser()
    if (!data?.user) return null

    const user = (await fetchProfileUser(data.user.id)) || getCachedUser() || buildUserFromAuth(data.user)
    persistSession(null, user)
    return user
  },

  // Update own profile row (RLS allows updating your own row)
  updateProfile: async (userData) => {
    const { data: sessionData } = await supabase.auth.getSession()
    const userId = sessionData?.session?.user?.id
    if (!userId) throw new Error('You must be logged in to update your profile.')

    const allowed = ['name', 'phone', 'avatar', 'bio', 'skills', 'experience', 'education', 'availability']
    const update = {}
    Object.entries(userData || {}).forEach(([key, value]) => {
      if (allowed.includes(key) && value !== undefined) update[key] = value
    })
    if (userData.hourlyRate !== undefined) update.hourly_rate = Number(userData.hourlyRate)

    const { error } = await supabase.from('user_profiles').update(update).eq('id', userId)
    if (error) throw new Error(error.message)

    const current = getCachedUser() || {}
    const updated = { ...current, ...userData, id: userId, _id: userId }
    localStorage.setItem('user', JSON.stringify(updated))
    return updated
  }
}
