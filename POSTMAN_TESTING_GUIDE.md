# 🧪 NeuroTrace API - Postman Testing Guide

Complete step-by-step guide to test all API routes using Postman.

## 📋 Prerequisites

1. Server running at `http://localhost:3000`
2. Postman installed and open

---

## 🔥 Quick Start: Import Collection

**Option 1: Import the Postman Collection**
- In Postman, click **Import**
- Select `NeuroTrace-Postman-Collection.json` from the project folder
- All requests will be pre-configured with auto-token capture!

**Option 2: Manual Testing (Follow steps below)**

---

## 📝 Manual Testing Steps

### Step 1: Register an Admin User

```
Method: POST
URL: http://localhost:3000/api/auth/register
Headers: Content-Type: application/json

Body (raw JSON):
{
  "username": "admin1",
  "password": "admin123",
  "role": "admin"
}
```

**Expected Response (201 Created):**
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "username": "admin1",
  "role": "admin"
}
```

---

### Step 2: Login as Admin

```
Method: POST
URL: http://localhost:3000/api/auth/login
Headers: Content-Type: application/json

Body (raw JSON):
{
  "username": "admin1",
  "password": "admin123"
}
```

**Expected Response (200 OK):**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "username": "admin1",
    "role": "admin"
  }
}
```

**⚠️ IMPORTANT: Copy the token from the response - you'll need it for admin operations!**

---

### Step 3: Create MCQ Question (Admin Only)

```
Method: POST
URL: http://localhost:3000/api/questions
Headers: 
  Content-Type: application/json
  Authorization: Bearer <paste-admin-token-here>

Body (raw JSON):
{
  "title": "What is the capital of France?",
  "type": "mcq",
  "options": ["London", "Paris", "Berlin", "Madrid"],
  "correctAnswer": "Paris",
  "referenceExplanation": "Paris has been the capital of France since the 12th century."
}
```

**Expected Response (201 Created):**
```json
{
  "id": "a3c8b4e2-1d2a-4f7e-9c8e-6d5f4e3b2a1c",
  "title": "What is the capital of France?",
  "type": "mcq",
  "options": ["London", "Paris", "Berlin", "Madrid"],
  "correctAnswer": "Paris",
  "referenceExplanation": "Paris has been the capital of France since the 12th century.",
  "createdAt": "2026-02-04T10:30:00.000Z",
  "createdBy": "550e8400-e29b-41d4-a716-446655440000"
}
```

**⚠️ IMPORTANT: Copy the question ID - you'll need it later!**

---

### Step 4: Create Short Answer Question (Admin Only)

```
Method: POST
URL: http://localhost:3000/api/questions
Headers: 
  Content-Type: application/json
  Authorization: Bearer <admin-token>

Body (raw JSON):
{
  "title": "Explain the concept of recursion in programming",
  "type": "short-answer",
  "correctAnswer": "A function that calls itself to solve problems by breaking them into smaller sub-problems",
  "referenceExplanation": "Recursion requires a base case and recursive case."
}
```

---

### Step 5: Get All Questions as Admin

```
Method: GET
URL: http://localhost:3000/api/questions
Headers: 
  Authorization: Bearer <admin-token>
```

**Expected Response (200 OK):**
Shows all questions with correct answers and explanations.

---

### Step 6: Get Specific Question by ID (Admin)

```
Method: GET
URL: http://localhost:3000/api/questions/<question-id>
Headers: 
  Authorization: Bearer <admin-token>
```

---

### Step 7: Update Question (Admin Only)

```
Method: PUT
URL: http://localhost:3000/api/questions/<question-id>
Headers: 
  Content-Type: application/json
  Authorization: Bearer <admin-token>

Body (raw JSON):
{
  "title": "What is the capital city of France?",
  "referenceExplanation": "Paris is the capital and most populous city of France."
}
```

---

### Step 8: Register a Student User

```
Method: POST
URL: http://localhost:3000/api/auth/register
Headers: Content-Type: application/json

Body (raw JSON):
{
  "username": "student1",
  "password": "student123",
  "role": "student"
}
```

---

### Step 9: Login as Student

```
Method: POST
URL: http://localhost:3000/api/auth/login
Headers: Content-Type: application/json

Body (raw JSON):
{
  "username": "student1",
  "password": "student123"
}
```

**⚠️ IMPORTANT: Copy the student token!**

---

### Step 10: Get All Questions as Student

```
Method: GET
URL: http://localhost:3000/api/questions
Headers: 
  Authorization: Bearer <student-token>
```

