import { Link } from 'react-router-dom'
import PageHero from '../components/PageHero'
import styles from './InfoPages.module.css'

const terms = [
  ['Course project', 'ArchConnect is a student course project. It is not a commercial service.'],
  ['Your account', 'Give accurate details and keep your password private.'],
  ['Your content', 'Upload only designs and files that you made or have permission to share.'],
  ['Conduct', 'Communicate respectfully. Do not post misleading, harmful or unlawful content.'],
  ['Projects', 'Clients and designers should agree on scope, deadlines and revisions before starting.'],
]

function TermsPage() {
  return (
    <div className={styles.wrap}>
      <PageHero title="Terms of use" subtitle="The ground rules for using ArchConnect." />
      <div className={styles.body}>
        <div className={styles.grid}>
          {terms.map(([title, text]) => (
            <section key={title} className={styles.card}>
              <h2>{title}</h2>
              <p>{text}</p>
            </section>
          ))}
          <section className={styles.card}>
            <h2>Questions</h2>
            <p><Link to="/contact">Contact us</Link>.</p>
          </section>
        </div>
      </div>
    </div>
  )
}

export default TermsPage
