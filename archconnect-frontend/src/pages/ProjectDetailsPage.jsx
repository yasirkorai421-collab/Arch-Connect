import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { projectService } from '../services/projectService'
import Card from '../components/Card'
import Button from '../components/Button'
import Alert from '../components/Alert'
import styles from './ProjectDetailsPage.module.css'

function ProjectDetailsPage() {
  const { id } = useParams()
  const [project, setProject] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const fetchProject = async () => {
      try {
        const data = await projectService.getProjectById(id)
        setProject(data)
      } catch (err) {
        setError(err.message || 'Failed to load project')
      } finally {
        setIsLoading(false)
      }
    }

    fetchProject()
  }, [id])

  if (isLoading) return <div className={styles.loading}>Loading...</div>
  if (error) return <Alert type="error" message={error} />
  if (!project) return <div className={styles.notFound}>Project not found</div>

  return (
    <div className="container p-4">
      {/* Project Header */}
      <Card className={styles.headerCard}>
        <div className={styles.projectHead}>
          <div>
            <h1>{project.title}</h1>
            <span className={styles.badge}>{project.status}</span>
          </div>
          <div className={styles.projectMeta}>
            <p>Posted: {new Date(project.createdAt).toLocaleDateString()}</p>
            <p>Deadline: {project.deadline ? new Date(project.deadline).toLocaleDateString() : 'Not set'}</p>
          </div>
        </div>
      </Card>

      <div className={styles.grid}>
        {/* Main Content */}
        <div className={styles.mainContent}>
          {/* Description */}
          <Card className={styles.section}>
            <h2>Project Description</h2>
            <p>{project.description}</p>
          </Card>

          {/* Project Details */}
          <Card className={styles.section}>
            <h2>Project Specifications</h2>
            <div className={styles.specs}>
              <div className={styles.spec}>
                <span className={styles.specLabel}>Plot Size</span>
                <span className={styles.specValue}>{project.plotSize} sq ft</span>
              </div>
              <div className={styles.spec}>
                <span className={styles.specLabel}>Number of Floors</span>
                <span className={styles.specValue}>{project.numberOfFloors}</span>
              </div>
              <div className={styles.spec}>
                <span className={styles.specLabel}>Number of Rooms</span>
                <span className={styles.specValue}>{project.numberOfRooms || 'Not specified'}</span>
              </div>
              <div className={styles.spec}>
                <span className={styles.specLabel}>Location</span>
                <span className={styles.specValue}>{project.location}</span>
              </div>
              <div className={styles.spec}>
                <span className={styles.specLabel}>Style Preference</span>
                <span className={styles.specValue}>{project.stylePreference || 'Not specified'}</span>
              </div>
              <div className={styles.spec}>
                <span className={styles.specLabel}>Budget Range</span>
                <span className={styles.specValue}>{project.budgetRange}</span>
              </div>
            </div>
          </Card>

          {/* Proposals Section */}
          {project.proposals && project.proposals.length > 0 && (
            <Card className={styles.section}>
              <h2>Designer Proposals</h2>
              <div className={styles.proposalsList}>
                {project.proposals.map((proposal) => (
                  <div key={proposal._id} className={styles.proposal}>
                    <div className={styles.proposalHeader}>
                      <h4>{proposal.designerName}</h4>
                      <span className={styles.proposalPrice}>${proposal.bidAmount}</span>
                    </div>
                    <p className={styles.proposalText}>{proposal.message}</p>
                    <div className={styles.proposalFooter}>
                      <span>Delivery: {proposal.deliveryTime} days</span>
                      <Button size="sm">View</Button>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          )}

          {/* Files Section */}
          {project.files && project.files.length > 0 && (
            <Card className={styles.section}>
              <h2>Design Files</h2>
              <div className={styles.filesList}>
                {project.files.map((file, index) => (
                  <div key={index} className={styles.fileItem}>
                    <span>📄 {file.name}</span>
                    <Button size="sm" variant="outline">
                      Download
                    </Button>
                  </div>
                ))}
              </div>
            </Card>
          )}
        </div>

        {/* Sidebar */}
        <div className={styles.sidebar}>
          {/* Designer Info */}
          {project.designer && (
            <Card className={styles.designerCard}>
              <h3>Assigned Designer</h3>
              <div className={styles.designerInfo}>
                <div className={styles.smallAvatar}>
                  {project.designer.name.charAt(0)}
                </div>
                <div>
                  <p className={styles.designerName}>{project.designer.name}</p>
                  <p className={styles.designerRole}>{project.designer.specialization}</p>
                </div>
              </div>
              <Button fullWidth size="sm">
                Message
              </Button>
            </Card>
          )}

          {/* Project Status */}
          <Card className={styles.section}>
            <h3>Status</h3>
            <div className={styles.statusIndicator}>
              <div className={styles.statusStep}>
                <div className={`${styles.dot} ${project.status !== 'pending' ? styles.completed : ''}`}></div>
                <span>Posted</span>
              </div>
              <div className={styles.statusStep}>
                <div className={`${styles.dot} ${project.status === 'in-progress' || project.status === 'in-revision' || project.status === 'completed' ? styles.completed : ''}`}></div>
                <span>In Progress</span>
              </div>
              <div className={styles.statusStep}>
                <div className={`${styles.dot} ${project.status === 'completed' ? styles.completed : ''}`}></div>
                <span>Completed</span>
              </div>
            </div>
          </Card>

          {/* Actions */}
          <Card className={styles.section}>
            <h3>Actions</h3>
            <div className={styles.actions}>
              <Button fullWidth variant="outline" size="sm">
                Edit Project
              </Button>
              <Button fullWidth variant="danger" size="sm">
                Cancel Project
              </Button>
            </div>
          </Card>
        </div>
      </div>
    </div>
  )
}

export default ProjectDetailsPage
