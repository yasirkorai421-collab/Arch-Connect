import { Link } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { useAuthStore } from '../store/authStore'
import api from '../services/api'
import { seedStats } from '../data/seedDesigners'
import Button from '../components/Button'
import { 
  FileText, 
  Users, 
  MessageCircle, 
  Star, 
  FolderOpen, 
  Target,
  ArrowRight,
  CheckCircle2,
  Zap,
  Shield,
  Clock
} from 'lucide-react'
import styles from './HomePage.module.css'

function HomePage() {
  const { isAuthenticated, user } = useAuthStore()
  const [stats, setStats] = useState(null)

  useEffect(() => {
    let cancelled = false
    api
      .get('/stats', { timeout: 5000 })
      .then((response) => {
        if (cancelled) return
        const stats = response.data?.stats
        // Prefer live numbers; fall back to the seed-backed figures when the
        // API is unreachable or the database has not been seeded yet.
        if (stats && (stats.designers > 0 || stats.projectsTotal > 0)) {
          setStats(stats)
        } else {
          setStats(seedStats)
        }
      })
      .catch(() => {
        if (!cancelled) setStats(seedStats)
      })
    return () => {
      cancelled = true
    }
  }, [])

  return (
    <div>
      {/* Hero Section */}
      <section className={styles.hero}>
        <div className={styles.heroBackground}></div>
        <div className={`${styles.heroContent} container`}>
          <div className={styles.heroText}>
            <h1 className={styles.heroTitle}>
              Connect with Top <span className={styles.highlight}>Architects</span> & Designers
            </h1>
            <p className={styles.heroSubtitle}>
              Find the perfect designer for your architectural project. Post requirements,
              browse portfolios, and collaborate in real-time with our instant chat.
            </p>
            <div className={styles.heroButtons}>
              {isAuthenticated ? (
                <>
                  {user?.role === 'client' && (
                    <Link to="/post-request">
                      <Button size="lg">Post Your Request</Button>
                    </Link>
                  )}
                  <Link to="/designers">
                    <Button variant="secondary" size="lg">
                      Browse Designers
                    </Button>
                  </Link>
                  <Link to="/chat/demo">
                    <Button variant="outline" size="lg">
                      <MessageCircle size={20} />
                      Try Live Chat
                    </Button>
                  </Link>
                </>
              ) : (
                <>
                  <Link to="/signup">
                    <Button size="lg">
                      Get Started Free
                      <ArrowRight size={20} />
                    </Button>
                  </Link>
                  <Link to="/designers">
                    <Button variant="secondary" size="lg">
                      Browse Designers
                    </Button>
                  </Link>
                  <Link to="/chat/demo">
                    <Button variant="outline" size="lg">
                      <MessageCircle size={20} />
                      Try Live Chat
                    </Button>
                  </Link>
                </>
              )}
            </div>
            
            <div className={styles.heroStats}>
              <div className={styles.stat}>
                <div className={styles.statNumber}>{stats ? `${stats.designers}` : '—'}</div>
                <div className={styles.statLabel}>Approved Designers</div>
              </div>
              <div className={styles.stat}>
                <div className={styles.statNumber}>{stats ? `${stats.projectsCompleted}` : '—'}</div>
                <div className={styles.statLabel}>Projects Completed</div>
              </div>
              <div className={styles.stat}>
                <div className={styles.statNumber}>
                  {stats ? `${stats.averageRating || 0} / 5` : '—'}
                </div>
                <div className={styles.statLabel}>
                  Average Rating{stats?.ratingsCount ? ` (${stats.ratingsCount} reviews)` : ''}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className={styles.features}>
        <div className="container">
          <h2 className={styles.sectionTitle}>Why ArchConnect?</h2>
          
          {/* Feature 1 - Text Left, Image Right */}
          <div className={styles.featureRow}>
            <div className={styles.featureContent}>
              <h3>Connect with Qualified Designers</h3>
              <p>
                Access a network of verified architecture students and professional designers. 
                Browse portfolios, check ratings, and find the perfect match for your project. 
                Every designer on our platform is vetted to ensure quality and professionalism.
              </p>
              <ul className={styles.featureList}>
                <li><CheckCircle2 size={20} /> Verified professionals</li>
                <li><CheckCircle2 size={20} /> Portfolio reviews</li>
                <li><CheckCircle2 size={20} /> Rating system</li>
              </ul>
            </div>
            <div className={styles.featureImageLarge}>
              <img src="https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=800&q=90" alt="Team of designers" />
            </div>
          </div>

          {/* Feature 2 - Image Left, Text Right */}
          <div className={`${styles.featureRow} ${styles.featureRowReverse}`}>
            <div className={styles.featureContent}>
              <h3>Real-Time Communication</h3>
              <p>
                Collaborate seamlessly with our built-in chat system. Discuss project details, 
                share ideas, and get instant feedback. No need for external messaging apps - 
                everything happens right here on the platform.
              </p>
              <ul className={styles.featureList}>
                <li><CheckCircle2 size={20} /> Instant messaging</li>
                <li><CheckCircle2 size={20} /> File sharing</li>
                <li><CheckCircle2 size={20} /> Project updates</li>
              </ul>
              <Link to="/chat/demo" className={styles.featureAction}>
                <Button size="md">
                  <MessageCircle size={18} />
                  Open Live Chat
                </Button>
              </Link>
            </div>
            <div className={styles.featureImageLarge}>
              <img src="https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?w=800&q=90" alt="Designer and client discussing project details" />
            </div>
          </div>

          {/* Feature 3 - Text Left, Image Right */}
          <div className={styles.featureRow}>
            <div className={styles.featureContent}>
              <h3>Secure & Simple Process</h3>
              <p>
                Post your design requirements in minutes. Our smart matching algorithm 
                recommends the best designers for your needs. Review proposals, compare 
                pricing, and start your project with confidence.
              </p>
              <ul className={styles.featureList}>
                <li><CheckCircle2 size={20} /> Easy project posting</li>
                <li><CheckCircle2 size={20} /> Smart matching</li>
                <li><CheckCircle2 size={20} /> Secure file storage</li>
              </ul>
            </div>
            <div className={styles.featureImageLarge}>
              <img src="https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=800&q=90" alt="Project management" />
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}

export default HomePage
