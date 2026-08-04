
# CRM360 — SaaS Customer Relationship Management Platform

A full-stack, web-based CRM built with the **MERN stack** (MongoDB, Express.js, React.js, Node.js). CRM360 gives small and medium businesses a single place to manage customers, leads, sales pipeline, tasks, and team collaboration — without the cost and complexity of enterprise CRM tools.

---

## 1. Features

| Module | What it does |
|---|---|
| **Authentication** | Register, secure login, JWT auth, forgot/reset password, profile management |
| **Role Management** | Admin, Sales Manager, Sales Executive — each with different permissions |
| **Customer Management** | Add/view/update/delete customers, search & filter, interaction history log |
| **Lead Management** | Create leads, assign to team members, add notes/follow-ups, convert to customer |
| **Sales Pipeline** | Drag-and-drop Kanban board across New → Contacted → Qualified → Proposal Sent → Won/Lost |
| **Task Management** | Create/assign tasks, due dates, priority, status tracking |
| **Dashboard** | Total customers, active leads, pending tasks, closed deals, pipeline chart, recent activity |
| **Notifications** | In-app alerts for task assignment, lead updates, and reassignment |

---

## 2. Tech Stack

- **Frontend:** React 18 (Vite), React Router, Tailwind CSS, Axios, Recharts, lucide-react, react-hot-toast
- **Backend:** Node.js, Express.js, JWT, bcryptjs, express-validator, helmet, express-rate-limit
- **Database:** MongoDB with Mongoose ODM

---

## 3. Project Structure

```
crm360/
├── backend/
│   ├── config/db.js              # MongoDB connection
│   ├── models/                   # User, Customer, Lead, Task, Notification
│   ├── middleware/                # auth (JWT), role (RBAC), errorHandler
│   ├── controllers/               # business logic per module
│   ├── routes/                    # Express routers per module
│   ├── utils/                     # generateToken, notify, seed
│   ├── server.js                  # app entry point
│   └── package.json
│
└── frontend/
    ├── src/
    │   ├── context/AuthContext.jsx
    │   ├── services/api.js        # Axios instance + JWT interceptor
    │   ├── components/            # Layout, Modal, ProtectedRoute
    │   ├── pages/
    │   │   ├── auth/               # Login, Register, Forgot/Reset Password
    │   │   ├── dashboard/          # Dashboard with charts
    │   │   ├── customers/          # List + Detail
    │   │   ├── leads/              # Kanban Pipeline + Detail
    │   │   ├── tasks/              # Task list
    │   │   └── users/              # Team management (admin only)
    │   ├── App.jsx                 # routes
    │   └── main.jsx                # entry point
    └── package.json
```

---

## 4. Step-by-Step Setup

### Prerequisites
- Node.js v18+ and npm
- MongoDB running locally (`mongodb://127.0.0.1:27017`) **or** a free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster

### Step 1 — Backend setup

```bash
cd backend
npm install
cp .env.example .env
```

Edit `.env` and set your own values:

```env
MONGO_URI=mongodb://127.0.0.1:27017/crm360
JWT_SECRET=some_long_random_string
CLIENT_URL=http://localhost:5173
```

Start the backend:

```bash
npm run dev        # uses nodemon, restarts on file changes
# or
npm start          # plain node
```

The API will run at `http://localhost:5000/api`. Check `http://localhost:5000/api/health` to confirm it's up.

**(Optional) Seed demo accounts:**

```bash
npm run seed
```

This creates:
| Role | Email | Password |
|---|---|---|
| Admin | admin@crm360.com | password123 |
| Sales Manager | manager@crm360.com | password123 |
| Sales Executive | executive@crm360.com | password123 |

> Note: the very first user to ever register through the `/register` page on a fresh database is automatically made **Admin**. You don't have to use the seed script — you can just sign up normally.

### Step 2 — Frontend setup

Open a second terminal:

```bash
cd frontend
npm install
cp .env.example .env
```

`.env` should point at your backend:

```env
VITE_API_URL=http://localhost:5000/api
```

Start the frontend:

```bash
npm run dev
```

Visit `http://localhost:5173`. Register a new account (or log in with a seeded demo account) and you're in.

### Step 3 — Production build (optional)

```bash
cd frontend
npm run build      # outputs static files to frontend/dist
```

Serve `frontend/dist` with any static host (Netlify, Vercel, Nginx, etc.), and deploy `backend/` to any Node host (Render, Railway, EC2, etc.) with environment variables set in the host's dashboard.

---

## 5. Role Permissions Summary

| Action | Admin | Sales Manager | Sales Executive |
|---|:---:|:---:|:---:|
| View own customers/leads/tasks | ✅ | ✅ | ✅ |
| View **all** customers/leads/tasks | ✅ | ✅ | ❌ (scoped to assigned/created) |
| Create customers/leads/tasks | ✅ | ✅ | ✅ |
| Delete customers/leads | ✅ | ✅ | ❌ |
| Manage team members & roles | ✅ | ❌ | ❌ |

Role checks are enforced **server-side** in `middleware/role.js` and applied per-route — the frontend simply hides UI that a role can't use, but the API is the real gatekeeper.

---

## 6. API Overview

All endpoints are prefixed with `/api`. Protected routes require `Authorization: Bearer <token>`.

```
POST   /auth/register
POST   /auth/login
GET    /auth/me
PUT    /auth/profile
POST   /auth/forgot-password
PUT    /auth/reset-password/:resetToken

GET    /users            POST /users          PUT /users/:id      DELETE /users/:id
GET    /customers         POST /customers      PUT /customers/:id  DELETE /customers/:id
POST   /customers/:id/interactions

GET    /leads             POST /leads          PUT /leads/:id      DELETE /leads/:id
GET    /leads/pipeline
POST   /leads/:id/notes
POST   /leads/:id/convert

GET    /tasks             POST /tasks          PUT /tasks/:id      DELETE /tasks/:id
PUT    /tasks/:id/complete

GET    /dashboard

GET    /notifications
PUT    /notifications/:id/read
PUT    /notifications/read-all
```

---

## 7. What's Implemented vs. What You'd Add for a Real Launch

**Implemented in this codebase:**
- Secure JWT auth, password hashing, role-based access control
- Full CRUD for customers, leads, tasks, users
- Lead → customer conversion, sales pipeline stages, interaction history
- Dashboard aggregation stats, in-app notifications
- Search, filtering, pagination on major lists
- Input validation, centralized error handling, rate limiting, helmet security headers

**Recommended next steps for a production launch:**
- Wire `forgot-password` to a real transactional email provider (currently returns the reset link directly for demo purposes — see comments in `authController.js`)
- Add automated tests (Jest/Supertest for backend, React Testing Library for frontend)
- Add file/document attachments per customer or lead
- Multi-tenant support if selling to multiple companies (currently single-tenant per deployment)
- Real-time notifications via WebSockets instead of 30-second polling
- CI/CD pipeline and containerization (Docker) for deployment

