import { Link } from 'react-router-dom'
import { Home, PenTool } from 'lucide-react'
import PageHero from '../components/PageHero'
import styles from './InfoPages.module.css'

const roles = [
  { Icon: Home, title: 'For clients', steps: ['Post a design request', 'Browse profiles and portfolios', 'Compare proposals and hire', 'Follow the project to delivery'] },
  { Icon: PenTool, title: 'For designers', steps: ['Build your portfolio', 'Send proposals', 'Chat with your client', 'Deliver the design'] },
]

function AboutPage() {
  return (
    <div className={styles.wrap}>
      <PageHero title="About ArchConnect" subtitle="We connect clients who need custom designs with architecture students and professional designers." />
      <div className={styles.body}>
        <div className={styles.grid}>
          {roles.map(({ Icon, title, steps }) => (
            <section key={title} className={styles.card}>
              <span className={styles.icon}><Icon size={24} /></span>
              <h2>{title}</h2>
              <ol className={styles.steps}>
                {steps.map((step) => <li key={step}>{step}</li>)}
              </ol>
            </section>
          ))}
        </div>
        <section className={`${styles.card} ${styles.cta}`}>
          <h2>Ready to start your project?</h2>
          <div className={styles.actions}>
            <Link to="/signup" className={styles.primary}>Create an account</Link>
            <Link to="/designers" className={styles.secondary}>Find designers</Link>
          </div>
        </section>
      </div>
    </div>
  )
}

export default AboutPage
