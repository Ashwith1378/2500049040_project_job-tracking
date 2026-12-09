# JobTrackr Backend API

RESTful API backend for **JobTrackr** (Online Job Application Tracker) built using **Node.js, Express.js, MongoDB, and Mongoose**.

---

## 🛠️ Tech Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: JSON Web Tokens (JWT) & bcryptjs
- **CORS**: Configured for cross-origin browser requests

---

## 📁 Backend Directory Structure

```
backend/
├── server.js                  # Main entry point & middleware configuration
├── package.json               # Dependencies and scripts
├── .env                       # Environment configuration
├── .env.example               # Template environment configuration
├── config/
│   └── db.js                  # MongoDB connection logic
├── models/
│   ├── User.js                # User schema & password hashing
│   ├── Application.js         # Job application schema, indexes, and virtuals
│   ├── Interview.js           # Interview scheduling schema
│   └── Reminder.js            # Follow-up reminder schema with overdue calculation
├── controllers/
│   ├── authController.js        # Registration, login, profile
│   ├── applicationController.js # Applications CRUD, search, filter, sort, pagination
│   ├── interviewController.js   # Interviews CRUD
│   ├── reminderController.js    # Reminders CRUD & complete toggle
│   └── dashboardController.js   # Statistics, funnel metrics, monthly aggregations
├── routes/
│   ├── authRoutes.js          # /api/auth
│   ├── applicationRoutes.js   # /api/applications
│   ├── interviewRoutes.js     # /api/interviews
│   ├── reminderRoutes.js      # /api/reminders
│   └── dashboardRoutes.js     # /api/dashboard
├── middleware/
│   ├── authMiddleware.js       # Bearer token verification
│   ├── validationMiddleware.js # MongoDB ObjectId and input validators
│   └── errorMiddleware.js      # Centralized error handler & 404
└── utils/
    ├── responseHandler.js     # Standardized JSON response formatting
    └── generateToken.js       # JWT creation helper
```

---

## 🚀 Getting Started

### 1. Prerequisites
- [Node.js](https://nodejs.org/) (v18 or higher recommended)
- [MongoDB](https://www.mongodb.com/) (Local Community Server running on `mongodb://127.0.0.1:27017` or MongoDB Atlas URI)

### 2. Installation
Open a terminal in the `backend/` directory:

```bash
cd backend
npm install
```

### 3. Environment Variables
Ensure `.env` exists in the `backend/` directory (created automatically):

```env
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb://127.0.0.1:27017/jobtrackr
JWT_SECRET=jobtrackr_jwt_super_secret_key_2026_secure_token
JWT_EXPIRES_IN=7d
CLIENT_URL=*
```

### 4. Run the Server

**Development Mode (auto-reload on save):**
```bash
npm run dev
```

**Production Mode:**
```bash
npm start
```

Once running, verify at:
```
http://localhost:5000/api/health
```

---

## 📡 API Reference & Endpoints

All protected endpoints require the HTTP header:
```
Authorization: Bearer <your_jwt_token>
```

### Standard Response Format

**Success (200, 201):**
```json
{
  "success": true,
  "message": "Application created successfully",
  "data": { ... }
}
```

**Error (400, 401, 404, 500):**
```json
{
  "success": false,
  "message": "Invalid email or password",
  "errors": { ... }
}
```

---

### 1. Authentication (`/api/auth`)

| Method | Endpoint | Access | Description |
|---|---|---|---|
| `POST` | `/api/auth/register` | Public | Register new user account (`name`, `email`, `password`) |
| `POST` | `/api/auth/login` | Public | Login with `email` and `password` |
| `GET` | `/api/auth/me` | Private | Get authenticated user profile |
| `POST` | `/api/auth/logout` | Public | Logout |

---

### 2. Applications (`/api/applications`)

| Method | Endpoint | Access | Description |
|---|---|---|---|
| `POST` | `/api/applications` | Private | Create job application |
| `GET` | `/api/applications` | Private | List applications (Search, filter, sort, pagination) |
| `GET` | `/api/applications/:id` | Private | Get single application by ID |
| `PUT` | `/api/applications/:id` | Private | Update application details |
| `PATCH`| `/api/applications/:id/status` | Private | Quick status update (`Saved`, `Applied`, `In Review`, `Interview`, `Offer`, `Rejected`, `Withdrawn`) |
| `DELETE`| `/api/applications/:id` | Private | Delete application (cascades to related interviews and reminders) |

**Query Parameters for `GET /api/applications`:**
- `search`: Keyword search across company name, job title, and location.
- `status`: Filter by status (`all`, `applied`, `review`, `interview`, `offer`, `rejected`, `saved`).
- `sort`: `createdAt:desc`, `createdAt:asc`, `company:asc`, `applicationDate:desc`.
- `page`: Page number (default: `1`).
- `limit`: Number of items per page (default: `10`).

---

### 3. Interviews (`/api/interviews`)

| Method | Endpoint | Access | Description |
|---|---|---|---|
| `POST` | `/api/interviews` | Private | Schedule a new interview round |
| `GET` | `/api/interviews` | Private | List interviews (Query `tab=upcoming` or `tab=past`) |
| `GET` | `/api/interviews/:id` | Private | Get interview details |
| `PUT` | `/api/interviews/:id` | Private | Update interview |
| `DELETE`| `/api/interviews/:id` | Private | Delete interview |

---

### 4. Reminders (`/api/reminders`)

| Method | Endpoint | Access | Description |
|---|---|---|---|
| `POST` | `/api/reminders` | Private | Create follow-up reminder |
| `GET` | `/api/reminders` | Private | List reminders (Query `tab=upcoming`, `tab=overdue`, `tab=completed`, or `all`) |
| `GET` | `/api/reminders/:id` | Private | Get reminder by ID |
| `PUT` | `/api/reminders/:id` | Private | Update reminder |
| `PATCH`| `/api/reminders/:id/complete` | Private | Mark reminder as completed |
| `DELETE`| `/api/reminders/:id` | Private | Delete reminder |

---

### 5. Dashboard & Analytics (`/api/dashboard`)

| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/api/dashboard/stats` | Private | Total applications, counts by status, upcoming interviews, pending reminders, conversion rates |
| `GET` | `/api/dashboard/analytics` | Private | Monthly trend breakdown, hiring funnel data, and conversion metrics |

---

## 🔗 Connecting with the Frontend

The frontend located in `frontend/` is already pre-configured to communicate directly with `http://localhost:5000/api`.

1. Start MongoDB:
   ```bash
   mongod
   ```
2. Start the Backend API:
   ```bash
   cd backend
   npm install
   npm run dev
   ```
3. Open `frontend/index.html` in your browser (or serve it with Live Server).
4. Register a new user or log in with your credentials — applications, interviews, reminders, and charts will persist directly in your MongoDB database!
