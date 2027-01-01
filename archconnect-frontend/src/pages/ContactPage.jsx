import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Mail, HelpCircle } from 'lucide-react'
import PageHero from '../components/PageHero'
import styles from './InfoPages.module.css'

// Replace with your team's real address
const SUPPORT_EMAIL = 'support@example.com'

function ContactPage() {
  const [form, setForm] = useState({ name: '', subject: '', message: '' })

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const handleSubmit = (e) => {
    e.preventDefault()
    const body = `${form.message}\n\nFrom: ${form.name}`
    window.location.href = `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(
      form.subject
    )}&body=${encodeURIComponent(body)}`
  }

  return (
    <div className={styles.wrap}>
      <PageHero title="Contact us" subtitle="Tell us what you need and your email app will open with the message ready." />
      <div className={styles.body}>
        <div className={styles.grid}>
          <form className={`${styles.card} ${styles.form}`} onSubmit={handleSubmit}>
            <label>
              Name
              <input name="name" value={form.name} onChange={handleChange} required />
            </label>
            <label>
              Subject
              <input name="subject" value={form.subject} onChange={handleChange} required />
            </label>
            <label>
              Message
              <textarea name="message" rows="6" value={form.message} onChange={handleChange} required />
            </label>
            <button type="submit" className={styles.primary}>Open email</button>
          </form>
          <aside className={styles.card}>
            <span className={styles.icon}><Mail size={24} /></span>
            <h2>Email us directly</h2>
            <p><a href={`mailto:${SUPPORT_EMAIL}`} className={styles.secondary} style={{ border: 0, padding: 0 }}>{SUPPORT_EMAIL}</a></p>
            <br />
            <span className={styles.icon}><HelpCircle size={24} /></span>
            <h2>Quick answers</h2>
            <p>Check the <Link to="/faq">FAQ</Link> first.</p>
          </aside>
        </div>
      </div>
    </div>
  )
}

export default ContactPage
