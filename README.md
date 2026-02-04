# NeuroTrace Backend - Phase 1

**An AI-Driven Cognitive Learning Analytics Platform**

This is a Phase-1 prototype backend for a research-oriented MERN project that captures and analyzes cognitive behavior during learning activities.

## 🎯 Project Overview

NeuroTrace focuses on cognitive behavior capture and analysis, NOT just quiz scoring. It tracks how students think and behave while answering questions, providing insights into their learning patterns.

## 🚀 Features

- **JWT-based Authentication** with role-based access control (Admin & Student)
- **Question Management** (Admin only) - Create, read, update, delete questions
- **Cognitive Attempt Tracking** (Student only) - Capture behavioral data during attempts
- **Rule-based Cognitive Analysis** - Human-readable insights without ML
- **In-memory data store** - No database required for Phase 1
- **Fully testable via Postman**

## 📋 Prerequisites

- Node.js (v14 or higher)
- npm (comes with Node.js)

## 🛠️ Installation

1. Navigate to project directory:
```bash
cd AWT-PROJECT
```

2. Install dependencies:
```bash
npm install
```

3. Start the server:
```bash
npm start
```

The server will start at `http://localhost:3000`

## 📁 Project Structure

```
AWT-PROJECT/
├── routes/
│   ├── auth.js          # Authentication endpoints
│   ├── questions.js     # Question CRUD endpoints
│   └── attempts.js      # Attempt submission & analysis
├── middleware/
│   └── auth.js          # JWT verification & role-based auth
├── utils/
│   └── cognitiveAnalysis.js  # Rule-based cognitive analysis
├── data/                # (In-memory stores in route files)
├── server.js            # Main application entry point
├── package.json         # Project dependencies
└── README.md           # This file
```

## 🔐 Authentication

All endpoints (except register/login) require a JWT token in the Authorization header:

```
Authorization: Bearer <your-jwt-token>
```

### Roles

- **admin**: Can manage questions, view all attempts
- **student**: Can view questions, submit attempts, view own attempts

## 📡 API Endpoints

### 🔑 Authentication Endpoints

#### Register User
```
POST /api/auth/register
```

**Request Body:**
```json
{
  "username": "john_doe",
  "password": "password123",
  "role": "student"
}
```

**Response:**
```json
{
  "id": "uuid-here",
  "username": "john_doe",
  "role": "student"
}
```

#### Login User
```
POST /api/auth/login
```

**Request Body:**
```json
{
  "username": "john_doe",
  "password": "password123"
}
```

