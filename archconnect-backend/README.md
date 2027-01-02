# ArchConnect Backend API

Complete Node.js/Express backend for the ArchConnect architecture marketplace platform.

## Features

- ✅ User authentication (JWT)
- ✅ Role-based authorization (Client, Designer, Admin)
- ✅ Project management
- ✅ Request & Proposal system
- ✅ Real-time chat (Socket.io)
- ✅ Rating & Review system
- ✅ Designer portfolios
- ✅ File uploads
- ✅ MongoDB database

## Prerequisites

- Node.js 14+
- MongoDB installed and running locally or MongoDB Atlas account

## Installation

1. Install dependencies:
```bash
npm install
```

2. Create `.env` file (see `.env.example`):
```bash
cp .env.example .env
```

3. Update `.env` with your values:
```
MONGODB_URI=mongodb://localhost:27017/archconnect
JWT_SECRET=your-secret-key
PORT=5000
```

4. Start MongoDB (if running locally):
```bash
mongod
```

5. Start the development server:
```bash
npm run dev
```

The server will run on `http://localhost:5000`

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user
- `POST /api/auth/logout` - Logout user

### Users
- `GET /api/users/:id` - Get user profile
- `PUT /api/users/:id` - Update user profile
- `DELETE /api/users/:id` - Delete user account

### Designers
- `GET /api/designers` - Get all designers
- `GET /api/designers/:id` - Get single designer
- `PUT /api/designers/:id` - Update designer profile
- `POST /api/designers/:id/portfolio` - Add portfolio item
- `DELETE /api/designers/:id/portfolio/:portfolioId` - Delete portfolio item

### Requests
- `POST /api/requests` - Create new request (Client only)
- `GET /api/requests` - Get all requests
- `GET /api/requests/:id` - Get single request
- `PUT /api/requests/:id` - Update request (Owner only)
- `DELETE /api/requests/:id` - Delete request (Owner only)
- `POST /api/requests/:id/proposals` - Submit proposal (Designer only)
- `PUT /api/requests/:id/proposals/:proposalId/accept` - Accept proposal (Client only)

### Projects
- `GET /api/projects` - Get user's projects
- `GET /api/projects/:id` - Get single project
- `PUT /api/projects/:id` - Update project
- `PUT /api/projects/:id/complete` - Complete project (Client only)
- `POST /api/projects/:id/milestones` - Add milestone (Designer only)
- `PUT /api/projects/:id/milestones/:milestoneId` - Update milestone
- `POST /api/projects/:id/files` - Add file to project

### Chat
- `GET /api/chat/:projectId` - Get messages for project
- `POST /api/chat/:projectId` - Send message
- `PUT /api/chat/:projectId/read` - Mark messages as read
- `GET /api/chat/unread` - Get unread message count

### Ratings
- `POST /api/ratings` - Create rating
- `GET /api/ratings/user/:userId` - Get user ratings
- `GET /api/ratings/project/:projectId` - Get project ratings
- `PUT /api/ratings/:id` - Update rating
- `DELETE /api/ratings/:id` - Delete rating

## Database Models

- **User** - User accounts (clients, designers, admins)
- **Request** - Project requests from clients
- **Project** - Active projects between clients and designers
- **Message** - Chat messages for projects
- **Rating** - Ratings and reviews for completed projects

## Tech Stack

- **Express.js** - Web framework
- **MongoDB & Mongoose** - Database
- **Socket.io** - Real-time chat
- **JWT** - Authentication
- **bcryptjs** - Password hashing
- **express-validator** - Input validation
- **helmet** - Security headers
- **cors** - Cross-origin resource sharing
- **morgan** - HTTP logging

## Project Structure

```
archconnect-backend/
├── config/
│   └── db.js              # Database connection
├── controllers/
│   ├── authController.js
│   ├── userController.js
│   ├── designerController.js
│   ├── requestController.js
│   ├── projectController.js
│   ├── chatController.js
│   └── ratingController.js
├── middleware/
│   ├── auth.js            # Authentication & authorization
│   ├── errorHandler.js    # Error handling
│   └── validate.js        # Validation middleware
├── models/
│   ├── User.js
│   ├── Request.js
│   ├── Project.js
│   ├── Message.js
│   └── Rating.js
├── routes/
│   ├── authRoutes.js
│   ├── userRoutes.js
│   ├── designerRoutes.js
│   ├── requestRoutes.js
│   ├── projectRoutes.js
│   ├── chatRoutes.js
│   └── ratingRoutes.js
├── .env
├── .gitignore
├── package.json
├── README.md
└── server.js
```

## Socket.io Events

### Client → Server
- `join-project` - Join a project room
- `leave-project` - Leave a project room
- `send-message` - Send a message
- `typing` - User is typing
- `stop-typing` - User stopped typing

### Server → Client
- `receive-message` - Receive a message
- `user-typing` - Another user is typing
- `user-stopped-typing` - Another user stopped typing

## License

MIT
