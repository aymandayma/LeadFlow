# LeadFlow — Mini Lead Follow-Up Tracker (Full-Stack CRM)

A clean, lightweight CRM built with **React + Vite + Tailwind CSS** on the frontend and **Node.js + Express + SQLite** on the backend.

## Architecture

```
leadflow/
├── backend/
│   ├── src/
│   │   ├── config/database.js        # SQLite connection, schema & indexes
│   │   ├── controllers/
│   │   │   ├── dashboardController.js
│   │   │   └── leadController.js
│   │   ├── middleware/errorHandler.js
│   │   ├── models/leadModel.js       # Parameterized prepared statements
│   │   ├── routes/
│   │   │   ├── dashboard.js
│   │   │   └── leads.js
│   │   ├── utils/
│   │   │   ├── dateUtils.js          # Asia/Kolkata local YYYY-MM-DD logic
│   │   │   └── validation.js
│   │   └── server.js
│   ├── data/leadflow.sqlite          # Auto-created on startup (gitignored)
│   ├── .env.example
│   └── package.json
├── src/
│   ├── components/                   # Existing CRM UI components
│   ├── services/leadApi.js           # REST API client (VITE_API_BASE_URL)
│   └── App.jsx
├── .env.example
└── package.json
```

> **Note:** Uses Node.js built-in `node:sqlite` (`DatabaseSync`) — requires **Node.js 22.5+ / 24+**.

## Quick Start

### 1. Start the Backend (Port 5000)

```bash
cd backend
cp .env.example .env
npm install
npm start
```

The SQLite database and `leads` table are created automatically on startup at `backend/data/leadflow.sqlite`.

### 2. Start the Frontend (Port 5173)

In a second terminal from the project root:

```bash
cp .env.example .env
npm install
npm run dev
```

Open **http://localhost:5173**.

## Environment Variables

**Root (`.env`)**
```env
VITE_API_BASE_URL=http://localhost:5000/api
```

**Backend (`backend/.env`)**
```env
PORT=5000
FRONTEND_ORIGIN=http://localhost:5173
DB_PATH=./data/leadflow.sqlite
APP_TIMEZONE=Asia/Kolkata
```

## REST API Endpoints

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/health` | Health check (`{ status: "ok", message: "LeadFlow API is running." }`) |
| `GET` | `/api/leads` | List leads (supports `?search=`, `?status=`, `?followUp=`) |
| `GET` | `/api/leads/:id` | Get a single lead by numeric ID |
| `POST` | `/api/leads` | Create a new lead |
| `PUT` | `/api/leads/:id` | Update a lead (preserves omitted fields) |
| `DELETE` | `/api/leads/:id` | Delete a lead |
| `GET` | `/api/dashboard/stats` | Live dashboard statistics from SQLite |

### Follow-Up Classification (`Asia/Kolkata`)
- **overdue:** `followUpDate < today` AND `status` is `New` or `Contacted`
- **due-today:** `followUpDate === today` AND `status` is `New` or `Contacted`
- **upcoming:** `followUpDate > today` AND `status` is `New` or `Contacted`
- **no-date:** No follow-up date assigned (active lead)
- **closed:** `status` is `Won` or `Lost` (never counted as overdue)

### LocalStorage Migration
If you previously saved leads in browser `localStorage` under `leadflow_leads_v1` and your SQLite database is empty, LeadFlow displays a one-time **Migrate to SQLite** banner so existing browser records are never silently discarded.