**Response:**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "uuid-here",
    "username": "john_doe",
    "role": "student"
  }
}
```

---

### 📝 Question Endpoints (Admin Only for Create/Update/Delete)

#### Get All Questions
```
GET /api/questions
Headers: Authorization: Bearer <token>
```

**Response for Students** (hides correct answers):
```json
[
  {
    "id": "uuid",
    "title": "What is the capital of France?",
    "type": "mcq",
    "options": ["London", "Paris", "Berlin", "Madrid"]
  }
]
```

**Response for Admins** (shows everything):
```json
[
  {
    "id": "uuid",
    "title": "What is the capital of France?",
    "type": "mcq",
    "options": ["London", "Paris", "Berlin", "Madrid"],
    "correctAnswer": "Paris",
    "referenceExplanation": "Paris has been the capital of France since...",
    "createdAt": "2026-02-04T10:30:00.000Z",
    "createdBy": "admin-uuid"
  }
]
```

#### Get Question by ID
```
GET /api/questions/:id
Headers: Authorization: Bearer <token>
```

#### Create Question (Admin Only)
```
POST /api/questions
Headers: Authorization: Bearer <admin-token>
```

**Request Body (MCQ):**
```json
{
  "title": "What is the capital of France?",
  "type": "mcq",
  "options": ["London", "Paris", "Berlin", "Madrid"],
  "correctAnswer": "Paris",
  "referenceExplanation": "Paris has been the capital of France since the 12th century."
}
```

**Request Body (Short Answer):**
```json
{
  "title": "Explain the concept of recursion in programming",
  "type": "short-answer",
  "correctAnswer": "A function that calls itself to solve a problem by breaking it into smaller sub-problems",
  "referenceExplanation": "Recursion involves base cases and recursive cases..."
}
```

#### Update Question (Admin Only)
```
PUT /api/questions/:id
Headers: Authorization: Bearer <admin-token>
```

#### Delete Question (Admin Only)
```
DELETE /api/questions/:id
Headers: Authorization: Bearer <admin-token>
```

---

### 🎯 Attempt Endpoints (Student Only for Submit)

#### Submit Attempt (Student Only)
```
POST /api/attempts
Headers: Authorization: Bearer <student-token>
```

**Request Body:**
```json
{
  "questionId": "question-uuid",
  "timeToFirstInput": 12000,
  "totalTimeSpent": 45000,
  "answerEdits": 2,
  "finalAnswer": "Delhi",
  "reasoningText": "I initially thought it was London, but remembered that Delhi is the cultural and political center of India."
}
```

**Behavioral Metrics Explained:**
- `timeToFirstInput`: Milliseconds until student starts typing (measures hesitation)
- `totalTimeSpent`: Total time spent on the question in milliseconds
- `answerEdits`: Number of times the answer was changed (measures uncertainty)
- `finalAnswer`: The final submitted answer
- `reasoningText`: Optional explanation of reasoning

**Response:**
```json
{
  "attempt": {
    "id": "attempt-uuid",
    "questionId": "question-uuid",
    "studentId": "student-uuid",
    "timeToFirstInput": 12000,
    "totalTimeSpent": 45000,
    "answerEdits": 2,
    "finalAnswer": "Paris",
    "reasoningText": "I initially thought...",
    "submittedAt": "2026-02-04T10:45:00.000Z"
  },
  "cognitiveAnalysis": {
    "insights": [
      {
        "type": "hesitation",
        "severity": "high",
        "message": "High hesitation detected - took more than 10 seconds to start answering",
        "recommendation": "May need more practice with similar questions to build confidence"
      },
      {
        "type": "uncertainty",
        "severity": "moderate",
        "message": "Changed answer twice - some second-guessing present",
        "recommendation": "Normal level of self-review, but ensure conceptual clarity"
      },
      {
        "type": "engagement",
        "severity": "positive",
        "message": "Spent adequate time (1-3 minutes) - shows thorough consideration",
        "recommendation": "Good engagement level with the material"
      },
      {
        "type": "reasoning",
        "severity": "positive",
        "message": "Provided some reasoning - good effort to explain thinking",
        "recommendation": "Consider elaborating more on thought process"
      }
    ],
    "patterns": [
      "high-hesitation",
      "moderate-uncertainty",
      "thorough-engagement",
      "basic-reasoning"
    ],
    "metrics": {
      "confidenceLevel": "moderate",
      "engagementScore": 5,
      "cognitiveProfile": "deliberate",
      "timeToFirstInput": 12000,
      "totalTimeSpent": 45000,
      "answerEdits": 2,
      "hasReasoning": true
    },
    "summary": "One area of concern identified. Profile: deliberate. Focus on specific improvement areas."
  }
}
```

#### Get My Attempts (Student Only)
```
GET /api/attempts
Headers: Authorization: Bearer <student-token>
```

#### Get Specific Attempt (Student Only)
```
GET /api/attempts/:id
Headers: Authorization: Bearer <student-token>
```

#### Get All Attempts (Admin Only)
```
GET /api/attempts/admin/all
Headers: Authorization: Bearer <admin-token>
```

#### Get Student's Attempts (Admin Only)
```
GET /api/attempts/admin/student/:studentId
Headers: Authorization: Bearer <admin-token>
```

---

## 🧠 Cognitive Analysis Rules

The system uses **rule-based** analysis (NO machine learning in Phase 1):

### 1. Hesitation Analysis
- **High Hesitation**: `timeToFirstInput > 10 seconds`
  - Indicates uncertainty or overthinking
- **Moderate Hesitation**: `timeToFirstInput > 5 seconds`
  - Shows thoughtful approach
- **Confident Start**: `timeToFirstInput < 2 seconds`
  - Shows confidence or familiarity

### 2. Uncertainty Detection
- **High Uncertainty**: `answerEdits >= 3`
  - Significant self-doubt
- **Moderate Uncertainty**: `answerEdits == 2`
  - Some second-guessing
- **Good Review**: `answerEdits == 1`
  - Healthy self-review habit

### 3. Impulsivity Detection
- **High Impulsivity**: `totalTimeSpent < 5 seconds`
  - Rushed response
- **Quick Response**: `totalTimeSpent < 10 seconds`
  - May need more deliberation
- **Thorough Engagement**: `60 seconds < totalTimeSpent < 180 seconds`
  - Good engagement level
- **Prolonged Struggle**: `totalTimeSpent > 180 seconds`
  - Potential struggle with concept

### 4. Reasoning Quality
- **Detailed Reasoning**: Word count > 50
- **Basic Reasoning**: Word count > 10
- **Minimal/No Reasoning**: Word count < 10

### Cognitive Profiles
- **Fast-paced**: Quick, decisive responses
- **Deliberate**: Thoughtful, takes time
- **Uncertain**: Shows self-doubt, multiple changes
- **Confident**: Quick start, good review habits
- **Balanced**: Normal behavior across all metrics

---

## 🧪 Testing with Postman

### Step 1: Register an Admin
```
POST http://localhost:3000/api/auth/register
Body (JSON):
{
  "username": "admin1",
  "password": "admin123",
  "role": "admin"
}
```

### Step 2: Login as Admin
```
POST http://localhost:3000/api/auth/login
Body (JSON):
{
  "username": "admin1",
  "password": "admin123"
}
```
Copy the returned token.

### Step 3: Create Questions (as Admin)
```
POST http://localhost:3000/api/questions
Headers:
  Authorization: Bearer <admin-token>
