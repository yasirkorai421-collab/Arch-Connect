import { useEffect, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, MessageCircle, Send } from 'lucide-react'
import { chatService } from '../services/chatService'
import { useAuthStore } from '../store/authStore'
import Button from '../components/Button'
import styles from './ChatPage.module.css'

const DEMO_WELCOME_MESSAGE = {
  text: 'Welcome to ArchConnect Live Chat! Send a message to test the chat experience. Log in to message designers in real time on your projects.',
  sender: 'assistant',
  senderName: 'ArchConnect',
  timestamp: new Date().toISOString()
}

function ChatPage() {
  const { projectId } = useParams()
  const roomId = projectId || 'demo'
  const isDemoRoute = roomId === 'demo'
  const { user, isAuthenticated } = useAuthStore()

  const [messages, setMessages] = useState(isDemoRoute ? [DEMO_WELCOME_MESSAGE] : [])
  const [newMessage, setNewMessage] = useState('')
  const [isLoading, setIsLoading] = useState(!isDemoRoute)
  const [isConnected, setIsConnected] = useState(false)
  const [isDemoMode, setIsDemoMode] = useState(false)
  const messagesEndRef = useRef(null)

  const currentUserId = user?._id || 'guest'
  const currentUserName = user?.name || 'You'

  useEffect(() => {
    const token = localStorage.getItem('authToken')

    if (!token || token.startsWith('local-')) {
      if (isDemoRoute) {
        setIsDemoMode(true)
      }
      setIsLoading(false)
      return
    }

    const socket = chatService.connect(token)

    socket.on('connect', () => {
      setIsConnected(true)
      setIsDemoMode(false)
      chatService.joinRoom(roomId)
    })

    socket.on('connect_error', () => {
      setIsConnected(false)
      if (isDemoRoute) {
        setIsDemoMode(true)
      }
    })

    socket.on('disconnect', () => {
      setIsConnected(false)
    })

    socket.on('receive_message', (data) => {
      setMessages((prev) => [...prev, data])
    })

    setIsLoading(false)

    return () => {
      chatService.leaveRoom(roomId)
      chatService.disconnect()
    }
  }, [roomId, isDemoRoute])

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const handleSendMessage = (e) => {
    e.preventDefault()
    const trimmed = newMessage.trim()
    if (!trimmed) return

    if (isConnected) {
      chatService.sendMessage(roomId, {
        text: trimmed,
        sender: currentUserId,
        senderName: currentUserName,
        timestamp: new Date()
      })
      setNewMessage('')
      return
    }

    if (isDemoMode) {
      setMessages((prev) => [
        ...prev,
        {
          text: trimmed,
          sender: currentUserId,
          senderName: currentUserName,
          timestamp: new Date().toISOString()
        }
      ])
      setNewMessage('')
    }
  }

  const canSend = isConnected || isDemoMode

  if (isLoading) return <div className={styles.loading}>Loading chat...</div>

  return (
    <div className="container">
      <div className={styles.chatContainer}>
        {/* Header */}
        <div className={styles.chatHeader}>
          <div className={styles.headerLeft}>
            <Link to="/" className={styles.backLink} aria-label="Back to home">
              <ArrowLeft size={18} />
            </Link>
            <div className={styles.headerIcon}>
              <MessageCircle size={20} />
            </div>
            <div>
              <h2 className={styles.headerTitle}>
                {isDemoRoute ? 'Live Chat' : `Project Chat`}
              </h2>
              <p className={styles.headerSubtitle}>
                {isDemoRoute
                  ? 'Real-time messaging preview'
                  : `Room: ${roomId}`}
              </p>
            </div>
          </div>
          <span
            className={`${styles.statusBadge} ${
              isConnected ? styles.statusOnline : styles.statusDemo
            }`}
          >
            <span className={styles.statusDot} />
            {isConnected ? 'Connected' : isDemoMode ? 'Demo Mode' : 'Offline'}
          </span>
        </div>

        {/* Messages */}
        <div className={styles.messagesContainer}>
          {messages.length === 0 ? (
            <div className={styles.noMessages}>
              <p>No messages yet. Start the conversation!</p>
            </div>
          ) : (
            messages.map((msg, index) => (
              <div
                key={index}
                className={`${styles.message} ${
                  msg.sender === currentUserId ? styles.sent : styles.received
                }`}
              >
                <div className={styles.messageBubble}>
                  <p className={styles.senderName}>{msg.senderName}</p>
                  <p className={styles.messageText}>{msg.text}</p>
                  <span className={styles.timestamp}>
                    {new Date(msg.timestamp).toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </span>
                </div>
              </div>
            ))
          )}
          <div ref={messagesEndRef} />
        </div>

        {isDemoMode && !isAuthenticated && (
          <div className={styles.demoNotice}>
            You are viewing demo mode. <Link to="/login">Log in</Link> to chat live with designers.
          </div>
        )}

        {/* Input */}
        <form onSubmit={handleSendMessage} className={styles.inputContainer}>
          <input
            type="text"
            className={styles.messageInput}
            placeholder={
              canSend
                ? 'Type your message...'
                : 'Connecting to chat server...'
            }
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            disabled={!canSend}
          />
          <Button
            type="submit"
            size="md"
            disabled={!canSend || !newMessage.trim()}
          >
            <Send size={16} />
            Send
          </Button>
        </form>
      </div>
    </div>
  )
}

export default ChatPage
