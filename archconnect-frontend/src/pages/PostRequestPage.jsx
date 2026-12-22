import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { requestService } from '../services/requestService'
import Input from '../components/Input'
import Button from '../components/Button'
import Alert from '../components/Alert'
import styles from './PostRequestPage.module.css'

function PostRequestPage() {
  const navigate = useNavigate()
  const [isLoading, setIsLoading] = useState(false)
  const [alertMessage, setAlertMessage] = useState('')
  const [alertType, setAlertType] = useState('error')
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    plotSize: '',
    numberOfFloors: '',
    numberOfRooms: '',
    budgetRange: 'medium',
    stylePreference: '',
    location: '',
    deadline: ''
  })
  const [errors, setErrors] = useState({})

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({ ...prev, [name]: value }))
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }))
    }
  }

  const validateForm = () => {
    const newErrors = {}
    if (!formData.title) newErrors.title = 'Project title is required'
    if (!formData.description) newErrors.description = 'Description is required'
    if (formData.description.length < 50)
      newErrors.description = 'Description must be at least 50 characters'
    if (!formData.plotSize) newErrors.plotSize = 'Plot size is required'
    if (!formData.numberOfFloors) newErrors.numberOfFloors = 'Number of floors is required'
    if (!formData.location) newErrors.location = 'Location is required'
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!validateForm()) return

    setIsLoading(true)
    try {
      const response = await requestService.createRequest(formData)
      setAlertType('success')
      setAlertMessage('Request posted successfully!')
      setTimeout(() => {
        navigate('/dashboard')
      }, 1500)
    } catch (error) {
      setAlertType('error')
      setAlertMessage(error.message || 'Failed to post request. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="container p-4">
      <div className={styles.header}>
        <h1>Post a Design Request</h1>
        <p>Describe your architectural design needs and find the perfect designer</p>
      </div>

      {alertMessage && (
        <Alert
          type={alertType}
          message={alertMessage}
          onClose={() => setAlertMessage('')}
        />
      )}

      <div className={styles.formContainer}>
        <form onSubmit={handleSubmit} className={styles.form}>
          {/* Basic Information */}
          <div className={styles.section}>
            <h2>Project Details</h2>

            <Input
              type="text"
              name="title"
              label="Project Title"
              placeholder="e.g., Modern 3-Story House Design"
              value={formData.title}
              onChange={handleChange}
              error={errors.title}
              required
            />

            <div className={styles.formGroup}>
              <label className={styles.label}>
                Description <span className={styles.required}>*</span>
              </label>
              <textarea
                name="description"
                className={styles.textarea}
                placeholder="Describe your project in detail. What are your vision, requirements, and expectations?"
                value={formData.description}
                onChange={handleChange}
                rows="5"
              />
              {errors.description && <span className={styles.error}>{errors.description}</span>}
            </div>
          </div>

          {/* Property Information */}
          <div className={styles.section}>
            <h2>Property Information</h2>

            <div className={styles.row}>
              <Input
                type="text"
                name="plotSize"
                label="Plot Size (sq ft)"
                placeholder="e.g., 5000"
                value={formData.plotSize}
                onChange={handleChange}
                error={errors.plotSize}
                required
              />
              <Input
                type="number"
                name="numberOfFloors"
                label="Number of Floors"
                placeholder="e.g., 3"
                value={formData.numberOfFloors}
                onChange={handleChange}
                error={errors.numberOfFloors}
                min="1"
                required
              />
            </div>

            <div className={styles.row}>
              <Input
                type="number"
                name="numberOfRooms"
                label="Number of Rooms"
                placeholder="e.g., 4"
                value={formData.numberOfRooms}
                onChange={handleChange}
                min="1"
              />
              <Input
                type="text"
                name="location"
                label="Location"
                placeholder="City/Area"
                value={formData.location}
                onChange={handleChange}
                error={errors.location}
                required
              />
            </div>
          </div>

          {/* Design Preferences */}
          <div className={styles.section}>
            <h2>Design Preferences</h2>

            <div className={styles.formGroup}>
              <label className={styles.label}>Style Preference</label>
              <input
                type="text"
                name="stylePreference"
                className={styles.input}
                placeholder="e.g., Modern, Traditional, Contemporary..."
                value={formData.stylePreference}
                onChange={handleChange}
              />
            </div>

            <div className={styles.row}>
              <div className={styles.formGroup}>
                <label className={styles.label}>Budget Range</label>
                <select
                  name="budgetRange"
                  className={styles.select}
                  value={formData.budgetRange}
                  onChange={handleChange}
                >
                  <option value="low">Low (Under $5,000)</option>
                  <option value="medium">Medium ($5,000 - $15,000)</option>
                  <option value="high">High ($15,000 - $50,000)</option>
                  <option value="premium">Premium (Over $50,000)</option>
                </select>
              </div>

              <Input
                type="date"
                name="deadline"
                label="Expected Deadline"
                value={formData.deadline}
                onChange={handleChange}
              />
            </div>
          </div>

          <div className={styles.buttonGroup}>
            <Button type="submit" size="lg" loading={isLoading} fullWidth>
              Post Request
            </Button>
            <Button
              type="button"
              variant="secondary"
              size="lg"
              onClick={() => navigate('/dashboard')}
              fullWidth
            >
              Cancel
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default PostRequestPage