Body (JSON):
{
  "title": "What is 2 + 2?",
  "type": "mcq",
  "options": ["3", "4", "5", "6"],
  "correctAnswer": "4",
  "referenceExplanation": "Basic arithmetic: 2 + 2 equals 4"
}
```

### Step 4: Register a Student
```
POST http://localhost:3000/api/auth/register
Body (JSON):
{
  "username": "student1",
  "password": "student123",
  "role": "student"
}
```

### Step 5: Login as Student
```
POST http://localhost:3000/api/auth/login
Body (JSON):
{
  "username": "student1",
  "password": "student123"
}
```
Copy the student token.

### Step 6: View Questions (as Student)
```
GET http://localhost:3000/api/questions
Headers:
  Authorization: Bearer <student-token>
```

### Step 7: Submit an Attempt (as Student)
```
POST http://localhost:3000/api/attempts
Headers:
  Authorization: Bearer <student-token>
Body (JSON):
{
  "questionId": "<question-id-from-step-3>",
  "timeToFirstInput": 8000,
  "totalTimeSpent": 25000,
  "answerEdits": 1,
  "finalAnswer": "4",
  "reasoningText": "Simple addition problem"
}
```

---

## 🔍 Example Cognitive Scenarios

### Scenario 1: Confident Student
```json
{
  "timeToFirstInput": 1500,
  "totalTimeSpent": 8000,
  "answerEdits": 0,
  "finalAnswer": "Paris"
}
```
**Analysis**: Confident start, quick response, no hesitation

### Scenario 2: Uncertain Student
```json
{
  "timeToFirstInput": 15000,
  "totalTimeSpent": 120000,
  "answerEdits": 4,
  "finalAnswer": "Paris"
}
```
**Analysis**: High hesitation, high uncertainty, prolonged engagement

### Scenario 3: Impulsive Student
```json
{
  "timeToFirstInput": 1000,
  "totalTimeSpent": 3000,
  "answerEdits": 0,
  "finalAnswer": "London"
}
```
**Analysis**: Rushed, impulsive response, minimal thought

---

## 🎓 Technical Details

### Technology Stack
- **Runtime**: Node.js
- **Framework**: Express.js
- **Authentication**: JWT (jsonwebtoken)
- **ID Generation**: UUID v4
- **Data Storage**: In-memory (arrays/objects)

### Security Notes
⚠️ **This is a Phase-1 prototype**:
- Passwords are stored in plain text (use bcrypt in production)
- JWT secret is hardcoded (use environment variables in production)
- No rate limiting (add in production)
- No input sanitization (add validation library in production)

### Code Style
- Clean, production-style code
- Comprehensive comments
- Proper error handling
- Modular structure

---

## 📊 Data Models

### User
```javascript
{
  id: "uuid",
  username: "string",
  password: "string",  // Plain text in Phase 1
  role: "admin" | "student"
}
```

### Question
```javascript
{
  id: "uuid",
  title: "string",
  type: "mcq" | "short-answer",
  options: ["string"] | null,  // Only for MCQ
  correctAnswer: "string",
  referenceExplanation: "string",
  createdAt: "ISO 8601 string",
  createdBy: "user-uuid"
}
```

### Attempt
```javascript
{
  id: "uuid",
  questionId: "uuid",
  studentId: "uuid",
  timeToFirstInput: number,  // milliseconds
  totalTimeSpent: number,    // milliseconds
  answerEdits: number,
  finalAnswer: "string",
  reasoningText: "string",
  submittedAt: "ISO 8601 string"
}
```

---

## 🚫 What's NOT Included (Phase 1 Scope)

- ❌ MongoDB or any database
- ❌ Machine Learning models
- ❌ Frontend dashboard
- ❌ Real-time features (WebSockets)
- ❌ File uploads
- ❌ Email notifications
- ❌ Password hashing
- ❌ Data persistence (restarts clear data)

---

## 📝 Future Phases (Not in Phase 1)

- **Phase 2**: MongoDB integration, data persistence
- **Phase 3**: ML-based cognitive pattern recognition
- **Phase 4**: React frontend dashboard
- **Phase 5**: Real-time analytics and notifications

---

## 🤝 Contributing

This is a research project. For questions or suggestions, please contact the development team.

---

## 📄 License

ISC License

---

## 👨‍💻 Author

Backend developed for the NeuroTrace research project.

---

**Happy Testing! 🚀**
