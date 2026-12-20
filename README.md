# Habit Planner

A full-stack daily planner and habit tracker. Users can create an account, manage daily tasks, check off recurring habits, track current and longest streaks, and view a 7-day activity summary on a dashboard.

## Tech Stack

- **Frontend:** React (Vite), React Router, Axios, Recharts
- **Backend:** Node.js, Express
- **Database:** MongoDB Atlas, Mongoose
- **Authentication:** JSON Web Tokens (JWT), bcryptjs
- **Deployment:** Vercel (frontend), Render (backend)

## Features

- User signup and login with salted password hashing (`bcryptjs`) and JWT-protected routes
- Daily task planner with date navigation, start time, priority levels, categories, status filters, and completion toggle
- Habit tracker with daily/weekly frequency, custom target days, 7-day check-off strip, and archive/restore support
- Automatic current streak and longest streak calculation per habit
- Weekly dashboard with summary metrics, a 7-day grouped bar chart, and a daily breakdown table
- Mobile-first responsive layout with collapsible mobile navigation

## Project Structure

```text
habit-planner/
  client/
    src/
      api/
      components/
      context/
      pages/
  server/
    controllers/
    middleware/
    models/
    routes/
    utils/
    server.js
```

## Running Locally

### Prerequisites

- Node.js (v18 or later)
- A MongoDB Atlas cluster connection string

### 1. Backend Setup

```bash
cd server
npm install
```

Create `server/.env` using `server/.env.example`:

```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
CLIENT_URL=http://localhost:5173
```

Start the backend server:

```bash
npm run dev
```

### 2. Frontend Setup

Open a second terminal:

```bash
cd client
npm install
```

Optionally create `client/.env` (defaults to `http://localhost:5000/api`):

```env
VITE_API_URL=http://localhost:5000/api
```

Start the frontend dev server:

```bash
npm run dev
```

Open `http://localhost:5173` in your browser.

## API Endpoints

- `POST /api/auth/signup` - Register a new user
- `POST /api/auth/login` - Log in and receive a JWT
- `GET /api/tasks`, `POST /api/tasks` - List or create tasks (protected)
- `GET /api/tasks/:id`, `PUT /api/tasks/:id`, `DELETE /api/tasks/:id` - Read, update, or delete a task (protected)
- `GET /api/habits`, `POST /api/habits` - List habits with logs and streaks, or create a habit (protected)
- `PUT /api/habits/:id`, `DELETE /api/habits/:id` - Update or delete a habit (protected)
- `POST /api/habits/:id/log` - Toggle daily habit completion (protected)
- `GET /api/habits/:id/streak` - Get current and longest streak for a habit (protected)
- `GET /api/stats/weekly` - Get 7-day task and habit statistics (protected)

## Screenshots

Add screenshots of the deployed app inside a `screenshots/` folder and link them here:

- Planner view (desktop and mobile)
- Habits tracker with streaks
- Weekly dashboard chart

## What I Would Improve Next

- Add task editing directly inside the planner list instead of delete-and-recreate
- Support custom reminders or browser notifications for scheduled tasks
- Add automated integration tests for the API endpoints using Jest and Supertest
- Add pagination or date-range filtering for older task history
