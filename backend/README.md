# Online Examination System - Backend

Node.js/Express backend for the Online Examination System with MongoDB.

## Project Structure

```
backend/
├── src/
│   ├── index.js                 # Main application entry point
│   ├── config/
│   │   ├── database.js          # MongoDB connection
│   │   └── redis.js             # Redis client configuration
│   ├── middleware/
│   │   ├── auth.js              # JWT authentication & authorization
│   │   ├── errorHandler.js      # Global error handling
│   │   └── logger.js            # Request logging
│   ├── models/
│   │   ├── User.js              # User schema
│   │   ├── Exam.js              # Exam schema
│   │   ├── Question.js          # Question schema
│   │   ├── Attempt.js           # Attempt schema
│   │   ├── Response.js          # Response schema
│   │   ├── ExamQuestion.js      # Exam-Question junction schema
│   │   └── AuditLog.js          # Audit log schema
│   ├── routes/
│   │   ├── auth.js              # Authentication endpoints
│   │   ├── users.js             # User management
│   │   ├── exams.js             # Exam CRUD operations
│   │   ├── questions.js         # Question bank management
│   │   ├── attempts.js          # Student attempt flow
│   │   └── reports.js           # Reports & analytics
│   ├── services/
│   │   └── gradingService.js    # Auto-grading engine
│   ├── websocket/
│   │   └── handlers.js          # WebSocket event handlers
│   └── db/
│       └── migrate.js           # Database migration runner
├── .env.example                 # Environment variables template
├── package.json                 # Dependencies
└── README.md
```

## Features

- **Database**: MongoDB with Mongoose ODM
- **Authentication**: JWT-based login/register with refresh tokens
- **Role-Based Access Control**: Admin, Teacher, Student, Proctor roles
- **Exam Management**: Create, edit, delete exams with time limits
- **Question Bank**: Manage MCQ, True/False, and other question types
- **Student Attempts**: Start, autosave, submit exam attempts with server-enforced timers
- **Auto-Grading**: Support for automated scoring on MCQ and T/F
- **Reporting**: Export results to CSV, view per-student performance
- **WebSocket Support**: Real-time heartbeat, visibility detection, proctoring flags
- **Redis Caching**: Autosave buffering, session management
- **Audit Logging**: Track user actions and system events

## Installation

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Configure environment variables**
   ```bash
   cp .env.example .env
   # Edit .env with your database and Redis credentials
   ```

3. **Set up database**
   ```bash
   npm run migrate
   ```

4. **Start the server**
   ```bash
   npm run dev    # Development with auto-reload
   npm start      # Production
   ```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `POST /api/auth/refresh` - Refresh access token

### Users
- `GET /api/users/:id` - Get user profile
- `PUT /api/users/:id` - Update user profile
- `GET /api/users` - List users (admin only)

### Exams
- `POST /api/exams` - Create exam (teacher)
- `GET /api/exams` - List exams
- `GET /api/exams/:id` - Get exam details
- `PUT /api/exams/:id` - Edit exam (teacher)
- `DELETE /api/exams/:id` - Delete exam (teacher)

### Questions
- `POST /api/questions` - Create question (teacher)
- `GET /api/questions` - List question bank (teacher)
- `GET /api/questions/:id` - Get question details

### Attempts
- `POST /api/exams/:id/attempts` - Start attempt
- `GET /api/attempts/:id/question?page=1` - Fetch question
- `POST /api/attempts/:id/response` - Submit answer
- `POST /api/attempts/:id/submit` - Finalize attempt
- `GET /api/attempts/:id/result` - Get graded result

### Reports
- `GET /api/exams/:id/results` - Get exam results (teacher)
- `GET /api/reports/exam/:id/export?format=csv` - Export results

## Environment Variables

```
NODE_ENV=development
PORT=3000
MONGODB_URI=mongodb://localhost:27017/online_exam_system
REDIS_HOST=localhost
REDIS_PORT=6379
JWT_SECRET=your_jwt_secret_key_change_in_production
JWT_EXPIRE=24h
JWT_REFRESH_EXPIRE=7d
CORS_ORIGIN=http://localhost:3001
LOG_LEVEL=debug
```

## Requirements

- Node.js >= 18.0.0
- MongoDB >= 4.4
- Redis >= 6.0

## Development

- Run tests: `npm test`
- Lint code: `npm run lint`
- View logs: `logs/combined.log`

## Deployment

1. Set `NODE_ENV=production`
2. Use a process manager like PM2 or systemd
3. Set up MongoDB (Atlas or self-hosted) and Redis (managed service or Docker)
4. Configure SSL/TLS for HTTPS
5. Set strong `JWT_SECRET`
6. Use environment variables for sensitive data

## Architecture

- **Stateless API servers** with horizontal scaling support
- **MongoDB** for flexible document storage with built-in replication
- **Redis** for caching, sessions, and autosave buffering
- **WebSocket** (Socket.IO) for real-time communication
- **Background workers** via Bull queue for grading tasks
- **Mongoose** for data validation and ORM

## Database Models

### User
- `_id`: ObjectId (Primary)
- `name`: String
- `email`: String (Unique)
- `password`: String (hashed)
- `role`: String (student|teacher|admin)
- `createdAt`, `updatedAt`: Date

### Exam
- `_id`: ObjectId (Primary)
- `teacherId`: ObjectId (Ref: User)
- `title`, `description`: String
- `timeLimitSeconds`: Number
- `startTime`, `endTime`: Date
- `settings`: Mixed

### Question
- `_id`: ObjectId (Primary)
- `teacherId`: ObjectId (Ref: User)
- `type`: String (mcq|true_false|short_answer|numeric|essay)
- `stem`: String
- `options`: Array
- `maxScore`: Number
- `metadata`: Mixed

### Attempt
- `_id`: ObjectId (Primary)
- `examId`: ObjectId (Ref: Exam)
- `studentId`: ObjectId (Ref: User)
- `startedAt`, `expiresAt`: Date
- `submittedAt`: Date (nullable)
- `score`: Number (nullable)
- `status`: String (in_progress|submitted|graded)

### Response
- `_id`: ObjectId (Primary)
- `attemptId`: ObjectId (Ref: Attempt)
- `questionId`: ObjectId (Ref: Question)
- `response`: Mixed

### ExamQuestion
- `_id`: ObjectId (Primary)
- `examId`: ObjectId (Ref: Exam)
- `questionId`: ObjectId (Ref: Question)
- `order`: Number

### AuditLog
- `_id`: ObjectId (Primary)
- `userId`: ObjectId (Ref: User)
- `action`: String
- `resourceType`, `resourceId`: String/ObjectId
- `details`: Mixed
- `createdAt`: Date

## Security

- JWT token-based authentication
- Bcrypt password hashing
- CORS protection
- Helmet.js security headers
- Rate limiting ready
- Mongoose schema validation
- OWASP compliance

---

**Built for the Online Examination System MVP with MongoDB**
