import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import { useAuthStore } from './store/authStore'
import { useThemeStore } from './store/themeStore'
import { useEffect } from 'react'

// Layouts
import MainLayout from './layouts/MainLayout'
import AuthLayout from './layouts/AuthLayout'

// Pages
import HomePage from './pages/HomePage'
import LoginPage from './pages/LoginPage'
import SignupPage from './pages/SignupPage'
import DashboardPage from './pages/DashboardPage'
import DesignerProfilePage from './pages/DesignerProfilePage'
import DesignerPortfolioPage from './pages/DesignerPortfolioPage'
import PostRequestPage from './pages/PostRequestPage'
import BrowseDesignersPage from './pages/BrowseDesignersPage'
import ProjectDetailsPage from './pages/ProjectDetailsPage'
import ChatPage from './pages/ChatPage'
import NotFoundPage from './pages/NotFoundPage'
import AboutPage from './pages/AboutPage'
import ContactPage from './pages/ContactPage'
import FaqPage from './pages/FaqPage'
import TermsPage from './pages/TermsPage'

// Utility Components
import PrivateRoute from './components/PrivateRoute'

function App() {
  const { checkAuth } = useAuthStore()
  const { initTheme } = useThemeStore()

  useEffect(() => {
    initTheme()
    // Check if user is already logged in
    checkAuth()
  }, [checkAuth, initTheme])

  return (
    <Router>
      <Routes>
        {/* Public Routes */}
        <Route element={<AuthLayout />}>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/signup" element={<SignupPage />} />
        </Route>

        {/* Main Routes */}
        <Route element={<MainLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/designers" element={<BrowseDesignersPage />} />
          <Route path="/chat/demo" element={<ChatPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/faq" element={<FaqPage />} />
          <Route path="/terms" element={<TermsPage />} />

          {/* Protected Routes */}
          <Route element={<PrivateRoute />}>
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/post-request" element={<PostRequestPage />} />
            <Route path="/designer/:id" element={<DesignerProfilePage />} />
            <Route path="/designer/:id/portfolio" element={<DesignerPortfolioPage />} />
            <Route path="/project/:id" element={<ProjectDetailsPage />} />
            <Route path="/chat/:projectId" element={<ChatPage />} />
          </Route>
        </Route>

        {/* 404 Route */}
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Router>
  )
}

export default App
