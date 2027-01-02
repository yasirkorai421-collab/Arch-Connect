import { useEffect, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, MessageCircle, Send } from 'lucide-react'
import { chatService } from '../services/chatService'
import { useAuthStore } from '../store/authStore'
import Button from '../components/Button'
import styles from './ChatPage.module.css'

const DEMO_WELCOME_MESSAGE = {
  id: 'demo-welcome',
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
  const [sendError, setSendError] = useState('')
  const messagesEndRef = useRef(null)
  const senderNamesRef = useRef({})

  const currentUserId = user?.id || user?._id || 'guest'
  const currentUserName = user?.name || 'You'

  useEffect(() => {
    if (isDemoRoute) {
      setIsLoading(false)
      setIsConnected(false)
      return
    }

    if (!isAuthenticated) {
      setIsLoading(false)
      setIsConnected(false)
      return
    }

    let unsubscribe = null
    let cancelled = false

    const init = async () => {
      try {
        const history = await chatService.getMessages(roomId)
        if (cancelled) return

        const nameMap = {}
        history.forEach((m) => {
          if (m.sender && m.senderName) nameMap[m.sender] = m.senderName
        })
        senderNamesRef.current = nameMap

        setMessages(history)
        setIsLoading(false)
      } catch {
        if (!cancelled) setIsLoading(false)
      }

      unsubscribe = chatService.subscribeToMessages(roomId, (incoming) => {
        setMessages((prev) => {
          if (incoming.id && prev.some((m) => m.id === incoming.id)) return prev
          return [...prev, incoming]
        })
      })
      setIsConnected(true)
    }

    init()

    return () => {
      cancelled = true
      if (unsubscribe) unsubscribe()
    }
  }, [roomId, isDemoRoute, isAuthenticated])

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const handleSendMessage = async (e) => {
    e.preventDefault()
    const trimmed = newMessage.trim()
    if (!trimmed) return
    setSendError('')

    if (isConnected) {
      setNewMessage('')
      try {
        await chatService.sendMessage(roomId, trimmed)
      } catch (error) {
        setSendError(error?.message || 'Message failed to send.')
      }
      return
    }

    if (isDemoRoute) {
      setMessages((prev) => [
        ...prev,
        {
          id: `local-${Date.now()}`,
          text: trimmed,
          sender: currentUserId,
          senderName: currentUserName,
          timestamp: new Date().toISOString()
        }
      ])
      setNewMessage('')
    }
  }

  const canSend = isConnected || isDemoRoute

  const displayName = (msg) => {
    if (msg.sender === currentUserId) return currentUserName
    return (
      senderNamesRef.current[msg.sender] ||
      msg.senderName ||
      'Participant'
    )
  }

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
                {isDemoRoute ? 'Live Chat' : 'Project Chat'}
              </h2>
              <p className={styles.headerSubtitle}>
                {isDemoRoute ? 'Real-time messaging preview' : `Room: ${roomId}`}
              </p>
            </div>
          </div>
          <span
            className={`${styles.statusBadge} ${
              isConnected ? styles.statusOnline : styles.statusDemo
            }`}
          >
            <span className={styles.statusDot} />
            {isConnected ? 'Connected' : isDemoRoute ? 'Demo Mode' : 'Offline'}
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
                key={msg.id || index}
                className={`${styles.message} ${
                  msg.sender === currentUserId ? styles.sent : styles.received
                }`}
              >
                <div className={styles.messageBubble}>
                  <p className={styles.senderName}>{displayName(msg)}</p>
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

        {sendError && (
          <div className={styles.demoNotice} role="alert">
            {sendError}
          </div>
        )}

        {isDemoRoute && !isAuthenticated && (
          <div className={styles.demoNotice}>
            You are viewing demo mode. <Link to="/login">Log in</Link> to chat live with designers.
          </div>
        )}

        {/* Input */}
        <form onSubmit={handleSendMessage} className={styles.inputContainer}>
          <input
            type="text"
            className={styles.messageInput}
            placeholder={canSend ? 'Type your message...' : 'Connect to a project to chat...'}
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
