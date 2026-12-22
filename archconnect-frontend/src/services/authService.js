import api from './api'

const LOCAL_USERS_KEY = 'archconnect_local_users'

const getLocalUsers = () => {
  try {
    const raw = localStorage.getItem(LOCAL_USERS_KEY)
    const parsed = raw ? JSON.parse(raw) : []
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

const saveLocalUsers = (users) => {
  localStorage.setItem(LOCAL_USERS_KEY, JSON.stringify(users))
}

const extractErrorMessage = (error, fallback) => {
  const data = error?.response?.data
  if (typeof data === 'string' && data.trim()) return data
  if (data?.message) return data.message
  if (data?.error) return data.error
  if (error?.message) return error.message
  return fallback
}

const persistSession = (token, user) => {
  if (token) {
    localStorage.setItem('authToken', token)
  }
  if (user) {
    localStorage.setItem('user', JSON.stringify(user))
  }
}

const isNetworkFailure = (error) => !error?.response

const localRegister = ({ name, email, password, role }) => {
  const normalizedEmail = email.trim().toLowerCase()
  const users = getLocalUsers()

  if (users.some((u) => u.email === normalizedEmail)) {
    throw new Error('An account with this email already exists.')
  }

  const newUser = {
    _id: `local_${Date.now()}`,
    name: name.trim(),
    email: normalizedEmail,
    role: role || 'client',
    password,
    createdAt: new Date().toISOString()
  }

  saveLocalUsers([...users, newUser])

  const { password: _removed, ...publicUser } = newUser
  const token = `local-${newUser._id}`
  persistSession(token, publicUser)

  return { token, user: publicUser, isLocal: true }
}

const localLogin = (email, password) => {
  const normalizedEmail = email.trim().toLowerCase()
  const users = getLocalUsers()
  const match = users.find((u) => u.email === normalizedEmail)

  if (!match) {
    throw new Error('No account found for this email. Please sign up first.')
  }
  if (match.password !== password) {
    throw new Error('Incorrect password. Please try again.')
  }

  const { password: _removed, ...publicUser } = match
  const token = `local-${match._id}`
  persistSession(token, publicUser)

  return { token, user: publicUser, isLocal: true }
}

export const authService = {
  // User Registration
  register: async (userData) => {
    const payload = {
      name: userData.name.trim(),
      email: userData.email.trim().toLowerCase(),
      password: userData.password,
      role: userData.role || 'client'
    }

    try {
      const response = await api.post('/auth/register', payload)
      persistSession(response.data.token, response.data.user)
      return response.data
    } catch (error) {
      // Fall back to local browser auth only when backend server is unreachable
      if (isNetworkFailure(error)) {
        return localRegister(payload)
      }
      throw new Error(extractErrorMessage(error, 'Sign up failed. Please try again.'))
    }
  },

  // User Login
  login: async (email, password) => {
    const normalizedEmail = email.trim().toLowerCase()

    try {
      const response = await api.post('/auth/login', {
        email: normalizedEmail,
        password
      })
      persistSession(response.data.token, response.data.user)
      return response.data
    } catch (error) {
      // Fall back to local browser auth only when backend server is unreachable
      if (isNetworkFailure(error)) {
        return localLogin(normalizedEmail, password)
      }
      throw new Error(extractErrorMessage(error, 'Login failed. Please try again.'))
    }
  },

  // User Logout
  logout: () => {
    localStorage.removeItem('authToken')
    localStorage.removeItem('user')
  },

  // Get current user
  getCurrentUser: async () => {
    const token = localStorage.getItem('authToken')
    if (token?.startsWith('local-')) {
      const rawUser = localStorage.getItem('user')
      return rawUser ? JSON.parse(rawUser) : null
    }

    try {
      const response = await api.get('/auth/me')
      return response.data
    } catch (error) {
      throw new Error(extractErrorMessage(error, 'Failed to load user profile.'))
    }
  },

  // Update profile
  updateProfile: async (userData) => {
    const token = localStorage.getItem('authToken')
    if (token?.startsWith('local-')) {
      const currentRaw = localStorage.getItem('user')
      const current = currentRaw ? JSON.parse(currentRaw) : {}
      const updated = { ...current, ...userData }
      localStorage.setItem('user', JSON.stringify(updated))

      const users = getLocalUsers().map((u) =>
        u._id === current._id ? { ...u, ...userData } : u
      )
      saveLocalUsers(users)
      return updated
    }

    try {
      const response = await api.put('/auth/profile', userData)
      localStorage.setItem('user', JSON.stringify(response.data))
      return response.data
    } catch (error) {
      throw new Error(extractErrorMessage(error, 'Failed to update profile.'))
    }
  }
}
