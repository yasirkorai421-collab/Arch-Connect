import api from './api'

export const requestService = {
  // Create design request
  createRequest: async (requestData) => {
    try {
      const response = await api.post('/requests', requestData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      })
      return response.data
    } catch (error) {
      throw error.response?.data || error.message
    }
  },

  // Get all requests
  getAllRequests: async (filters = {}) => {
    try {
      const response = await api.get('/requests', { params: filters })
      return response.data
    } catch (error) {
      throw error.response?.data || error.message
    }
  },

  // Get request by ID
  getRequestById: async (id) => {
    try {
      const response = await api.get(`/requests/${id}`)
      return response.data
    } catch (error) {
      throw error.response?.data || error.message
    }
  },

  // Update request
  updateRequest: async (id, updateData) => {
    try {
      const response = await api.put(`/requests/${id}`, updateData)
      return response.data
    } catch (error) {
      throw error.response?.data || error.message
    }
  },

  // Delete request
  deleteRequest: async (id) => {
    try {
      const response = await api.delete(`/requests/${id}`)
      return response.data
    } catch (error) {
      throw error.response?.data || error.message
    }
  }
}
