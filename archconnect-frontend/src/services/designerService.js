import api from './api'
import { seedDesigners, approvedSeedDesigners } from '../data/seedDesigners'

// Normalise backend rows (rating object, Mongo-style aliases, page-friendly fields)
const normalizeDesigner = (row) => {
  if (!row) return null
  const ratingValue =
    typeof row.rating === 'number'
      ? row.rating
      : row.rating?.average ?? row.rating_average ?? 0
  return {
    ...row,
    id: row.id || row._id,
    _id: row.id || row._id,
    name: row.name,
    specialization:
      row.specialization ||
      row.primarySkill ||
      row.skills?.[0] ||
      'Architecture & Design',
    rating: ratingValue,
    ratingCount:
      typeof row.rating === 'number' ? undefined : row.rating?.count ?? row.rating_count ?? 0,
    hourlyRate: row.hourlyRate ?? row.hourly_rate ?? 0,
    completedProjects: row.completedProjects ?? row.completed_projects ?? 0,
    availability: row.availability,
    reviews: Array.isArray(row.reviews) ? row.reviews : []
  }
}

const normalizePortfolio = (item) => ({
  ...item,
  id: item.id || item._id,
  _id: item.id || item._id,
  projectUrl: item.projectUrl || item.project_url,
  tools: item.tools || null
})

const seedDesignerById = (id) => seedDesigners.find((d) => d.id === id || d.email === id) || null

export const designerService = {
  // Get all approved designers — falls back to the seed catalogue when the
  // backend is unreachable or has no rows yet
  getAllDesigners: async (filters = {}) => {
    let remote = []
    try {
      const response = await api.get('/designers', { params: filters, timeout: 5000 })
      remote = response.data?.designers || []
    } catch {
      remote = []
    }

    if (remote.length > 0) {
      return remote.map(normalizeDesigner)
    }

    let list = approvedSeedDesigners.map(normalizeDesigner)

    const { minRating, availability, search } = filters
    if (Number(minRating) > 0) {
      list = list.filter((d) => d.rating >= Number(minRating))
    }
    if (availability) {
      list = list.filter((d) => d.availability === availability)
    }
    if (search) {
      const term = String(search).toLowerCase()
      list = list.filter(
        (d) =>
          d.name.toLowerCase().includes(term) ||
          (d.specialization || '').toLowerCase().includes(term)
      )
    }
    return list
  },

  // Get designer by ID — falls back to the seed catalogue
  getDesignerById: async (id) => {
    try {
      const response = await api.get(`/designers/${id}`, { timeout: 5000 })
      const payload = response.data?.designer || response.data
      if (payload) {
        const normalized = normalizeDesigner({
          ...payload,
          reviews: (response.data?.ratings || []).map((rating) => ({
            clientName: rating.ratedByProfile?.name || 'ArchConnect client',
            rating: rating.rating,
            comment: rating.review,
            date: rating.createdAt
          }))
        })
        if (normalized) return normalized
      }
    } catch {
      // fall through to seed data
    }

    const seed = seedDesignerById(id)
    if (seed) return normalizeDesigner(seed)

    throw { message: 'Designer not found' }
  },

  // Get designer portfolio — falls back to the seed catalogue
  getPortfolio: async (designerId) => {
    try {
      const response = await api.get(`/designers/${designerId}/portfolio`, { timeout: 5000 })
      const items = response.data?.portfolio || []
      if (items.length > 0) return items.map(normalizePortfolio)
    } catch {
      // fall through to seed data
    }

    const seed = seedDesignerById(designerId)
    return (seed?.portfolio || []).map(normalizePortfolio)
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

  // Get designers matched to a request's requirements
  getMatchedDesigners: async (requestData) => {
    try {
      const response = await api.post('/designers/match', requestData)
      return response.data?.matches || []
    } catch {
      // Offline fallback: rank approved seed designers by skill overlap
      const wanted = (requestData?.skills || requestData?.requirements || []).map((s) =>
        String(s).toLowerCase()
      )
      return approvedSeedDesigners
        .map((designer) => ({
          designer: normalizeDesigner(designer),
          matchScore: (designer.skills || []).filter((skill) =>
            wanted.some((w) => skill.toLowerCase().includes(w) || w.includes(skill.toLowerCase()))
          ).length
        }))
        .sort((a, b) => b.matchScore - a.matchScore)
        .slice(0, 5)
    }
  }
}
