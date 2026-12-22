import api from './api'

export const ratingService = {
  // Submit rating
  submitRating: async (projectId, ratingData) => {
    try {
      const response = await api.post(`/ratings/projects/${projectId}`, ratingData)
      return response.data
    } catch (error) {
      throw error.response?.data || error.message
    }
  },

  // Get user ratings
  getUserRatings: async (userId) => {
    try {
      const response = await api.get(`/ratings/user/${userId}`)
      return response.data
    } catch (error) {
      throw error.response?.data || error.message
    }
  },

  // Get average rating for user
  getAverageRating: async (userId) => {
    try {
      const response = await api.get(`/ratings/user/${userId}/average`)
      return response.data
    } catch (error) {
      throw error.response?.data || error.message
    }
  }
}
