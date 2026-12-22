import { Link } from 'react-router-dom'
import styles from './Footer.module.css'

function Footer() {
  const currentYear = new Date().getFullYear()

  return (
    <footer className={styles.footer}>
      <div className={`${styles.container} container`}>
        <div className={styles.content}>
          <div className={styles.section}>
            <h4>About ArchConnect</h4>
            <p>
              Connecting clients with architecture students and professional designers
              for custom design solutions.
            </p>
          </div>

          <div className={styles.section}>
            <h4>Quick Links</h4>
            <ul>
              <li>
                <Link to="/">Home</Link>
              </li>
              <li>
                <Link to="/designers">Find Designers</Link>
              </li>
              <li>
                <Link to="/chat/demo">Live Chat</Link>
              </li>
              <li>
                <Link to="/about">About</Link>
              </li>
              <li>
                <Link to="/contact">Contact</Link>
              </li>
            </ul>
          </div>

          <div className={styles.section}>
            <h4>For Clients</h4>
            <ul>
              <li>
                <Link to="/post-request">Post a Request</Link>
              </li>
              <li>
                <Link to="/designers">Browse Designers</Link>
              </li>
              <li>
                <Link to="/faq">FAQ</Link>
              </li>
            </ul>
          </div>

          <div className={styles.section}>
            <h4>For Designers</h4>
            <ul>
              <li>
                <Link to="/signup">Join as Designer</Link>
              </li>
              <li>
                <Link to="/designers">Browse Requests</Link>
              </li>
              <li>
                <Link to="/terms">Terms</Link>
              </li>
            </ul>
          </div>
        </div>

        <div className={styles.bottom}>
          <p>&copy; {currentYear} ArchConnect. All rights reserved.</p>
        </div>
      </div>
    </footer>
  )
}

export default Footer
