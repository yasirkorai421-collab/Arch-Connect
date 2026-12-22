import api from './api'

export const designerService = {
  // Get all designers
  getAllDesigners: async (filters = {}) => {
    try {
      const response = await api.get('/designers', { params: filters })
      return response.data
    } catch (error) {
      throw error.response?.data || error.message
    }
  },

  // Get designer by ID
  getDesignerById: async (id) => {
    try {
      const response = await api.get(`/designers/${id}`)
      return response.data
    } catch (error) {
      throw error.response?.data || error.message
    }
  },

  // Get designer portfolio
  getPortfolio: async (designerId) => {
    try {
      const response = await api.get(`/designers/${designerId}/portfolio`)
      return response.data
    } catch (error) {
      throw error.response?.data || error.message
    }
  },

  // Update designer profile
  updateProfile: async (profileData) => {
    try {
      const response = await api.put('/designers/profile', profileData)
      return response.data
    } catch (error) {
      throw error.response?.data || error.message
    }
  },

  // Upload portfolio item
  uploadPortfolioItem: async (formData) => {
    try {
      const response = await api.post('/designers/portfolio', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      })
      return response.data
    } catch (error) {
      throw error.response?.data || error.message
    }
  },

  // Delete portfolio item
  deletePortfolioItem: async (itemId) => {
    try {
      const response = await api.delete(`/designers/portfolio/${itemId}`)
      return response.data
    } catch (error) {
      throw error.response?.data || error.message
    }
  },

  // Get designer by matching criteria
  getMatchedDesigners: async (requestData) => {
    try {
      const response = await api.post('/designers/match', requestData)
      return response.data
    } catch (error) {
      throw error.response?.data || error.message
    }
  }
}
