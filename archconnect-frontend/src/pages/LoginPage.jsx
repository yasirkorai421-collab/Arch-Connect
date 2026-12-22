import { useEffect, useRef, useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuthStore } from '../store/authStore'
import { authService } from '../services/authService'
import { Mail, Lock, ArrowRight, AlertCircle, Eye, EyeOff, CheckCircle2 } from 'lucide-react'
import Button from '../components/Button'
import Alert from '../components/Alert'
import styles from './AuthPages.module.css'

function LoginPage() {
  const navigate = useNavigate()
  const { setUser } = useAuthStore()
  const [formData, setFormData] = useState({ email: '', password: '' })
  const [showPassword, setShowPassword] = useState(false)
  const [errors, setErrors] = useState({})
  const [isLoading, setIsLoading] = useState(false)
  const [alertMessage, setAlertMessage] = useState('')
  const [alertType, setAlertType] = useState('error')
  const redirectTimerRef = useRef(null)

  useEffect(() => {
    return () => {
      if (redirectTimerRef.current) clearTimeout(redirectTimerRef.current)
    }
  }, [])

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }))
    }
  }

  const validateForm = () => {
    const newErrors = {}
    const email = formData.email.trim()
    if (!email) {
      newErrors.email = 'Email is required'
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      newErrors.email = 'Please enter a valid email address'
    }
    if (!formData.password) {
      newErrors.password = 'Password is required'
    }
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleForgotPassword = () => {
    setAlertType('info')
    setAlertMessage(
      'Password reset requires the email server to be connected. In local mode, please create a new account or check your saved credentials.'
    )
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setAlertMessage('')
    if (!validateForm()) return

    setIsLoading(true)
    try {
      const response = await authService.login(formData.email, formData.password)
      setUser(response.user)
      setAlertType('success')
      setAlertMessage(
        response.isLocal
          ? 'Signed in (local demo mode)!'
          : 'Login successful!'
      )
      redirectTimerRef.current = setTimeout(() => {
        navigate('/dashboard')
      }, 600)
    } catch (error) {
      setAlertType('error')
      setAlertMessage(error?.message || 'Login failed. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className={styles.container}>
      <div className={styles.leftPanel}>
        <div className={styles.branding}>
          <h1 className={styles.brandTitle}>ArchConnect</h1>
          <p className={styles.brandSubtitle}>
            Connect with verified architects and designers to bring your vision to life.
          </p>
        </div>
        <ul className={styles.featurePoints}>
          <li>
            <CheckCircle2 size={18} />
            <span>Browse verified designer portfolios</span>
          </li>
          <li>
            <CheckCircle2 size={18} />
            <span>Collaborate in real-time chat</span>
          </li>
          <li>
            <CheckCircle2 size={18} />
            <span>Manage project requests in one place</span>
          </li>
        </ul>
      </div>

      <div className={styles.rightPanel}>
        <div className={styles.card}>
          <div className={styles.cardHeader}>
            <h2 className={styles.title}>Welcome Back</h2>
            <p className={styles.subtitle}>Sign in to continue to ArchConnect</p>
          </div>

          {alertMessage && (
            <Alert
              type={alertType}
              message={alertMessage}
              autoClose={alertType === 'success'}
              onClose={() => setAlertMessage('')}
            />
          )}

          <form onSubmit={handleSubmit} className={styles.form} noValidate>
            <div className={styles.inputGroup}>
              <label htmlFor="login-email" className={styles.label}>
                <Mail size={16} />
                <span>Email Address</span>
              </label>
              <input
                id="login-email"
                type="email"
                name="email"
                autoComplete="email"
                className={`${styles.input} ${errors.email ? styles.inputError : ''}`}
                placeholder="you@example.com"
                value={formData.email}
                onChange={handleChange}
              />
              {errors.email && (
                <span className={styles.error}>
                  <AlertCircle size={14} />
                  {errors.email}
                </span>
              )}
            </div>

            <div className={styles.inputGroup}>
              <label htmlFor="login-password" className={styles.label}>
                <Lock size={16} />
                <span>Password</span>
              </label>
              <div className={styles.inputWrapper}>
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  autoComplete="current-password"
                  className={`${styles.input} ${styles.inputWithToggle} ${
                    errors.password ? styles.inputError : ''
                  }`}
                  placeholder="Enter your password"
                  value={formData.password}
                  onChange={handleChange}
                />
                <button
                  type="button"
                  className={styles.passwordToggle}
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              {errors.password && (
                <span className={styles.error}>
                  <AlertCircle size={14} />
                  {errors.password}
                </span>
              )}
            </div>

            <div className={styles.forgotPassword}>
              <button
                type="button"
                className={styles.forgotBtn}
                onClick={handleForgotPassword}
              >
                Forgot password?
              </button>
            </div>

            <Button
              type="submit"
              variant="primary"
              size="lg"
              fullWidth
              loading={isLoading}
            >
              {isLoading ? 'Signing in...' : (
                <>
                  Sign In
                  <ArrowRight size={18} />
                </>
              )}
            </Button>
          </form>

          <div className={styles.footer}>
            <p>
              Don&apos;t have an account? <Link to="/signup">Create one</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default LoginPage
