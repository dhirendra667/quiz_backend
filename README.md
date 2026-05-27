# Quiz Assessment Backend API

Backend API for the Quiz / Assessment application built using Node.js, Express.js, and MongoDB.


## Features

- JWT-based authentication (Bearer token)
- Role-based access control — `ADMIN` and `USER`
- Admin: create/update/delete quizzes, manage questions, view all submissions
- User: attempt quizzes, view history
- Auto-submit edge case handled (timedOut flag)
- Re-attempt prevention (unique index on userId + quizId)
- Admin can't hard-delete a quiz that has submissions (deactivates it instead)
- Empty quiz cannot be activated

---

## Tech Stack

- Node.js + Express.js
- MongoDB + Mongoose
- JWT (`jsonwebtoken`)
- bcryptjs for password hashing

---

## Project Structure

```
src/
├── app.js              # Express app setup
├── server.js           # Entry point
├── configs/
│   └── dbConn.js       # MongoDB connection
├── controllers/
│   ├── auth.controller.js
│   ├── quiz.controller.js
│   ├── question.controller.js
│   └── attempt.controller.js
├── middlewares/
│   ├── asyncHandler.middleware.js
│   ├── auth.middleware.js
│   └── error.middleware.js
├── models/
│   ├── User.model.js
│   ├── Quiz.model.js
│   ├── Question.model.js
│   └── Attempt.model.js
├── routes/
│   ├── auth.routes.js
│   ├── quiz.routes.js
│   ├── question.routes.js
│   └── attempt.routes.js
└── utils/
    └── AppError.js
```

---

## Setup & Installation

```bash
# 1. Clone the repo
git clone https://github.com/dhirendra667/quiz_backend.git
cd quiz-backend

# 2. Install dependencies
npm install

# 3. Set up environment variables
cp .env.example .env
# Edit .env with your values

# 4. Start the server
npm run dev       # development (nodemon)
npm start         # production
```

---

## Environment Variables

Create a `.env` file in the root (see `.env.example`):

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/quiz_app
JWT_SECRET=your_super_secret_key_here
JWT_EXPIRY=7d
NODE_ENV=development
```

---

## API Endpoints

### Auth — `/api/v1/auth`

| Method | Endpoint      | Access  | Description         |
|--------|---------------|---------|---------------------|
| POST   | `/register`   | Public  | Register new user   |
| POST   | `/login`      | Public  | Login               |
| GET    | `/me`         | Private | Get logged-in user  |

**Register body:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "secret123",
  "role": "USER"
}
```

---

### Quizzes — `/api/v1/quizzes`

| Method | Endpoint                   | Access       | Description                  |
|--------|----------------------------|--------------|------------------------------|
| GET    | `/`                        | Private      | Get all quizzes               |
| POST   | `/`                        | Admin        | Create a quiz                 |
| GET    | `/:id`                     | Private      | Get quiz + questions          |
| PUT    | `/:id`                     | Admin        | Update quiz                   |
| DELETE | `/:id`                     | Admin        | Delete (or deactivate) quiz   |
| PATCH  | `/:id/toggle`              | Admin        | Toggle active/inactive        |
| GET    | `/:id/submissions`         | Admin        | View all submissions for quiz |

---

### Questions — `/api/v1/questions`

| Method | Endpoint  | Access | Description            |
|--------|-----------|--------|------------------------|
| GET    | `/`       | Admin  | Get questions (by quizId query param) |
| POST   | `/`       | Admin  | Add a question         |
| PUT    | `/:id`    | Admin  | Update a question      |
| DELETE | `/:id`    | Admin  | Delete a question      |

**Add question body:**
```json
{
  "quizId": "<quiz_id>",
  "questionText": "What is 2 + 2?",
  "options": ["2", "3", "4", "5"],
  "correctOption": 2
}
```

---

### Attempts — `/api/v1/attempts`

| Method | Endpoint        | Access | Description              |
|--------|-----------------|--------|--------------------------|
| POST   | `/`             | User   | Submit quiz attempt      |
| GET    | `/my-history`   | User   | Get user's attempt history |
| GET    | `/:id`          | Private| Get single attempt detail |

**Submit attempt body:**
```json
{
  "quizId": "<quiz_id>",
  "answers": [
    { "questionId": "<q_id>", "selectedOption": 2 },
    { "questionId": "<q_id>", "selectedOption": -1 }
  ],
  "timedOut": false
}
```

> `selectedOption: -1` means the user didn't answer (timer ran out on that question).

---

## Auth Header

All protected routes require:
```
Authorization: Bearer <token>
```
