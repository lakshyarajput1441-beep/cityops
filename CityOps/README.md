# CityOps – Civic Issue Reporting Platform

A full-stack civic issue reporting web application with a clean UI, REST API, MongoDB, and **AI-powered analysis** (category suggestion, priority, and summary). Hackathon-ready and easy to explain.

---

## Quick start (run the site)

1. **Install MongoDB** (local: [mongodb.com](https://www.mongodb.com/try/download/community) or use [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) free tier).
2. **From project root:**
   ```bash
   npm run install:backend    # install backend dependencies
   npm run seed               # create admin user (admin / admin123)
   npm start                  # start server on http://localhost:5000
   ```
3. **Open in browser:** [http://localhost:5000](http://localhost:5000)  
   Use **Report Issue**, **My Issues**, and **Admin Dashboard** (login: `admin` / `admin123`).

---

## Features

- **Frontend:** HTML, CSS, Vanilla JavaScript (no React/Angular)
- **Backend:** Node.js + Express.js (MVC)
- **Database:** MongoDB with Mongoose
- **Auth:** JWT for admin-only routes
- **AI:** Rule-based analysis of issue descriptions (category, priority, summary) — no API key required

### Pages

| Page | Description |
|------|-------------|
| **index.html** | Landing page with hero, how it works, and CTA |
| **report.html** | Report form (title, description, category, location, optional image); submit via fetch, no reload |
| **myissues.html** | List all reported issues with status and AI summary |
| **admin.html** | Admin login → dashboard with filters, AI insights, and status updates (Pending / In Progress / Resolved) |

### API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/issues/report` | Report a new issue (multipart/form-data; image optional) |
| GET | `/api/issues` | Get all issues |
| PUT | `/api/issues/:id` | Update issue status (admin only; `Authorization: Bearer <token>`) |
| POST | `/api/admin/login` | Admin login; body: `{ "username", "password" }`; returns `{ "token", "username" }` |

---

## How the AI Feature Works

The AI logic lives in **`backend/services/aiService.js`** and runs **when an issue is reported**.

1. **Category suggestion**  
   If the user selects "Other" or the text strongly suggests another category, the service uses **keyword matching** against predefined lists (e.g. "pothole", "road" → Road; "garbage", "trash" → Garbage; "water", "leak" → Water; "electricity", "outage" → Electricity). The suggested category is stored as `aiCategory` and shown in the admin dashboard.

2. **Priority**  
   **High:** presence of words like "urgent", "emergency", "danger", "hazard", "flood", "blocking", etc.  
   **Low:** "minor", "small", "cosmetic", "slight".  
   **Medium:** default when none of the above match.  
   Stored as `aiPriority` (Low / Medium / High) and displayed in admin with color-coded badges.

3. **Summary**  
   A short **text summary** (up to ~120 characters) for authorities: title + first sentence (or first 80 chars) of the description. Stored as `aiSummary` and shown on My Issues and in the admin dashboard.

**No external API key is required** — everything is rule-based and keyword-driven, so it works offline and is hackathon-friendly. You can later plug in OpenAI or another API by calling it from `aiService.js` when `process.env.OPENAI_API_KEY` is set.

---

## Project Structure

```
CityOps/
├── frontend/           # All frontend code
│   ├── index.html      # Landing
│   ├── report.html     # Report form
│   ├── myissues.html   # All issues (public)
│   ├── admin.html      # Admin login + dashboard
│   ├── style.css       # Global styles
│   └── script.js       # Shared API config & helpers
├── README.md
└── backend/
    ├── server.js       # Express app, static files, API routes
    ├── .env            # Create from .env.example (not in git)
    ├── .env.example
    ├── config/
    │   └── db.js       # MongoDB connection
    ├── models/
    │   ├── Issue.js    # Issue schema (title, description, category, location, status, aiCategory, aiPriority, aiSummary)
    │   └── Admin.js   # Admin schema (username, hashed password)
    ├── controllers/
    │   ├── issueController.js  # report, getAll, updateStatus
    │   └── adminController.js  # login
    ├── routes/
    │   ├── issueRoutes.js      # POST /report, GET /, PUT /:id (protected)
    │   └── adminRoutes.js      # POST /login
    ├── middleware/
    │   └── auth.js            # JWT verification for admin
    ├── services/
    │   └── aiService.js       # analyzeIssue (category, priority, summary)
    ├── uploads/               # Created at runtime; uploaded images
    └── scripts/
        └── seedAdmin.js       # Create default admin user
```

---

## How to Run Locally

### 1. Prerequisites

- **Node.js** (v16+)
- **MongoDB** running locally (`mongod`) or a MongoDB Atlas connection string

### 2. Backend setup

```bash
cd backend
npm install
```

Create `.env` from the example:

```bash
cp .env.example .env
```

Edit `.env` and set:

- `MONGO_URI` — e.g. `mongodb://localhost:27017/cityops` or your Atlas URI
- `JWT_SECRET` — any long random string (e.g. `openssl rand -hex 32`)

### 3. Create default admin (optional)

From the `backend` folder:

```bash
node scripts/seedAdmin.js
```

This creates an admin with username **`admin`** and password **`admin123`** (or values from `ADMIN_USERNAME` / `ADMIN_PASSWORD` in `.env`). Run once; safe to run again (skips if admin exists).

### 4. Start the server

From the `backend` folder:

```bash
npm start
```

Or with auto-reload:

```bash
npm run dev
```

Default port: **5000**. Server will:

- Serve the frontend (HTML, CSS, JS) from the **project root** (parent of `backend`)
- Expose API at `/api/issues` and `/api/admin`
- Serve uploaded images at `/uploads`

### 5. Open the app

In the browser go to:

**http://localhost:5000**

Then:

- **Report an issue:** http://localhost:5000/report.html  
- **View all issues:** http://localhost:5000/myissues.html  
- **Admin dashboard:** http://localhost:5000/admin.html (login with the seeded admin)

---

## Security Notes

- **JWT:** Admin routes (`PUT /api/issues/:id`) require `Authorization: Bearer <token>`.
- **Secrets:** Never commit `.env`; keep `JWT_SECRET` and `MONGO_URI` out of code.
- **Passwords:** Admin passwords are hashed with bcrypt before storage.

---

## Tech Stack Summary

| Layer   | Technology        |
|---------|-------------------|
| Frontend| HTML, CSS, JS     |
| Backend | Node.js, Express  |
| Database| MongoDB, Mongoose |
| Auth    | JWT, bcryptjs     |
| AI      | Rule-based (keyword + summary) in `aiService.js` |

---

## License

MIT. Use and modify as needed for hackathons and demos.
