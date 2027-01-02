import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuthStore } from '../store/authStore'
import { useProjectStore } from '../store/projectStore'
import { projectService } from '../services/projectService'
import { adminService } from '../services/adminService'
import Card from '../components/Card'
import Button from '../components/Button'
import Alert from '../components/Alert'
import styles from './DashboardPage.module.css'

function DashboardPage() {
  const { user } = useAuthStore()
  const { projects, setProjects } = useProjectStore()
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')

  const [adminStats, setAdminStats] = useState(null)
  const [pendingDesigners, setPendingDesigners] = useState([])
  const [adminLoading, setAdminLoading] = useState(false)
  const [adminError, setAdminError] = useState('')
  const [adminSuccess, setAdminSuccess] = useState('')

  const isAdmin = user?.role === 'admin'
  const isDesigner = user?.role === 'designer'
  const isPendingDesigner = isDesigner && user?.approvalStatus !== 'approved'

  useEffect(() => {
    const fetchProjects = async () => {
      try {
        const data = await projectService.getUserProjects()
        setProjects(data?.projects || data || [])
      } catch (err) {
        setError(err.message || 'Failed to load projects')
      } finally {
        setIsLoading(false)
      }
    }

    if (user && !isAdmin) {
      fetchProjects()
    } else {
      setIsLoading(false)
    }
  }, [user, isAdmin, setProjects])

  const loadAdminData = useCallback(async () => {
    setAdminLoading(true)
    setAdminError('')
    try {
      const [stats, pending] = await Promise.all([
        adminService.getAdminStats(),
        adminService.getPendingDesigners()
      ])
      setAdminStats(stats)
      setPendingDesigners(pending)
    } catch (err) {
      setAdminError(err?.message || 'Failed to load admin data')
    } finally {
      setAdminLoading(false)
    }
  }, [])

  useEffect(() => {
    if (isAdmin) {
      loadAdminData()
    }
  }, [isAdmin, loadAdminData])

  const handleApproval = async (designerId, action) => {
    setAdminError('')
    setAdminSuccess('')
    try {
      if (action === 'approve') {
        await adminService.approveDesigner(designerId)
        setAdminSuccess('Designer approved.')
      } else {
        await adminService.rejectDesigner(designerId)
        setAdminSuccess('Designer request rejected.')
      }
      setPendingDesigners((prev) => prev.filter((d) => d.id !== designerId))
      setAdminStats((prev) =>
        prev
          ? {
              ...prev,
              pendingDesigners: Math.max(0, (prev.pendingDesigners || 0) - 1),
              approvedDesigners:
                action === 'approve' ? (prev.approvedDesigners || 0) + 1 : prev.approvedDesigners
            }
          : prev
      )
    } catch (err) {
      setAdminError(err?.message || 'Action failed')
    }
  }

  const getStatusBadge = (status) => {
    const statusColors = {
      active: '#3b82f6',
      completed: '#10b981',
      'in-progress': '#3b82f6',
      cancelled: '#ef4444',
      'on-hold': '#f59e0b'
    }
    return (
      <span className={styles.badge} style={{ backgroundColor: statusColors[status] || '#737373' }}>
        {status}
      </span>
    )
  }

  return (
    <div className="container p-4">
      <div className={styles.header}>
        <h1>Dashboard</h1>
        <p>
          Welcome, {user?.name}!{' '}
          <span className={styles.roleTag}>
            ({user?.role}
            {isPendingDesigner ? ' — pending approval' : ''})
          </span>
        </p>
      </div>

      {error && <Alert type="error" message={error} onClose={() => setError('')} />}

      {isPendingDesigner && (
        <div className={styles.pendingBanner}>
          <strong>Your designer account is awaiting admin approval.</strong> You can browse
          requests and explore the platform, but submitting proposals unlocks once an admin
          approves your profile.
        </div>
      )}

      {isAdmin && (
        <div className={styles.adminSection}>
          <h2>Admin Controls</h2>

          {adminError && (
            <Alert type="error" message={adminError} onClose={() => setAdminError('')} />
          )}
          {adminSuccess && (
            <Alert
              type="success"
              message={adminSuccess}
              autoClose
              onClose={() => setAdminSuccess('')}
            />
          )}

          {adminLoading ? (
            <div className={styles.loading}>Loading admin data...</div>
          ) : (
            <>
              <div className={styles.stats}>
                <div className={styles.statCard}>
                  <h3>Total Users</h3>
                  <p className={styles.statValue}>
                    {adminStats
                      ? adminStats.clients + adminStats.approvedDesigners +
                        adminStats.pendingDesigners + adminStats.admins
                      : '—'}
                  </p>
                </div>
                <div className={styles.statCard}>
                  <h3>Approved Designers</h3>
                  <p className={styles.statValue}>{adminStats?.approvedDesigners ?? '—'}</p>
                </div>
                <div className={styles.statCard}>
                  <h3>Pending Approvals</h3>
                  <p className={styles.statValue}>{adminStats?.pendingDesigners ?? '—'}</p>
                </div>
                <div className={styles.statCard}>
                  <h3>Open Requests</h3>
                  <p className={styles.statValue}>{adminStats?.openRequests ?? '—'}</p>
                </div>
              </div>

              <div className={styles.subSection}>
                <h3>Designer Approval Queue</h3>
                {pendingDesigners.length === 0 ? (
                  <Card>
                    <p className={styles.emptyState}>No designers waiting for approval.</p>
                  </Card>
                ) : (
                  <div className={styles.designerList}>
                    {pendingDesigners.map((designer) => (
                      <div key={designer.id} className={styles.designerRow}>
                        <img
                          src={designer.avatar}
                          alt={designer.name}
                          className={styles.designerAvatar}
                        />
                        <div className={styles.designerInfo}>
                          <strong>{designer.name}</strong>
                          <span className={styles.designerEmail}>{designer.email}</span>
                          {designer.skills?.length > 0 && (
                            <span className={styles.designerSkills}>
                              {designer.skills.join(', ')}
                            </span>
                          )}
                        </div>
                        <div className={styles.designerActions}>
                          <Button size="sm" onClick={() => handleApproval(designer.id, 'approve')}>
                            Approve
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleApproval(designer.id, 'reject')}
                          >
                            Reject
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      )}

      {!isAdmin && (
        <>
          <div className={styles.stats}>
            <div className={styles.statCard}>
              <h3>Total Projects</h3>
              <p className={styles.statValue}>{projects.length}</p>
            </div>
            <div className={styles.statCard}>
              <h3>Active</h3>
              <p className={styles.statValue}>
                {projects.filter((p) => p.status === 'active' || p.status === 'in-progress').length}
              </p>
            </div>
            <div className={styles.statCard}>
              <h3>Completed</h3>
              <p className={styles.statValue}>
                {projects.filter((p) => p.status === 'completed').length}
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
                  <Card key={project.id || project._id} className={styles.projectCard}>
                    <div className={styles.projectHeader}>
                      <h3>{project.title}</h3>
                      {getStatusBadge(project.status)}
                    </div>
                    <p className={styles.projectDescription}>
                      {project.description?.substring(0, 100)}...
                    </p>
                    <div className={styles.projectFooter}>
                      <span className={styles.projectDate}>
                        {new Date(project.createdAt).toLocaleDateString()}
                      </span>
                      <div className={styles.projectLinks}>
                        <Link to={`/project/${project.id || project._id}`}>Details</Link>
                        <Link to={`/chat/${project.id || project._id}`}>Chat</Link>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  )
}

export default DashboardPage
