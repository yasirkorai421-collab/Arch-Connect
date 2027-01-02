import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { designerService } from '../services/designerService'
import Card from '../components/Card'
import Button from '../components/Button'
import Alert from '../components/Alert'
import Input from '../components/Input'
import styles from './BrowseDesignersPage.module.css'

function BrowseDesignersPage() {
  const [designers, setDesigners] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const [searchTerm, setSearchTerm] = useState('')
  const [filters, setFilters] = useState({ minRating: 0 })

  useEffect(() => {
    const fetchDesigners = async () => {
      try {
        const data = await designerService.getAllDesigners(filters)
        setDesigners(data)
      } catch (err) {
        setError(err.message || 'Failed to load designers')
      } finally {
        setIsLoading(false)
      }
    }

    fetchDesigners()
  }, [filters])

  const filteredDesigners = designers.filter((designer) =>
    designer.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    designer.specialization?.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const renderRating = (rating) => {
    return (
      <div className={styles.rating}>
        {'⭐'.repeat(Math.floor(rating || 0))} ({rating || 0}/5)
      </div>
    )
  }

  return (
    <div className="container p-4">
      <div className={styles.header}>
        <h1>Browse Designers</h1>
        <p>Find the perfect architect or designer for your project</p>
      </div>

      {error && designers.length === 0 && (
        <Alert type="error" message={error} onClose={() => setError('')} />
      )}

      {/* Search and Filter */}
      <div className={styles.searchSection}>
        <Input
          type="text"
          placeholder="Search by name or specialization..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
        <div className={styles.filterOptions}>
          <select
            className={styles.filterSelect}
            onChange={(e) => setFilters({ ...filters, minRating: parseFloat(e.target.value) })}
          >
            <option value={0}>All Ratings</option>
            <option value={4}>4+ Stars</option>
            <option value={3}>3+ Stars</option>
          </select>
        </div>
      </div>

      {/* Designers Grid */}
      {isLoading ? (
        <div className={styles.loading}>Loading designers...</div>
      ) : filteredDesigners.length === 0 ? (
        <Card>
          <p className={styles.emptyState}>No designers found. Try adjusting your filters.</p>
        </Card>
      ) : (
        <div className={styles.designersGrid}>
          {filteredDesigners.map((designer) => (
            <Card key={designer.id || designer._id} className={styles.designerCard}>
              <div className={styles.designerHeader}>
                <div className={styles.avatar}>
                  {designer.avatar ? (
                    <img src={designer.avatar} alt={designer.name} />
                  ) : (
                    <span>{designer.name.charAt(0)}</span>
                  )}
                </div>
                <div className={styles.designerInfo}>
                  <h3>{designer.name}</h3>
                  <p className={styles.specialization}>{designer.specialization}</p>
                </div>
              </div>

              {renderRating(designer.rating)}

              <p className={styles.bio}>{designer.bio?.substring(0, 100)}...</p>

              <div className={styles.stats}>
                <div>
                  <span className={styles.statLabel}>Projects</span>
                  <span className={styles.statValue}>{designer.completedProjects || 0}</span>
                </div>
                <div>
                  <span className={styles.statLabel}>Hourly Rate</span>
                  <span className={styles.statValue}>${designer.hourlyRate || 0}</span>
                </div>
              </div>

              <div className={styles.actions}>
                <Link to={`/designer/${designer.id || designer._id}`}>
                  <Button variant="outline" size="sm" fullWidth>
                    View Profile
                  </Button>
                </Link>
                <Link to={`/designer/${designer.id || designer._id}/portfolio`}>
                  <Button variant="secondary" size="sm" fullWidth>
                    Portfolio
                  </Button>
                </Link>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}

export default BrowseDesignersPage
