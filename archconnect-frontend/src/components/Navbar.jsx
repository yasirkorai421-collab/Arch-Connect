import { Link, useNavigate } from 'react-router-dom'
import { useAuthStore } from '../store/authStore'
import { useThemeStore } from '../store/themeStore'
import { useState } from 'react'
import { authService } from '../services/authService'
import { MessageCircle, Moon, Sun, Menu, X } from 'lucide-react'
import styles from './Navbar.module.css'

function Navbar() {
  const { isAuthenticated, user, logout } = useAuthStore()
  const { theme, toggleTheme } = useThemeStore()
  const navigate = useNavigate()
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)

  const handleLogout = () => {
    setIsMenuOpen(false)
    setIsMobileMenuOpen(false)
    authService.logout()
    logout()
    navigate('/')
  }

  const closeMobileMenu = () => {
    setIsMobileMenuOpen(false)
  }

  return (
    <nav className={styles.navbar}>
      <div className={`${styles.container} container`}>
        {/* Logo */}
        <Link to="/" className={styles.logo} onClick={closeMobileMenu}>
          <span className={styles.logoText}>ArchConnect</span>
        </Link>

        {/* Mobile Menu Button */}
        <button
          className={styles.mobileMenuBtn}
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          aria-label="Toggle menu"
        >
          {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>

        {/* Desktop Menu */}
        <div className={styles.menu}>
          <Link to="/" className={styles.link}>
            Home
          </Link>
          <Link to="/designers" className={styles.link}>
            Find Designers
          </Link>
          <Link to="/chat/demo" className={`${styles.link} ${styles.chatLink}`}>
            <MessageCircle size={16} />
            Live Chat
          </Link>

          <button
            type="button"
            className={styles.themeToggle}
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
          </button>

          {isAuthenticated ? (
            <>
              <Link to="/dashboard" className={styles.link}>
                Dashboard
              </Link>
              {user?.role === 'client' && (
                <Link to="/post-request" className={styles.link}>
                  Post Request
                </Link>
              )}
              <div className={styles.userMenu}>
                <button className={styles.userBtn} onClick={() => setIsMenuOpen(!isMenuOpen)}>
                  {user?.name}
                </button>
                {isMenuOpen && (
                  <div className={styles.dropdown}>
                    <Link
                      to="/dashboard"
                      className={styles.dropdownItem}
                      onClick={() => setIsMenuOpen(false)}
                    >
                      Profile
                    </Link>
                    <button onClick={handleLogout} className={styles.logoutBtn}>
                      Logout
                    </button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <>
              <Link to="/login" className={`${styles.link} ${styles.button}`}>
                Login
              </Link>
              <Link to="/signup" className={`${styles.link} ${styles.buttonPrimary}`}>
                Sign Up
              </Link>
            </>
          )}
        </div>
      </div>

      {/* Mobile Menu */}
      <div className={`${styles.mobileMenu} ${isMobileMenuOpen ? styles.open : ''}`}>
        <div className={styles.mobileMenuLinks}>
          <Link to="/" className={styles.link} onClick={closeMobileMenu}>
            Home
          </Link>
          <Link to="/designers" className={styles.link} onClick={closeMobileMenu}>
            Find Designers
          </Link>
          <Link to="/chat/demo" className={styles.link} onClick={closeMobileMenu}>
            <MessageCircle size={16} />
            Live Chat
          </Link>
          {isAuthenticated && (
            <>
              <Link to="/dashboard" className={styles.link} onClick={closeMobileMenu}>
                Dashboard
              </Link>
              {user?.role === 'client' && (
                <Link to="/post-request" className={styles.link} onClick={closeMobileMenu}>
                  Post Request
                </Link>
              )}
            </>
          )}
        </div>

        <div className={styles.mobileButtons}>
          <button
            type="button"
            className={styles.button}
            onClick={toggleTheme}
          >
            {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
            {theme === 'dark' ? ' Light Mode' : ' Dark Mode'}
          </button>

          {isAuthenticated ? (
            <button onClick={handleLogout} className={styles.button}>
              Logout
            </button>
          ) : (
            <>
              <Link to="/login" className={styles.button} onClick={closeMobileMenu}>
                Login
              </Link>
              <Link to="/signup" className={styles.buttonPrimary} onClick={closeMobileMenu}>
                Sign Up
              </Link>
            </>
          )}
        </div>
      </div>
    </nav>
  )
}

export default Navbar
