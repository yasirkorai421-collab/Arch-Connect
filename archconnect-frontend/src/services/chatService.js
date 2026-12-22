import io from 'socket.io-client'

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000'

let socket = null

export const chatService = {
  // Connect socket
  connect: (token) => {
    socket = io(SOCKET_URL, {
      auth: {
        token
      }
    })
    return socket
  },

  // Disconnect socket
  disconnect: () => {
    if (socket) {
      socket.disconnect()
      socket = null
    }
  },

  // Get socket instance
  getSocket: () => socket,

  // Join room
  joinRoom: (roomId) => {
    if (socket) {
      socket.emit('join_room', roomId)
    }
  },

  // Leave room
  leaveRoom: (roomId) => {
    if (socket) {
      socket.emit('leave_room', roomId)
    }
  },

  // Send message
  sendMessage: (roomId, message) => {
    if (socket) {
      socket.emit('send_message', { roomId, message })
    }
  },

  // Listen for messages
  onMessage: (callback) => {
    if (socket) {
      socket.on('receive_message', callback)
    }
  },

  // Listen for typing
  onTyping: (callback) => {
    if (socket) {
      socket.on('user_typing', callback)
    }
  },

  // Emit typing
  emitTyping: (roomId) => {
    if (socket) {
      socket.emit('typing', roomId)
    }
  }
}
