Tech Stack

Frontend: React 18, Vite, Tailwind CSS, React Router

Backend: Node.js, Express.js, SQLite

Authentication: JWT

Quick Start
1. Backend Setup
cd backend
npm run setup    # Installs dependencies and initializes database
cp .env.example .env
npm run dev


Backend runs on: http://localhost:3001

2. Frontend Setup
cd frontend
npm install
npm run dev


Frontend runs on: http://localhost:5173

Test Credentials
Role	Email	Password
Manager	manager@unolo.com
	password123
Employee	rahul@unolo.com
	password123
Employee	priya@unolo.com
	password123
Project Structure
├── backend/
│   ├── config/          # Database configuration
│   ├── middleware/      # Auth middleware
│   ├── routes/          # API routes
│   ├── scripts/         # Database init scripts
│   └── server.js        # Express app entry
├── frontend/
│   ├── src/
│   │   ├── components/  # Reusable components
│   │   ├── pages/       # Page components
│   │   └── utils/       # API helpers
│   └── index.html
├── database/            # SQL schemas (reference only)
├── BUG_FIXES.md         # Bug fix documentation
├── QUESTIONS.md         # Technical & theory answers
├── RESEARCH.md          # Research assignment
└── README.md

API Endpoints
Authentication

POST /api/auth/login – Login

GET /api/auth/me – Get current user

Check-ins

GET /api/checkin/clients – Get assigned clients

POST /api/checkin – Create check-in

PUT /api/checkin/checkout – Checkout

GET /api/checkin/history – Get check-in history

GET /api/checkin/active – Get active check-in

Dashboard

GET /api/dashboard/stats – Manager dashboard stats

GET /api/dashboard/employee – Employee dashboard stats

Reports (Feature B)

GET /api/reports/daily-summary

Query Parameters:

date (required): YYYY-MM-DD

employee_id (optional)

Access: Manager only

Description:
Returns a daily summary of team activity including per-employee check-ins, working hours, clients visited, and team-level aggregates.

Features Implemented
Feature A: Distance-Based Check-in

Calculates distance between employee’s current location and client location

Distance is stored in the database (distance_from_client)

Displays distance during check-in

Shows a warning if distance is greater than 500 meters

Displays distance in attendance history

Feature B: Daily Summary Report API

Manager-only API endpoint

Supports date-based filtering

Optional filtering by employee

Returns per-employee breakdown and team-level statistics

Uses efficient SQL queries to avoid N+1 problems

Notes

The database uses SQLite – no external database setup required

Run npm run init-db to reset the database to its initial state

All required assignment deliverables (BUG_FIXES.md, QUESTIONS.md, RESEARCH.md) are included in the repository