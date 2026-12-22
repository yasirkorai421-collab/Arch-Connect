import { Link, Outlet } from 'react-router-dom'
import { ArrowLeft, Moon, Sun } from 'lucide-react'
import { useThemeStore } from '../store/themeStore'
import styles from './AuthLayout.module.css'

function AuthLayout() {
  const { theme, toggleTheme } = useThemeStore()

  return (
    <div className={styles.layout}>
      <div className={styles.topBar}>
        <Link to="/" className={styles.backHome}>
          <ArrowLeft size={16} />
          <span>Back to Home</span>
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
      </div>
      <Outlet />
    </div>
  )
}

export default AuthLayout
