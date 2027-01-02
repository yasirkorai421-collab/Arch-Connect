import { Link } from 'react-router-dom'
import PageHero from '../components/PageHero'
import styles from './InfoPages.module.css'

const faqs = [
  ['How do I post a design request?', 'Sign up as a client, log in and choose Post Request. Describe your project and submit it.'],
  ['How do I choose a designer?', 'Open Find Designers, then look through profiles and portfolios.'],
  ['Can I join as a designer?', 'Yes. Create an account and select the designer role.'],
  ['How do I talk to my designer?', 'Each project has its own chat. Live Chat in the menu opens a demo.'],
  ['Does ArchConnect handle payments?', 'Not yet. Payment integration is planned for a future version.'],
]

function FaqPage() {
  return (
    <div className={styles.wrap}>
      <PageHero title="Frequently asked questions" subtitle="Quick answers for clients and designers." />
      <div className={styles.body}>
        {faqs.map(([question, answer]) => (
          <details key={question} className={styles.item}>
            <summary>{question}</summary>
            <p>{answer}</p>
          </details>
        ))}
        <section className={`${styles.card} ${styles.cta}`}>
          <h2>Still have a question?</h2>
          <div className={styles.actions}>
            <Link to="/contact" className={styles.primary}>Contact us</Link>
          </div>
        </section>
      </div>
    </div>
  )
}

export default FaqPage
