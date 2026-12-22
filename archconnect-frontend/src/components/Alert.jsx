import { useState, useEffect, useRef } from 'react'
import styles from './Alert.module.css'

function Alert({ type = 'info', message, onClose, autoClose = true, duration = 4000 }) {
  const [isVisible, setIsVisible] = useState(true)
  const onCloseRef = useRef(onClose)
  onCloseRef.current = onClose

  useEffect(() => {
    setIsVisible(true)
    if (autoClose) {
      const timer = setTimeout(() => {
        setIsVisible(false)
        onCloseRef.current?.()
      }, duration)
      return () => clearTimeout(timer)
    }
  }, [autoClose, duration, message, type])

  if (!isVisible) return null

  return (
    <div className={`${styles.alert} ${styles[type]}`} role="alert">
      <span className={styles.message}>{message}</span>
      <button
        type="button"
        className={styles.close}
        aria-label="Dismiss alert"
        onClick={() => {
          setIsVisible(false)
          onCloseRef.current?.()
        }}
      >
        ×
      </button>
    </div>
  )
}

export default Alert
