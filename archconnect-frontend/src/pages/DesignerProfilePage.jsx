import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { designerService } from '../services/designerService'
import Card from '../components/Card'
import Button from '../components/Button'
import Alert from '../components/Alert'
import styles from './DesignerProfilePage.module.css'

function DesignerProfilePage() {
  const { id } = useParams()
  const [designer, setDesigner] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const fetchDesigner = async () => {
      try {
        const data = await designerService.getDesignerById(id)
        setDesigner(data)
      } catch (err) {
        setError(err.message || 'Failed to load designer profile')
      } finally {
        setIsLoading(false)
      }
    }

    fetchDesigner()
  }, [id])

  if (isLoading) return <div className={styles.loading}>Loading...</div>
  if (error) return <Alert type="error" message={error} />
  if (!designer) return <div className={styles.notFound}>Designer not found</div>

  return (
    <div className="container p-4">
      {/* Designer Header */}
      <div className={styles.headerCard}>
        <div className={styles.profileHeader}>
          <div className={styles.avatar}>
            {designer.avatar ? (
              <img src={designer.avatar} alt={designer.name} />
            ) : (
              <span>{designer.name.charAt(0)}</span>
            )}
          </div>
          <div className={styles.info}>
            <h1>{designer.name}</h1>
            <p className={styles.specialization}>{designer.specialization}</p>
            <div className={styles.rating}>
              {'⭐'.repeat(Math.floor(designer.rating || 0))} ({designer.rating || 0}/5)
            </div>
            <p className={styles.bio}>{designer.bio}</p>
          </div>
        </div>

        <div className={styles.stats}>
          <div className={styles.stat}>
            <span className={styles.statLabel}>Projects Completed</span>
            <span className={styles.statValue}>{designer.completedProjects || 0}</span>
          </div>
          <div className={styles.stat}>
            <span className={styles.statLabel}>Hourly Rate</span>
            <span className={styles.statValue}>${designer.hourlyRate || 0}</span>
          </div>
          <div className={styles.stat}>
            <span className={styles.statLabel}>Response Time</span>
            <span className={styles.statValue}>{designer.responseTime || '24hrs'}</span>
          </div>
        </div>

        <div className={styles.actions}>
          <Button size="lg" fullWidth>
            Message Designer
          </Button>
          <Button variant="secondary" size="lg" fullWidth>
            View Portfolio
          </Button>
        </div>
      </div>

      {/* Skills */}
      {designer.skills && designer.skills.length > 0 && (
        <Card className={styles.section}>
          <h2>Skills & Software</h2>
          <div className={styles.skills}>
            {designer.skills.map((skill, index) => (
              <span key={index} className={styles.skillTag}>
                {skill}
              </span>
            ))}
          </div>
        </Card>
      )}

      {/* Experience */}
      {designer.experience && (
        <Card className={styles.section}>
          <h2>Experience</h2>
          <p>{designer.experience}</p>
        </Card>
      )}

      {/* Reviews Section */}
      <Card className={styles.section}>
        <h2>Recent Reviews</h2>
        {designer.reviews && designer.reviews.length > 0 ? (
          <div className={styles.reviewsList}>
            {designer.reviews.slice(0, 5).map((review, index) => (
              <div key={index} className={styles.review}>
                <div className={styles.reviewHeader}>
                  <span className={styles.reviewerName}>{review.clientName}</span>
                  <span className={styles.reviewRating}>
                    {'⭐'.repeat(review.rating)}
                  </span>
                </div>
                <p className={styles.reviewText}>{review.comment}</p>
                <span className={styles.reviewDate}>
                  {new Date(review.date).toLocaleDateString()}
                </span>
              </div>
            ))}
          </div>
        ) : (
          <p className={styles.noReviews}>No reviews yet</p>
        )}
      </Card>
    </div>
  )
}

export default DesignerProfilePage
