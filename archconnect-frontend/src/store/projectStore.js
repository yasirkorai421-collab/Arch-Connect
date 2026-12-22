import { create } from 'zustand'

export const useProjectStore = create((set) => ({
  projects: [],
  currentProject: null,
  isLoading: false,
  error: null,

  setProjects: (projects) => set({ projects }),
  setCurrentProject: (project) => set({ currentProject: project }),
  setLoading: (loading) => set({ isLoading: loading }),
  setError: (error) => set({ error }),

  addProject: (project) => set((state) => ({
    projects: [...state.projects, project]
  })),

  updateProject: (id, updates) => set((state) => ({
    projects: state.projects.map((p) => p._id === id ? { ...p, ...updates } : p)
  })),

  deleteProject: (id) => set((state) => ({
    projects: state.projects.filter((p) => p._id !== id)
  }))
}))
