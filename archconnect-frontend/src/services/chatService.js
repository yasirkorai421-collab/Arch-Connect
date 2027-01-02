import api from './api'
import { supabase } from './supabaseClient'

// Chat over the backend REST API + Supabase Realtime (postgres_changes on messages)

export const chatService = {
  // Load message history for a project
  getMessages: async (projectId) => {
    try {
      const response = await api.get(`/chat/${projectId}`)
      return response.data?.messages || []
    } catch (error) {
      throw error.response?.data || error.message
    }
  },

  // Persist a new message
  sendMessage: async (projectId, text) => {
    try {
      const response = await api.post(`/chat/${projectId}`, { text })
      return response.data?.message || null
    } catch (error) {
      throw error.response?.data || error.message
    }
  },

  // Realtime subscription for new messages in a project.
  // Returns an unsubscribe function.
  subscribeToMessages: (projectId, onMessage) => {
    const channelName = `chat-${projectId}`
    const channel = supabase
      .channel(channelName)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'messages',
          filter: `project_id=eq.${projectId}`
        },
        (payload) => {
          const row = payload.new
          onMessage({
            id: row.id,
            _id: row.id,
            text: row.content,
            sender: row.sender_id,
            senderName: null,
            timestamp: row.created_at
          })
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  },

  // Legacy no-op helpers kept so older imports don't break
  connect: () => null,
  disconnect: () => null,
  joinRoom: () => {},
  leaveRoom: () => {}
}
