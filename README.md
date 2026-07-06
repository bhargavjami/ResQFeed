# ResQFeed

**Rescue Food. Feed Hope.**

ResQFeed is an AI-powered food donation platform that connects Food Donors, NGOs, Volunteers, and Admins to reduce food waste and fight hunger.

## Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend | React, Vite, React Router, Axios |
| Backend | Node.js, Express.js |
| Database | MongoDB |
| Authentication | JWT |
| AI | Ollama API *(upcoming)* |
| Maps | Google Maps API *(upcoming)* |
| Deployment | Docker |

## Project Structure

```
ResQFeed/
├── frontend/          # React + Vite SPA
├── backend/           # Express REST API
├── docker/            # Docker Compose & Dockerfiles
├── docs/              # Product documentation
├── .env.example       # Environment variable template
└── README.md
```

## Prerequisites

- **Node.js** 18+ and npm
- **MongoDB** 6+ (local or Docker)
- **Docker Desktop** *(optional, for containerized deployment)*

## Quick Start (Development)

### 1. Clone and configure environment

```bash
# Backend
cp backend/.env.example backend/.env

# Frontend
cp frontend/.env.example frontend/.env
```

Edit `backend/.env` and set a secure `JWT_SECRET`.

### 2. Start MongoDB

**Option A — Docker:**
```bash
docker run -d --name resqfeed-mongo -p 27017:27017 mongo:7
```

**Option B — Local MongoDB** already running on port 27017.

### 3. Start the backend

```bash
cd backend
npm install
npm run dev
```

API runs at `http://localhost:5000`

Health check: `GET http://localhost:5000/api/health`

### 4. Start the frontend

```bash
cd frontend
npm install
npm run dev
```

App runs at `http://localhost:5173`

### 5. Seed admin user (optional)

Admin accounts cannot be registered via the UI. Create one with:

```bash
cd backend
node scripts/seedAdmin.js
```

Default credentials:
- Email: `admin@resqfeed.com`
- Password: `Admin@12345`

Override with `ADMIN_EMAIL` and `ADMIN_PASSWORD` env vars.

## Docker Deployment

```bash
cd docker
docker compose up --build
```

| Service | URL |
|---------|-----|
| Frontend | http://localhost:3000 |
| Backend API | http://localhost:5000 |
| MongoDB | localhost:27017 |

## Module 1 — Authentication & Dashboards (Current)

### Implemented

- User registration (Donor, NGO, Volunteer)
- Login with JWT
- Role-based access control
- Protected routes
- Role-specific dashboard layouts:
  - Food Donor Dashboard
  - NGO Dashboard
  - Volunteer Dashboard
  - Admin Dashboard
- Premium UI with glassmorphism, responsive layout, loading/empty/error states

### API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | Login and receive JWT |
| GET | `/api/auth/me` | Get current user (protected) |
| GET | `/api/health` | API health check |

### User Roles

| Role | Registration | Dashboard |
|------|-------------|-----------|
| Food Donor | ✅ Public | `/dashboard/donor` |
| NGO | ✅ Public | `/dashboard/ngo` |
| Volunteer | ✅ Public | `/dashboard/volunteer` |
| Admin | ❌ Seed only | `/dashboard/admin` |

## Upcoming Modules

- Donation Service (Create, AI extraction, tracking)
- NGO Matching Service
- Volunteer Management
- Notification Service
- Tracking Service
- Admin Service (user verification, reports)

## License

Proprietary — ResQFeed
