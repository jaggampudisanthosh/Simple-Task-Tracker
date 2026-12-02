# Simple Task Tracker (MERN Stack)

A full-stack, SaaS-style task management web application built with **MongoDB, Express.js, React.js (Vite), and Node.js**. Designed as a clean, beginner-friendly college internship major project with JWT authentication, private user task lists, real-time statistics, search/filtering, and responsive design.

---

## Features

- **User Authentication & Security**
  - User registration and login with `bcryptjs` password hashing.
  - Stateless authentication via JSON Web Tokens (`JWT`).
  - Protected routes on both the Express API and React Router.
  - Strict user isolation: users can only read, update, toggle, or delete their own tasks.
- **Task Management (Full CRUD)**
  - Create tasks with **title**, **description**, **due date**, **priority** (`low`, `medium`, `high`), and **status** (`pending`, `completed`).
  - Edit existing tasks via an accessible modal form.
  - One-click toggle between **Pending** and **Completed**.
  - Delete tasks with a confirmation dialog.
- **Dashboard & Productivity Tools**
  - Live task statistics cards (**Total Tasks**, **Completed**, **Pending**, **Overdue**).
  - Search by title or description, filter by status and priority, and sort by newest, oldest, or due date.
  - Clean SaaS sidebar navigation with responsive mobile drawer.
  - Loading skeletons, empty states, and user-friendly error banners.

---

## Project Structure

```text
Simple-Task-Tracker/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   └── db.js                 # MongoDB connection helper
│   │   ├── controllers/
│   │   │   ├── authController.js     # Register, login, current user handlers
│   │   │   └── taskController.js     # Task CRUD, toggle, stats & filtering
│   │   ├── middleware/
│   │   │   ├── authMiddleware.js     # JWT Bearer verification (protect)
│   │   │   ├── errorMiddleware.js    # 404 & centralized error formatter
│   │   │   └── validateMiddleware.js # express-validator error handler
│   │   ├── models/
│   │   │   ├── User.js               # Mongoose User schema + bcrypt pre-save
│   │   │   └── Task.js               # Mongoose Task schema linked to User
│   │   ├── routes/
│   │   │   ├── authRoutes.js         # /api/auth/* routes + validation
│   │   │   └── taskRoutes.js         # /api/tasks/* protected routes
│   │   ├── utils/
│   │   │   └── generateToken.js      # JWT helper
│   │   ├── app.js                    # Express app configuration
│   │   └── server.js                 # Entry point & DB startup
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── api/
│   │   │   ├── axiosClient.js        # Axios instance + JWT interceptor
│   │   │   ├── authApi.js            # Auth API requests
│   │   │   └── taskApi.js            # Task CRUD API requests
│   │   ├── components/
│   │   │   ├── ConfirmDialog.jsx     # Delete confirmation modal
│   │   │   ├── ProtectedRoute.jsx    # Auth route guard
│   │   │   ├── PublicOnlyRoute.jsx   # Redirects logged-in users to dashboard
│   │   │   ├── Sidebar.jsx           # SaaS sidebar navigation
│   │   │   ├── StatsCards.jsx        # Task metrics summary cards
│   │   │   ├── TaskCard.jsx          # Individual task item
│   │   │   ├── TaskFilters.jsx       # Search, status, priority & sort bar
│   │   │   └── TaskModal.jsx         # Create / Edit task modal
│   │   ├── context/
│   │   │   ├── AuthContext.jsx       # Auth state provider
│   │   │   └── useAuth.js            # Custom auth hook
│   │   ├── pages/
│   │   │   ├── DashboardPage.jsx     # Main SaaS task dashboard
│   │   │   ├── LoginPage.jsx         # Login screen
│   │   │   └── RegisterPage.jsx      # Registration screen
│   │   ├── App.jsx                   # Router setup
│   │   ├── index.css                 # Application styles
│   │   └── main.jsx                  # React entry point
│   ├── .env.example
│   ├── vite.config.js                # Dev server + /api proxy to backend
│   └── package.json
└── README.md
```

---

## Prerequisites

- **Node.js** v18+ and **npm**
- **MongoDB** (either [MongoDB Community Server](https://www.mongodb.com/try/download/community) running locally on port `27017`, or a free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster)

---

## Setup & Running Locally

### 1. Configure Backend

```bash
cd backend
npm install
```

Copy `.env.example` to `.env` (if not already present) and update the values as needed:

```bash
# Windows PowerShell
Copy-Item .env.example .env
```

`backend/.env` variables:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/simple_task_tracker
JWT_SECRET=replace_with_a_strong_random_secret
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
```

> **Using MongoDB Atlas?** Replace `MONGO_URI` with your Atlas connection string (`mongodb+srv://<user>:<password>@cluster.mongodb.net/simple_task_tracker`). Never commit `.env` to version control.

Start the backend server:

```bash
npm run dev
```

The API will run at `http://localhost:5000` (health check: `GET http://localhost:5000/api/health`).

### 2. Configure Frontend

Open a second terminal:

```bash
cd frontend
npm install
```

Copy `.env.example` to `.env` if needed:

```bash
# Windows PowerShell
Copy-Item .env.example .env
```

`frontend/.env`:

```env
VITE_API_URL=/api
```

Start the Vite development server:

```bash
npm run dev
```

Open **http://localhost:5173** in your browser. Vite automatically proxies `/api/*` requests to `http://localhost:5000`.

---

## API Reference

### Auth Endpoints

| Method | Endpoint | Description | Access |
| --- | --- | --- | --- |
| `POST` | `/api/auth/register` | Register a new user & return JWT | Public |
| `POST` | `/api/auth/login` | Authenticate user & return JWT | Public |
| `GET` | `/api/auth/me` | Get logged-in user profile | Private |\n| `POST` | `/api/auth/forgot-password` | Send a time-limited password reset link | Public |\n| `POST` | `/api/auth/reset-password` | Set a new password using a valid reset token | Public |

### Task Endpoints (Requires `Authorization: Bearer <token>`)

| Method | Endpoint | Description | Access |
| --- | --- | --- | --- |
| `GET` | `/api/tasks` | List user tasks (`?status=`, `?priority=`, `?search=`, `?sort=`) + stats | Private |
| `POST` | `/api/tasks` | Create a new task | Private |
| `GET` | `/api/tasks/:id` | Get a single owned task | Private |
| `PUT` | `/api/tasks/:id` | Update an owned task | Private |
| `PATCH` | `/api/tasks/:id/toggle` | Toggle status (`pending` / `completed`) | Private |
| `DELETE` | `/api/tasks/:id` | Delete an owned task | Private |

---

## Production Build Check

```bash
cd frontend
npm run lint
npm run build
```
