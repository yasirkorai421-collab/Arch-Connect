import { useEffect, useState } from 'react'
import { useAuthStore } from '../store/authStore'
import { useProjectStore } from '../store/projectStore'
import { projectService } from '../services/projectService'
import Card from '../components/Card'
import Button from '../components/Button'
import Alert from '../components/Alert'
import styles from './DashboardPage.module.css'

function DashboardPage() {
  const { user } = useAuthStore()
  const { projects, setProjects } = useProjectStore()
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const fetchProjects = async () => {
      try {
        const data = await projectService.getUserProjects()
        setProjects(data)
      } catch (err) {
        setError(err.message || 'Failed to load projects')
      } finally {
        setIsLoading(false)
      }
    }

    if (user) {
      fetchProjects()
    }
  }, [user, setProjects])

  const getStatusBadge = (status) => {
    const statusColors = {
      'pending': '#f59e0b',
      'in-progress': '#3b82f6',
      'in-revision': '#8b5cf6',
      'completed': '#10b981',
      'cancelled': '#ef4444'
    }
    return <span className={styles.badge} style={{ backgroundColor: statusColors[status] }}>{status}</span>
  }

  return (
    <div className="container p-4">
      <div className={styles.header}>
        <h1>Dashboard</h1>
        <p>Welcome, {user?.name}!</p>
      </div>

      {error && <Alert type="error" message={error} onClose={() => setError('')} />}

      <div className={styles.stats}>
        <div className={styles.statCard}>
          <h3>Total Projects</h3>
          <p className={styles.statValue}>{projects.length}</p>
        </div>
        <div className={styles.statCard}>
          <h3>Active</h3>
          <p className={styles.statValue}>
            {projects.filter(p => p.status === 'in-progress').length}
          </p>
        </div>
        <div className={styles.statCard}>
          <h3>Completed</h3>
          <p className={styles.statValue}>
            {projects.filter(p => p.status === 'completed').length}
          </p>
        </div>
      </div>

      <div className={styles.section}>
        <h2>Recent Projects</h2>
        {isLoading ? (
          <div className={styles.loading}>Loading projects...</div>
        ) : projects.length === 0 ? (
          <Card>
            <p className={styles.emptyState}>
              {user?.role === 'client'
                ? 'No projects yet. Post a design request to get started.'
                : 'No projects yet. Browse design requests and submit proposals.'}
            </p>
          </Card>
        ) : (
          <div className={styles.projectsGrid}>
            {projects.map((project) => (
              <Card key={project._id} className={styles.projectCard}>
                <div className={styles.projectHeader}>
                  <h3>{project.title}</h3>
                  {getStatusBadge(project.status)}
                </div>
                <p className={styles.projectDescription}>{project.description?.substring(0, 100)}...</p>
                <div className={styles.projectFooter}>
                  <span className={styles.projectDate}>
                    {new Date(project.createdAt).toLocaleDateString()}
                  </span>
                  <Button size="sm" variant="outline">View Details</Button>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default DashboardPage
