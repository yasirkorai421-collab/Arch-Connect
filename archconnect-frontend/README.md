# ArchConnect Frontend

A modern React-based frontend for the ArchConnect platform - Architecture Design Request & Delivery Platform.

## 📋 Project Overview

ArchConnect is a web platform that connects clients who need custom architectural designs with qualified architecture students and professional designers. This frontend provides a user-friendly interface for:

- **Clients**: Post design requests, browse designers, compare proposals, manage projects
- **Designers**: Showcase portfolios, submit proposals, deliver designs, communicate with clients
- **Admin**: Manage users, verify designers, resolve disputes (admin panel to be developed)

## 🏗️ Project Structure

```
archconnect-frontend/
├── src/
│   ├── components/        # Reusable UI components
│   │   ├── Navbar.jsx
│   │   ├── Footer.jsx
│   │   ├── Button.jsx
│   │   ├── Input.jsx
│   │   ├── Card.jsx
│   │   ├── Alert.jsx
│   │   └── PrivateRoute.jsx
│   ├── layouts/          # Layout components
│   │   ├── MainLayout.jsx
│   │   └── AuthLayout.jsx
│   ├── pages/            # Page components
│   │   ├── HomePage.jsx
│   │   ├── LoginPage.jsx
│   │   ├── SignupPage.jsx
│   │   ├── DashboardPage.jsx
│   │   ├── BrowseDesignersPage.jsx
│   │   ├── PostRequestPage.jsx
│   │   ├── DesignerProfilePage.jsx
│   │   ├── DesignerPortfolioPage.jsx
│   │   ├── ProjectDetailsPage.jsx
│   │   ├── ChatPage.jsx
│   │   └── NotFoundPage.jsx
│   ├── services/         # API service modules
│   │   ├── api.js       # Axios instance with interceptors
│   │   ├── authService.js
│   │   ├── designerService.js
│   │   ├── requestService.js
│   │   ├── projectService.js
│   │   ├── ratingService.js
│   │   └── chatService.js (Socket.io)
│   ├── store/           # Zustand state management
│   │   ├── authStore.js
│   │   └── projectStore.js
│   ├── App.jsx          # Main app component with routing
│   ├── main.jsx         # Entry point
│   └── index.css        # Global styles
├── index.html           # HTML template
├── vite.config.js       # Vite configuration
├── package.json         # Dependencies and scripts
└── .env.example         # Environment variables template
```

## 🚀 Getting Started

### Prerequisites

- Node.js (v14 or higher)
- npm or yarn package manager

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd archconnect-frontend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment variables**
   ```bash
   cp .env.example .env
   ```
   Update `.env` with your backend API URLs

4. **Start development server**
   ```bash
   npm run dev
   ```
   The app will open at `http://localhost:3000`

## 📦 Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build locally
- `npm run lint` - Run ESLint

## 🔌 API Integration

The frontend communicates with the backend via RESTful APIs. All API calls are centralized in the `services/` directory:

### Authentication Service
- `register()` - Create new account
- `login()` - Login user
- `logout()` - Logout user
- `getCurrentUser()` - Fetch current user
- `updateProfile()` - Update user profile

### Designer Service
- `getAllDesigners()` - Get list of designers with filters
- `getDesignerById()` - Get specific designer profile
- `getPortfolio()` - Get designer's portfolio items
- `updateProfile()` - Update designer profile
- `uploadPortfolioItem()` - Upload new portfolio item
- `deletePortfolioItem()` - Delete portfolio item

### Request Service
- `createRequest()` - Create new design request
- `getAllRequests()` - Get all requests with filters
- `getRequestById()` - Get specific request
- `updateRequest()` - Update request details
- `deleteRequest()` - Delete request

### Project Service
- `getUserProjects()` - Get user's projects
- `getProjectById()` - Get specific project
- `submitProposal()` - Submit proposal for request
- `getProposals()` - Get proposals for request
- `hireDesigner()` - Accept proposal and hire designer
- `uploadDesignFiles()` - Upload design files
- `requestRevision()` - Request design revision
- `completeProject()` - Mark project as complete

### Rating Service
- `submitRating()` - Submit rating after project completion
- `getUserRatings()` - Get user's ratings
- `getAverageRating()` - Get average rating for user

### Chat Service
- Real-time messaging via Socket.io
- Room-based communication for each project

## 🎨 Styling

The project uses CSS Modules for component-scoped styling and global CSS variables for consistent theming:

- **Color Scheme**: Blue-purple gradient theme
- **Responsive Design**: Mobile-first approach with breakpoints
- **Utility Classes**: Global utility classes for common patterns

### CSS Variables
```css
--primary-color: #2563eb
--secondary-color: #1e40af
--success-color: #16a34a
--danger-color: #dc2626
--border-radius: 8px
```

## 🔐 Authentication

- JWT-based authentication
- Token stored in localStorage
- Automatic token inclusion in API requests
- Auto-logout on token expiration (401 response)
- Protected routes with PrivateRoute component

## 📊 State Management

Using Zustand for lightweight state management:

- **authStore**: User authentication state
- **projectStore**: User projects state

## 🔄 Real-Time Features

Socket.io integration for:
- Real-time chat between clients and designers
- Message delivery notifications
- Typing indicators (can be extended)
- Project status updates (can be extended)

## 🎯 Key Features Implemented

✅ User Registration & Login
✅ Role-based Access (Client, Designer)
✅ Design Request Posting
✅ Designer Browsing & Search
✅ Designer Profiles & Portfolios
✅ Project Management Dashboard
✅ Real-time Chat
✅ Proposal System
✅ File Upload & Download
✅ Rating & Review System
✅ Responsive Design
✅ Error Handling & User Feedback

## 🛠️ Future Improvements

- [ ] Admin Dashboard
- [ ] Designer Verification System
- [ ] Payment Integration
- [ ] Video Call Feature
- [ ] Advanced Search & Filters
- [ ] Project Timeline & Milestones
- [ ] Email Notifications
- [ ] User Profile Customization
- [ ] Design Request Templates
- [ ] Analytics Dashboard

## 📝 Development Notes

### Common Patterns

**Form Handling**
- Controlled components with state
- Validation before submission
- Error display inline
- Loading states for async operations

**API Calls**
- Centralized in services
- Error handling with user feedback
- Loading states management
- Token refresh on expiry

**Component Organization**
- Pages for routes
- Components for reusable UI
- Layouts for page structure
- Services for API communication

## 🐛 Troubleshooting

### API Connection Issues
- Verify backend server is running on correct port
- Check `.env` file for correct API URL
- Clear browser cache and localStorage
- Check browser console for CORS errors

### Authentication Issues
- Ensure token is stored in localStorage after login
- Check token expiry
- Verify JWT secret matches between frontend and backend

### Real-Time Chat Not Working
- Verify Socket.io server is running
- Check WebSocket connection in browser console
- Ensure room ID matches between client and server

## 📄 License

This project is part of the DSA course work. All rights reserved.

## 👥 Contributing

This is a course project. Contact the development team for contributions.

---

**Built with React, Vite, and Modern Web Technologies**