**Expected Response (200 OK):**
Questions WITHOUT correct answers (students shouldn't see answers).

---

### Step 11: Submit Attempt - Confident Student

```
Method: POST
URL: http://localhost:3000/api/attempts
Headers: 
  Content-Type: application/json
  Authorization: Bearer <student-token>

Body (raw JSON):
{
  "questionId": "<question-id-from-step-3>",
  "timeToFirstInput": 1500,
  "totalTimeSpent": 8000,
  "answerEdits": 1,
  "finalAnswer": "Paris",
  "reasoningText": "I know Paris is the capital because it's France's political and cultural center."
}
```

**Expected Response (201 Created):**
```json
{
  "attempt": {
    "id": "...",
    "questionId": "...",
    "studentId": "...",
    "timeToFirstInput": 1500,
    "totalTimeSpent": 8000,
    "answerEdits": 1,
    "finalAnswer": "Paris",
    "reasoningText": "...",
    "submittedAt": "2026-02-04T10:45:00.000Z"
  },
  "cognitiveAnalysis": {
    "insights": [
      {
        "type": "confidence",
        "severity": "positive",
        "message": "Quick to start - shows confidence or familiarity with topic",
        "recommendation": "Good response time indicates comfort with the material"
      },
      {
        "type": "review",
        "severity": "positive",
        "message": "Made one revision - shows good self-review habit",
        "recommendation": "Healthy practice of checking work before submission"
      }
    ],
    "patterns": ["confident-start", "good-review"],
    "metrics": {
      "confidenceLevel": "normal",
      "engagementScore": 7,
      "cognitiveProfile": "confident"
    }
  }
}
```

**⚠️ Copy the attempt ID for later tests!**

---

### Step 12: Submit Attempt - Uncertain Student

```
Method: POST
URL: http://localhost:3000/api/attempts
Headers: 
  Content-Type: application/json
  Authorization: Bearer <student-token>

Body (raw JSON):
{
  "questionId": "<question-id>",
  "timeToFirstInput": 15000,
  "totalTimeSpent": 120000,
  "answerEdits": 4,
  "finalAnswer": "Paris",
  "reasoningText": "I was confused between Paris and Lyon at first."
}
```

**Expected Cognitive Analysis:**
- High hesitation detected
- High uncertainty (4 edits)
- Prolonged engagement

---

### Step 13: Submit Attempt - Impulsive Student

```
Method: POST
URL: http://localhost:3000/api/attempts
Headers: 
  Content-Type: application/json
  Authorization: Bearer <student-token>

Body (raw JSON):
{
  "questionId": "<question-id>",
  "timeToFirstInput": 1000,
  "totalTimeSpent": 3000,
  "answerEdits": 0,
  "finalAnswer": "London"
}
```

**Expected Cognitive Analysis:**
- Impulsive response (< 5 seconds)
- Fast paced profile
- Low engagement score

---

### Step 14: Get My Attempts (Student)

```
Method: GET
URL: http://localhost:3000/api/attempts
Headers: 
  Authorization: Bearer <student-token>
```

**Expected Response:**
List of all attempts by this student.

---

### Step 15: Get Specific Attempt (Student)

```
Method: GET
URL: http://localhost:3000/api/attempts/<attempt-id>
Headers: 
  Authorization: Bearer <student-token>
```

---

### Step 16: Get All Attempts (Admin Only)

```
Method: GET
URL: http://localhost:3000/api/attempts/admin/all
Headers: 
  Authorization: Bearer <admin-token>
```

**Expected Response:**
All attempts from all students (for admin monitoring).

---

### Step 17: Get Student's Attempts (Admin Only)

```
Method: GET
URL: http://localhost:3000/api/attempts/admin/student/<student-id>
Headers: 
  Authorization: Bearer <admin-token>
```

Replace `<student-id>` with the actual student user ID from Step 8.

---

### Step 18: Delete Question (Admin Only)

```
Method: DELETE
URL: http://localhost:3000/api/questions/<question-id>
Headers: 
  Authorization: Bearer <admin-token>
```

**Expected Response (200 OK):**
```json
{
  "message": "Question deleted successfully"
}
```

---

## 🔴 Testing Error Scenarios

### Test 1: Access Denied - Student Trying to Create Question

```
Method: POST
URL: http://localhost:3000/api/questions
Headers: 
  Content-Type: application/json
  Authorization: Bearer <student-token>

Body:
{
  "title": "Test",
  "type": "mcq",
  "options": ["A", "B"],
  "correctAnswer": "A"
}
```

**Expected Response (403 Forbidden):**
```json
{
  "error": "Admin access required"
}
```

---

### Test 2: Missing Token

```
Method: GET
URL: http://localhost:3000/api/questions
Headers: (No Authorization header)
```

**Expected Response (401 Unauthorized):**
```json
{
  "error": "Access token required"
}
```

---

### Test 3: Invalid Credentials

```
Method: POST
URL: http://localhost:3000/api/auth/login
Headers: Content-Type: application/json

Body:
{
  "username": "admin1",
  "password": "wrongpassword"
}
```

**Expected Response (401 Unauthorized):**
```json
{
  "error": "Invalid credentials"
}
```

---

### Test 4: Missing Required Fields

```
Method: POST
URL: http://localhost:3000/api/attempts
Headers: 
  Content-Type: application/json
  Authorization: Bearer <student-token>

Body:
{
  "questionId": "some-id"
}
```

**Expected Response (400 Bad Request):**
```json
{
  "error": "questionId, timeToFirstInput, totalTimeSpent, answerEdits, and finalAnswer are required"
}
```

---

### Test 5: Invalid Question Type

```
Method: POST
URL: http://localhost:3000/api/questions
Headers: 
  Content-Type: application/json
  Authorization: Bearer <admin-token>

Body:
{
  "title": "Test",
  "type": "invalid-type",
  "correctAnswer": "Test"
}
```

**Expected Response (400 Bad Request):**
```json
{
  "error": "Type must be either \"mcq\" or \"short-answer\""
}
```

---

## 📊 Cognitive Analysis Testing Scenarios

### Scenario 1: Balanced Learner
```json
{
  "timeToFirstInput": 5000,
  "totalTimeSpent": 30000,
  "answerEdits": 1,
  "finalAnswer": "Paris",
  "reasoningText": "Paris is well known as France's capital."
}
```
**Expected Profile:** Balanced

---

### Scenario 2: Struggling Learner
```json
{
  "timeToFirstInput": 20000,
  "totalTimeSpent": 200000,
  "answerEdits": 5,
  "finalAnswer": "Paris",
  "reasoningText": "Not sure"
}
```
**Expected Profile:** Deliberate, high uncertainty, prolonged struggle

---

### Scenario 3: Overconfident/Rushed
```json
{
  "timeToFirstInput": 500,
  "totalTimeSpent": 2000,
  "answerEdits": 0,
  "finalAnswer": "Madrid"
}
```
**Expected Profile:** Fast-paced, impulsive

---

### Scenario 4: Thoughtful Learner
```json
{
  "timeToFirstInput": 3000,
  "totalTimeSpent": 75000,
  "answerEdits": 2,
  "finalAnswer": "Paris",
  "reasoningText": "After considering the historical and political significance, I believe Paris is correct because it has been the seat of French government and houses major institutions like the Élysée Palace."
}
```
**Expected Profile:** Deliberate, detailed reasoning, good engagement

---

## ✅ Testing Checklist

- [ ] Admin can register and login
- [ ] Student can register and login
- [ ] Admin can create MCQ questions
- [ ] Admin can create short-answer questions
- [ ] Admin can view all questions with answers
- [ ] Admin can update questions
- [ ] Admin can delete questions
- [ ] Student can view questions (without answers)
- [ ] Student cannot create questions (403 error)
- [ ] Student can submit attempts with behavioral data
- [ ] Student receives cognitive analysis with attempt
- [ ] Student can view their own attempts
- [ ] Student cannot view other students' attempts
- [ ] Admin can view all attempts
- [ ] Admin can view specific student's attempts
- [ ] Proper error handling for missing tokens
- [ ] Proper error handling for invalid credentials
- [ ] Proper error handling for missing required fields
- [ ] Cognitive analysis detects hesitation
- [ ] Cognitive analysis detects uncertainty
- [ ] Cognitive analysis detects impulsivity
- [ ] Cognitive analysis evaluates reasoning quality

---

## 🎯 Quick Test Sequence (5 Minutes)

1. Register admin → Login admin → **Copy token**
2. Create 1 question → **Copy question ID**
3. Register student → Login student → **Copy token**
4. View questions as student (no answers shown ✓)
5. Submit attempt → Verify cognitive analysis returned
6. View attempts as student
7. Switch to admin token → View all attempts

---

## 💡 Pro Tips

1. **Use Postman Environment Variables:**
   - Set `{{base_url}}` = `http://localhost:3000`
   - Set `{{admin_token}}` after admin login
   - Set `{{student_token}}` after student login
   - Set `{{question_id}}` after creating question

2. **Auto-capture tokens with Postman Tests:**
   Add to login requests in the "Tests" tab:
   ```javascript
   var jsonData = pm.response.json();
   pm.environment.set("admin_token", jsonData.token);
   ```

3. **Use the Collection:**
   Import `NeuroTrace-Postman-Collection.json` for pre-configured requests with auto-token capture!

---

## 📞 Need Help?

If any request fails:
1. Check if server is running (`http://localhost:3000`)
2. Verify token is included in Authorization header
3. Check request body format (must be valid JSON)
4. Verify you're using the correct role (admin vs student)

---

**Happy Testing! 🚀**
