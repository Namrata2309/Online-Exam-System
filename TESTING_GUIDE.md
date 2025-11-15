# Testing Guide - Online Examination System Backend

## Prerequisites

Before running the backend, ensure you have the following services running:

### 1. MongoDB
```bash
# Option 1: Local MongoDB installation
mongod

# Option 2: Using Docker
docker run -d -p 27017:27017 --name mongodb mongo:latest
```

### 2. Redis
```bash
# Option 1: Local Redis installation
redis-server

# Option 2: Using Docker
docker run -d -p 6379:6379 --name redis redis:latest
```

## Starting the Backend

```bash
cd backend
npm run dev
```

You should see:
```
✓ Server running on port 3000
✓ Environment: development
✓ MongoDB connected
✓ Redis connected
```

## Testing Flow in Postman

### Step 1: Register a Student
**Request**: `POST {{base_url}}/api/auth/register`

**Body**:
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "role": "student"
}
```

**Save from response**:
- `user_id` → Copy `_id` value to environment

---

### Step 2: Register a Teacher
**Request**: `POST {{base_url}}/api/auth/register`

**Body**:
```json
{
  "name": "Jane Smith",
  "email": "jane.teacher@example.com",
  "password": "teacherpass123",
  "role": "teacher"
}
```

**Save from response**:
- Teacher `_id` (for reference)

---

### Step 3: Login as Student
**Request**: `POST {{base_url}}/api/auth/login`

**Body**:
```json
{
  "email": "john@example.com",
  "password": "password123"
}
```

**Save from response**:
- `access_token` → Copy to environment
- `refresh_token` → Copy to environment
- Verify `user_id` matches

---

### Step 4: Login as Teacher (New Tab/Window)
**Request**: `POST {{base_url}}/api/auth/login`

**Body**:
```json
{
  "email": "jane.teacher@example.com",
  "password": "teacherpass123"
}
```

**Save from response**:
- Teacher `access_token` → Use for exam creation

---

### Step 5: Create Exam (As Teacher)
**Request**: `POST {{base_url}}/api/exams`

**Headers**: Set Authorization with teacher's access_token

**Body**:
```json
{
  "title": "Mathematics Final Exam",
  "description": "Comprehensive exam covering all topics",
  "time_limit_seconds": 3600,
  "start_time": "2025-11-16T10:00:00Z",
  "end_time": "2025-11-16T12:00:00Z",
  "settings": {
    "shuffle_questions": true,
    "shuffle_options": true
  }
}
```

**Save from response**:
- `exam_id` → Copy `_id` to environment

---

### Step 6: Create Questions (As Teacher)
**Request**: `POST {{base_url}}/api/questions`

**Headers**: Set Authorization with teacher's access_token

**Create MCQ Question - Body 1**:
```json
{
  "type": "mcq",
  "stem": "What is 2+2?",
  "options": [
    {"id": "A", "text": "3", "is_correct": false},
    {"id": "B", "text": "4", "is_correct": true},
    {"id": "C", "text": "5", "is_correct": false},
    {"id": "D", "text": "6", "is_correct": false}
  ],
  "max_score": 1,
  "metadata": {"difficulty": "easy"},
  "exam_id": "{{exam_id}}"
}
```

**Create True/False Question - Body 2**:
```json
{
  "type": "true_false",
  "stem": "The Earth is round.",
  "options": [
    {"id": "true", "text": "True", "is_correct": true},
    {"id": "false", "text": "False", "is_correct": false}
  ],
  "max_score": 1,
  "metadata": {"difficulty": "easy"},
  "exam_id": "{{exam_id}}"
}
```

**Save question IDs** from responses for reference

---

### Step 7: Start Exam Attempt (As Student)
**Request**: `POST {{base_url}}/api/exams/{{exam_id}}/attempts`

**Headers**: Set Authorization with student's access_token

**Body**: `{}`

**Save from response**:
- `attempt_id` → Copy to environment
- `attempt_token` → Save for reference

---

### Step 8: Fetch Question (As Student)
**Request**: `GET {{base_url}}/api/attempts/{{attempt_id}}/question?page=1`

**Headers**: Set Authorization with student's access_token

**Response**: Returns first question

---

### Step 9: Submit Response (As Student)
**Request**: `POST {{base_url}}/api/attempts/{{attempt_id}}/response`

**Headers**: Set Authorization with student's access_token

**Body** (for MCQ):
```json
{
  "question_id": "{{question_id}}",
  "response": {
    "selected": "B"
  }
}
```

**Response**: `{"saved": true}`

---

### Step 10: Submit Another Response (Page 2)
**Request**: Get next question first with `page=2`

Then submit response to second question similarly

---

### Step 11: Finalize Exam Attempt (As Student)
**Request**: `POST {{base_url}}/api/attempts/{{attempt_id}}/submit`

**Headers**: Set Authorization with student's access_token

**Body**: `{}`

**Response**: `{"status": "submitted", "grading_status": "pending"}`

---

### Step 12: Get Attempt Result (As Student)
**Request**: `GET {{base_url}}/api/attempts/{{attempt_id}}/result`

**Headers**: Set Authorization with student's access_token

**Response**: Shows final score and status

---

### Step 13: Get Exam Results (As Teacher)
**Request**: `GET {{base_url}}/api/exams/{{exam_id}}/results`

**Headers**: Set Authorization with teacher's access_token

**Response**: List of all attempts for this exam

---

### Step 14: Export Results as CSV (As Teacher)
**Request**: `GET {{base_url}}/api/reports/exam/{{exam_id}}/export?format=csv`

**Headers**: Set Authorization with teacher's access_token

**Response**: CSV file with results

---

## Quick Checklist

- [ ] MongoDB running on `localhost:27017`
- [ ] Redis running on `localhost:6379`
- [ ] Backend started with `npm run dev`
- [ ] Postman collection imported
- [ ] Environment variables set in Postman
- [ ] Health check passes: `GET /health`
- [ ] Register student ✓
- [ ] Register teacher ✓
- [ ] Login as student ✓
- [ ] Login as teacher ✓
- [ ] Create exam ✓
- [ ] Create questions ✓
- [ ] Start attempt ✓
- [ ] Fetch questions ✓
- [ ] Submit responses ✓
- [ ] Submit attempt ✓
- [ ] Get results ✓
- [ ] Teacher views results ✓
- [ ] Export CSV ✓

## Troubleshooting

### MongoDB Connection Error
```
Error: connect ECONNREFUSED 127.0.0.1:27017
```
**Solution**: Start MongoDB service
```bash
mongod
```

### Redis Connection Error
```
Error: Error: connect ECONNREFUSED 127.0.0.1:6379
```
**Solution**: Start Redis service
```bash
redis-server
```

### Port 3000 Already in Use
```bash
# Find and kill process on port 3000 (Windows)
netstat -ano | findstr :3000
taskkill /PID <PID> /F
```

### JWT Token Expired
Generate new token by logging in again

---

## API Response Examples

### Successful Registration
```json
{
  "user": {
    "_id": "507f1f77bcf86cd799439011",
    "name": "John Doe",
    "email": "john@example.com",
    "role": "student"
  }
}
```

### Successful Login
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "refresh_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "507f1f77bcf86cd799439011",
    "name": "John Doe",
    "email": "john@example.com",
    "role": "student"
  }
}
```

### Exam Created
```json
{
  "id": "507f1f77bcf86cd799439012",
  "title": "Mathematics Final Exam",
  "timeLimitSeconds": 3600,
  "startTime": "2025-11-16T10:00:00Z",
  "endTime": "2025-11-16T12:00:00Z",
  "createdAt": "2025-11-15T12:00:00Z"
}
```

### Attempt Started
```json
{
  "attempt_id": "507f1f77bcf86cd799439013",
  "attempt_token": "8f7d6c5b-4a3b-2c1d-0e9f-8g7h6i5j4k3l",
  "started_at": "2025-11-15T12:05:00Z",
  "expires_at": "2025-11-15T13:05:00Z"
}
```

---

## Next Steps

After successful testing:
1. Deploy MongoDB and Redis to production
2. Update `.env` with production credentials
3. Deploy backend to server
4. Set up CI/CD pipeline
5. Create frontend application
