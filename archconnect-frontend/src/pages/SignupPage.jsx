import { useEffect, useRef, useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuthStore } from '../store/authStore'
import { authService } from '../services/authService'
import {
  User,
  Mail,
  Lock,
  ArrowRight,
  AlertCircle,
  Briefcase,
  Palette,
  Eye,
  EyeOff,
  CheckCircle2
} from 'lucide-react'
import Button from '../components/Button'
import Alert from '../components/Alert'
import styles from './AuthPages.module.css'

function SignupPage() {
  const navigate = useNavigate()
  const { setUser } = useAuthStore()
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: 'client'
  })
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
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
    const name = formData.name.trim()
    const email = formData.email.trim()

    if (!name) {
      newErrors.name = 'Full name is required'
    }
    if (!email) {
      newErrors.email = 'Email is required'
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      newErrors.email = 'Please enter a valid email address'
    }
    if (!formData.password) {
      newErrors.password = 'Password is required'
    } else if (formData.password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters'
    }
    if (!formData.confirmPassword) {
      newErrors.confirmPassword = 'Please confirm your password'
    } else if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match'
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setAlertMessage('')
    if (!validateForm()) return

    setIsLoading(true)
    try {
      const response = await authService.register({
        name: formData.name,
        email: formData.email,
        password: formData.password,
        role: formData.role
      })
      setUser(response.user)
      setAlertType('success')
      setAlertMessage(
        response.user?.role === 'designer'
          ? 'Account created! An admin will approve your designer profile shortly.'
          : response.isLocal
            ? 'Account created (local demo mode)!'
            : 'Account created successfully!'
      )
      redirectTimerRef.current = setTimeout(() => {
        navigate('/dashboard')
      }, 600)
    } catch (error) {
      setAlertType('error')
      setAlertMessage(error?.message || 'Sign up failed. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className={styles.container}>
      <div className={styles.leftPanel}>
        <div className={styles.branding}>
          <h1 className={styles.brandTitle}>Join ArchConnect</h1>
          <p className={styles.brandSubtitle}>
            Start your journey to hire top architects or showcase your design portfolio.
          </p>
        </div>
        <ul className={styles.featurePoints}>
          <li>
            <CheckCircle2 size={18} />
            <span>Free account for clients &amp; designers</span>
          </li>
          <li>
            <CheckCircle2 size={18} />
            <span>Post requests &amp; receive proposals</span>
          </li>
          <li>
            <CheckCircle2 size={18} />
            <span>Instant project chat &amp; updates</span>
          </li>
        </ul>
      </div>

      <div className={styles.rightPanel}>
        <div className={styles.card}>
          <div className={styles.cardHeader}>
            <h2 className={styles.title}>Create Account</h2>
            <p className={styles.subtitle}>Get started with ArchConnect today</p>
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
              <label htmlFor="signup-name" className={styles.label}>
                <User size={16} />
                <span>Full Name</span>
              </label>
              <input
                id="signup-name"
                type="text"
                name="name"
                autoComplete="name"
                className={`${styles.input} ${errors.name ? styles.inputError : ''}`}
                placeholder="Your full name"
                value={formData.name}
                onChange={handleChange}
              />
              {errors.name && (
                <span className={styles.error}>
                  <AlertCircle size={14} />
                  {errors.name}
                </span>
              )}
            </div>

            <div className={styles.inputGroup}>
              <label htmlFor="signup-email" className={styles.label}>
                <Mail size={16} />
                <span>Email Address</span>
              </label>
              <input
                id="signup-email"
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

            <div className={styles.roleSelection}>
              <span className={styles.label}>I want to...</span>
              <div className={styles.roleOptions}>
                <label
                  className={`${styles.roleCard} ${
                    formData.role === 'client' ? styles.roleActive : ''
                  }`}
                >
                  <input
                    type="radio"
                    name="role"
                    value="client"
                    checked={formData.role === 'client'}
                    onChange={handleChange}
                  />
                  <div className={styles.roleContent}>
                    <Briefcase size={20} />
                    <div>
                      <strong>Hire a Designer</strong>
                      <p>Find architects for my project</p>
                    </div>
                  </div>
                </label>
                <label
                  className={`${styles.roleCard} ${
                    formData.role === 'designer' ? styles.roleActive : ''
                  }`}
                >
                  <input
                    type="radio"
                    name="role"
                    value="designer"
                    checked={formData.role === 'designer'}
                    onChange={handleChange}
                  />
                  <div className={styles.roleContent}>
                    <Palette size={20} />
                    <div>
                      <strong>Work as Designer</strong>
                      <p>Showcase my portfolio &amp; skills</p>
                    </div>
                  </div>
                </label>
              </div>
            </div>

            <div className={styles.inputGroup}>
              <label htmlFor="signup-password" className={styles.label}>
                <Lock size={16} />
                <span>Password</span>
              </label>
              <div className={styles.inputWrapper}>
                <input
                  id="signup-password"
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  autoComplete="new-password"
                  className={`${styles.input} ${styles.inputWithToggle} ${
                    errors.password ? styles.inputError : ''
                  }`}
                  placeholder="Minimum 6 characters"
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

            <div className={styles.inputGroup}>
              <label htmlFor="signup-confirm" className={styles.label}>
                <Lock size={16} />
                <span>Confirm Password</span>
              </label>
              <div className={styles.inputWrapper}>
                <input
                  id="signup-confirm"
                  type={showConfirmPassword ? 'text' : 'password'}
                  name="confirmPassword"
                  autoComplete="new-password"
                  className={`${styles.input} ${styles.inputWithToggle} ${
                    errors.confirmPassword ? styles.inputError : ''
                  }`}
                  placeholder="Re-enter your password"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                />
                <button
                  type="button"
                  className={styles.passwordToggle}
                  onClick={() => setShowConfirmPassword((prev) => !prev)}
                  aria-label={
                    showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'
                  }
                >
                  {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              {errors.confirmPassword && (
                <span className={styles.error}>
                  <AlertCircle size={14} />
                  {errors.confirmPassword}
                </span>
              )}
            </div>

            <Button
              type="submit"
              variant="primary"
              size="lg"
              fullWidth
              loading={isLoading}
            >
              {isLoading ? 'Creating account...' : (
                <>
                  Create Account
                  <ArrowRight size={18} />
                </>
              )}
            </Button>
          </form>

          <div className={styles.footer}>
            <p>
              Already have an account? <Link to="/login">Sign in</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default SignupPage
