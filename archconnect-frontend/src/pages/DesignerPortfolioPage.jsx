import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { designerService } from '../services/designerService'
import Card from '../components/Card'
import Alert from '../components/Alert'
import styles from './DesignerPortfolioPage.module.css'

function DesignerPortfolioPage() {
  const { id } = useParams()
  const [portfolio, setPortfolio] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const [selectedItem, setSelectedItem] = useState(null)

  useEffect(() => {
    const fetchPortfolio = async () => {
      try {
        const data = await designerService.getPortfolio(id)
        setPortfolio(data)
      } catch (err) {
        setError(err.message || 'Failed to load portfolio')
      } finally {
        setIsLoading(false)
      }
    }

    fetchPortfolio()
  }, [id])

  if (isLoading) return <div className={styles.loading}>Loading portfolio...</div>
  if (error) return <Alert type="error" message={error} />

  return (
    <div className="container p-4">
      <div className={styles.header}>
        <h1>Designer Portfolio</h1>
        <p>View previous projects and design work</p>
      </div>

      {portfolio.length === 0 ? (
        <Card>
          <p className={styles.emptyState}>No portfolio items yet</p>
        </Card>
      ) : (
        <>
          {/* Portfolio Grid */}
          <div className={styles.portfolioGrid}>
            {portfolio.map((item) => (
              <div
                key={item._id}
                className={styles.portfolioItem}
                onClick={() => setSelectedItem(item)}
              >
                <div className={styles.itemImage}>
                  {item.image ? (
                    <img src={item.image} alt={item.title} />
                  ) : (
                    <div className={styles.imagePlaceholder}>📷</div>
                  )}
                </div>
                <div className={styles.itemInfo}>
                  <h3>{item.title}</h3>
                  <p className={styles.itemDescription}>{item.description?.substring(0, 60)}...</p>
                </div>
              </div>
            ))}
          </div>

          {/* Modal */}
          {selectedItem && (
            <div className={styles.modal} onClick={() => setSelectedItem(null)}>
              <div className={styles.modalContent} onClick={(e) => e.stopPropagation()}>
                <button
                  className={styles.closeBtn}
                  onClick={() => setSelectedItem(null)}
                >
                  ×
                </button>
                {selectedItem.image && (
                  <img
                    src={selectedItem.image}
                    alt={selectedItem.title}
                    className={styles.modalImage}
                  />
                )}
                <h2>{selectedItem.title}</h2>
                <p className={styles.modalDescription}>{selectedItem.description}</p>
                {selectedItem.tools && (
                  <div>
                    <h4>Tools Used</h4>
                    <div className={styles.tools}>
                      {selectedItem.tools.map((tool, i) => (
                        <span key={i} className={styles.toolTag}>
                          {tool}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  )
}

export default DesignerPortfolioPage
