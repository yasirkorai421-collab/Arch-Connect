import api from './api'

export const adminService = {
  getAdminStats: async () => {
    try {
      const response = await api.get('/admin/stats')
      return response.data?.stats || {}
    } catch (error) {
      throw error.response?.data || error.message
    }
  },

  getPendingDesigners: async () => {
    try {
      const response = await api.get('/admin/pending-designers')
      return response.data?.designers || []
    } catch (error) {
      throw error.response?.data || error.message
    }
  },

  approveDesigner: async (designerId) => {
    try {
      const response = await api.put(`/admin/designers/${designerId}/approve`)
      return response.data
    } catch (error) {
      throw error.response?.data || error.message
    }
  },

  rejectDesigner: async (designerId) => {
    try {
      const response = await api.put(`/admin/designers/${designerId}/reject`)
      return response.data
    } catch (error) {
      throw error.response?.data || error.message
    }
  },

  getAllUsers: async () => {
    try {
      const response = await api.get('/admin/users')
      return response.data?.users || []
    } catch (error) {
      throw error.response?.data || error.message
    }
  },

  setUserRole: async (userId, role) => {
    try {
      const response = await api.put(`/admin/users/${userId}/role`, { role })
      return response.data
    } catch (error) {
      throw error.response?.data || error.message
    }
  },

  deleteUser: async (userId) => {
    try {
      const response = await api.delete(`/admin/users/${userId}`)
      return response.data
    } catch (error) {
      throw error.response?.data || error.message
    }
  }
}
