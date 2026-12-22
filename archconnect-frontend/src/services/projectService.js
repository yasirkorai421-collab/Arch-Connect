import api from './api'

export const projectService = {
  // Get all projects for current user
  getUserProjects: async () => {
    const token = localStorage.getItem('authToken')
    if (token?.startsWith('local-')) {
      return []
    }
    try {
      const response = await api.get('/projects')
      return response.data
    } catch (error) {
      throw error.response?.data || error.message
    }
  },

  // Get project by ID
  getProjectById: async (id) => {
    try {
      const response = await api.get(`/projects/${id}`)
      return response.data
    } catch (error) {
      throw error.response?.data || error.message
    }
  },

  // Submit proposal for a request
  submitProposal: async (requestId, proposalData) => {
    try {
      const response = await api.post(`/projects/proposal/${requestId}`, proposalData)
      return response.data
    } catch (error) {
      throw error.response?.data || error.message
    }
  },

  // Get proposals for a request
  getProposals: async (requestId) => {
    try {
      const response = await api.get(`/projects/proposals/${requestId}`)
      return response.data
    } catch (error) {
      throw error.response?.data || error.message
    }
  },

  // Hire designer (accept proposal)
  hireDesigner: async (proposalId) => {
    try {
      const response = await api.post(`/projects/hire/${proposalId}`)
      return response.data
    } catch (error) {
      throw error.response?.data || error.message
    }
  },

  // Upload design files
  uploadDesignFiles: async (projectId, formData) => {
    try {
      const response = await api.post(`/projects/${projectId}/files`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      })
      return response.data
    } catch (error) {
      throw error.response?.data || error.message
    }
  },

  // Request revision
  requestRevision: async (projectId, revisionData) => {
    try {
      const response = await api.post(`/projects/${projectId}/revision`, revisionData)
      return response.data
    } catch (error) {
      throw error.response?.data || error.message
    }
  },

  // Complete project
  completeProject: async (projectId) => {
    try {
      const response = await api.put(`/projects/${projectId}/complete`)
      return response.data
    } catch (error) {
      throw error.response?.data || error.message
    }
  }
}
