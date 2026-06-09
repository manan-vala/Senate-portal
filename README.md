# Students' Senate Portal

A full-stack web portal for the **Students' Gymkhana Council, IIT Guwahati**. It streamlines senate operations: agenda submission, meeting scheduling, agenda review, minutes publishing, and in-app notifications.

## Features

- **Public home page** — upcoming meeting deadlines, calendar, and submission status
- **Agenda workflow** — senators and general secretaries submit agendas with document uploads; the VP reviews and approves them
- **Meeting management** — create senate meetings, open/close submissions, schedule sessions, and post announcements
- **Minutes** — upload and browse published meeting minutes
- **Notifications** — role-targeted announcements and meeting updates
- **Microsoft sign-in** — OAuth via Microsoft Graph for `@iitg.ac.in` accounts
- **Role-based access** — VP, General Secretary (GS), Senator, and Campus Janta (public student) views

## Tech Stack

| Layer    | Technologies |
|----------|--------------|
| Frontend | React 19, Vite, React Router, Tailwind CSS, Axios |
| Backend  | Node.js, Express 5, MongoDB (Mongoose) |
| Auth     | Microsoft Graph OAuth, JWT session tokens |
| Uploads  | Multer (PDF, DOC, DOCX with content validation) |

## Project Structure

```
Students-Senate-Portal/
├── .github/
│   └── workflows/
│       └── deploy.dev.yml          # CI: SSH deploy to SWC dev server on push to main
│
├── backend/                        # Express REST API
│   ├── config/
│   │   └── db.js                   # MongoDB connection
│   ├── controllers/                # Business logic per resource
│   │   ├── AgendaController.js
│   │   ├── authController.js
│   │   ├── MinutesController.js
│   │   ├── NotificationController.js
│   │   ├── senateMeetingController.js
│   │   └── userController.js
│   ├── middleware/
│   │   ├── authMiddleware.js       # JWT verification (protect)
│   │   ├── roleMiddleware.js       # Role-based route guards
│   │   ├── error.js                # Global error handlers
│   │   ├── serveUploads.js         # Secure file serving
│   │   └── uploadpdf.js            # Multer upload config
│   ├── models/                     # Mongoose schemas
│   │   ├── Agenda.js
│   │   ├── Minutes.js
│   │   ├── Notification.js
│   │   ├── Senatemeeting.js
│   │   └── User.js
│   ├── routes/                     # API route definitions
│   │   ├── agendaRoutes.js
│   │   ├── authRoutes.js
│   │   ├── minutesRoutes.js
│   │   ├── notificationRoutes.js
│   │   ├── senateMeetingRoutes.js
│   │   └── userRoutes.js
│   ├── utils/                      # Auth tokens, notifications, uploads, role parsing
│   ├── uploads/                    # Stored agenda & minutes files (gitignored)
│   ├── server.js                   # App entry point
│   ├── Dockerfile
│   ├── docker-compose.dev.yml
│   ├── docker-compose.prod.yml
│   └── .env.example
│
└── frontend/                       # React SPA (Vite)
    ├── public/                     # Static assets served as-is
    │   ├── logo.png
    │   ├── swc.png
    │   └── images/                 # Home background, IITG logo, etc.
    ├── src/
    │   ├── api/
    │   │   ├── setupAxios.js       # Base URL, interceptors, global loader
    │   │   └── loadingManager.js
    │   ├── components/
    │   │   ├── Footer/             # Site footer with quick links
    │   │   ├── GlobalLoader/       # App-wide loading indicator
    │   │   ├── MainBody/           # Home widgets (cards, calendar, how-it-works)
    │   │   ├── Navbar/             # Top nav + notification dropdown
    │   │   ├── Overview/           # Dashboard stats cards
    │   │   ├── ProtectedRoute.jsx  # Role-gated route wrapper
    │   │   └── UserAvatar.jsx
    │   ├── context/                # React context (loading, store)
    │   ├── hooks/                  # Data hooks (agendas, meetings, minutes, notifications)
    │   ├── layouts/
    │   │   ├── PublicLayout.jsx    # Navbar + footer shell for public pages
    │   │   └── VpLayout.jsx        # VP dashboard shell
    │   ├── pages/
    │   │   ├── Home/               # Public landing page
    │   │   ├── Login/              # Microsoft sign-in
    │   │   ├── MemberDashboard/    # GS & Senator dashboard
    │   │   ├── Minutes/            # Public minutes viewer
    │   │   ├── SenateMeetings/     # Public meetings archive
    │   │   ├── Submitagenda/       # Agenda submit & edit forms
    │   │   ├── vp-dashboard/       # VP nested routes, modals, registry
    │   │   └── AuthHandler.jsx     # OAuth callback token handler
    │   ├── utils/                  # Auth, uploads, meeting dates, publicUrl
    │   ├── App.jsx                 # Route table
    │   └── main.jsx                # React entry + router basename
    ├── Dockerfile
    ├── docker-compose.dev.yml
    ├── docker-compose.prod.yml
    ├── vite.config.js              # Dev proxy for /api and /uploads
    └── .env.example
```

### Where to look

| Area | Path | Purpose |
|------|------|---------|
| API entry | `backend/server.js` | Mounts routes, CORS, uploads, health check |
| Auth | `backend/routes/authRoutes.js` | Microsoft OAuth login & callback |
| Meetings | `backend/controllers/senateMeetingController.js` | Meeting lifecycle (open → review → scheduled → completed) |
| Agendas | `backend/controllers/AgendaController.js` | Submission, review, discussion notes |
| Frontend routes | `frontend/src/App.jsx` | All public, member, and VP routes |
| VP dashboard | `frontend/src/pages/vp-dashboard/` | Meeting management, agenda review, minutes upload |
| API client | `frontend/src/api/setupAxios.js` | Axios config for local proxy and deployed backend URL |

## Prerequisites

- [Node.js](https://nodejs.org/) 18+ (Docker images use Node 24)
- [MongoDB](https://www.mongodb.com/) running locally or a remote `MONGO_URI`
- A Microsoft Entra (Azure AD) app registration for OAuth (see [Environment Variables](#environment-variables))

## Local Development

### 1. Clone and install dependencies

```bash
git clone <repository-url>
cd Students-Senate-Portal

cd backend && npm install
cd ../frontend && npm install
```

### 2. Configure environment variables

Copy the example env files and fill in your values:

```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
```

See [Environment Variables](#environment-variables) for details.

### 3. Start MongoDB

Ensure MongoDB is running. The backend defaults to:

```
mongodb://127.0.0.1:27017/senate_portal
```

### 4. Run the backend

```bash
cd backend
npm run dev
```

The API starts on **http://localhost:5000**. Verify with `GET /health`.

### 5. Run the frontend

In a separate terminal:

```bash
cd frontend
npm run dev
```

The app opens at **http://localhost:5173**. Vite proxies `/api` and `/uploads` to the backend.

## Environment Variables

### Backend (`backend/.env`)

| Variable | Description |
|----------|-------------|
| `PORT` | API port (default: `5000`) |
| `MONGO_URI` | MongoDB connection string |
| `NODE_ENV` | `development` or `production` |
| `MICROSOFT_GRAPH_CLIENT_ID` | Azure app client ID |
| `MICROSOFT_GRAPH_CLIENT_SECRET` | Azure app client secret |
| `MICROSOFT_GRAPH_TENANT_ID` | Azure tenant ID |
| `MICROSOFT_GRAPH_REDIRECT_URI` | OAuth callback URL (e.g. `http://localhost:5000/auth/microsoft/callback`) |
| `AUTH_TOKEN_SECRET` | Secret for signing JWT auth tokens |
| `CLIENT_URL` | Allowed frontend origin(s), comma-separated in production |
| `VP_EMAILS` | Comma-separated VP emails (grants `vp` role on login) |
| `GS_EMAILS` | Comma-separated GS emails |
| `SENATOR_EMAILS` | Comma-separated senator emails |

Only emails listed in the role env vars can sign in. All users must use an `@iitg.ac.in` address.

### Frontend (`frontend/.env`)

| Variable | Description |
|----------|-------------|
| `VITE_BACKEND_URL` | Backend URL used for Microsoft login redirect (e.g. `http://localhost:5000`) |
| `VITE_BASE` | Base path for deployed builds (default: `/`) |
| `VITE_MOCK_ROLE` | Optional dev-only mock role (`vp`, `gs`, or `senator`) when not signed in |

## User Roles

| Role | Access |
|------|--------|
| **VP** | Full dashboard: manage meetings, review agendas, upload minutes, send notifications |
| **GS / Senator** | Submit and edit own agendas, member dashboard |
| **Campus Janta** | Public pages; campus-facing submission flows |

## How the Project Works

The portal is a **React SPA** (frontend) talking to an **Express REST API** (backend) backed by **MongoDB**. File uploads (agenda documents, minutes PDFs/DOCs) are stored on disk and served through the `/uploads` route with content-type validation.

```
┌─────────────┐     /api/* (dev proxy)      ┌──────────────┐     Mongoose      ┌──────────┐
│   React     │ ──────────────────────────► │   Express    │ ────────────────► │ MongoDB  │
│  Frontend   │     Bearer JWT token        │   Backend    │                   │          │
└─────────────┘                             └──────────────┘                   └──────────┘
      │                                            │
      │  Microsoft OAuth redirect                    │  /uploads (PDF, DOC, DOCX)
      └────────────────────────────────────────────┘
```

### Request flow

1. The frontend calls API routes via Axios. In development, Vite proxies `/api` requests to `http://localhost:5000`.
2. Protected routes send a **JWT** in the `Authorization: Bearer <token>` header (stored in `localStorage` after login).
3. The backend `protect` middleware verifies the token and attaches `req.user` (id, email, role).
4. `roleMiddleware` on each route checks whether the user's role is allowed for that action.
5. MongoDB stores users, meetings, agendas, minutes, and notifications. Uploaded files are saved under `backend/uploads/`.

### Main data models

| Model | Purpose |
|-------|---------|
| **User** | Microsoft-linked account with role (`vp`, `gs`, `senator`, `campus_janta`) |
| **SenateMeeting** | A senate cycle with submission window, meeting date, and status |
| **Agenda** | A submitted item linked to a meeting, with documents and review status |
| **Minutes** | Structured post-meeting record generated from finalized agendas |
| **Notification** | In-app alerts for meeting and agenda events |

## Authentication Flow

Only `@iitg.ac.in` emails listed in `VP_EMAILS`, `GS_EMAILS`, or `SENATOR_EMAILS` can sign in. Role is assigned automatically from those lists on first login.

```
User clicks "Login"
       │
       ▼
Frontend redirects to GET /auth/microsoft
       │
       ▼
Microsoft Entra OAuth (login.microsoftonline.com)
       │
       ▼
GET /auth/microsoft/callback  (backend exchanges code for token)
       │
       ├── Email not in role list ──► /login?error=unauthorized
       │
       └── Email authorized
              │
              ▼
       User upserted in MongoDB, JWT signed
              │
              ▼
       Redirect to /auth/handle?token=...&redirect=...
              │
              ▼
       Frontend stores token, redirects by role:
         • VP      → /vp-dashboard
         • GS/Senator → /dashboard
         • Others  → /
```

In development, `VITE_MOCK_ROLE` can simulate a role without signing in. The backend `protect` middleware falls back to mock headers when no token is present.

## End-to-End Workflow

This is the full senate cycle the portal supports, from opening submissions to publishing minutes.

```
┌──────────────────┐
│ 1. VP creates    │
│    meeting       │  status: draft
└────────┬─────────┘
         ▼
┌──────────────────┐
│ 2. VP opens      │
│    submissions   │  status: open  →  members notified
└────────┬─────────┘
         ▼
┌──────────────────┐
│ 3. GS / Senators │
│    submit agendas│  status: submitted  (only while meeting is open)
└────────┬─────────┘
         ▼
┌──────────────────┐
│ 4. VP closes     │
│    submissions   │  status: review
└────────┬─────────┘
         ▼
┌──────────────────┐
│ 5. VP reviews    │
│    each agenda   │  accept → reject → merge → finalise
└────────┬─────────┘
         ▼
┌──────────────────┐
│ 6. VP schedules  │
│    the meeting   │  status: scheduled  →  members notified
└────────┬─────────┘
         ▼
┌──────────────────┐
│ 7. Senate meets  │  (offline — outside the portal)
└────────┬─────────┘
         ▼
┌──────────────────┐
│ 8. VP records    │
│    discussion    │  discussion notes, consensus, plan of action
└────────┬─────────┘
         ▼
┌──────────────────┐
│ 9. VP generates  │
│    & publishes   │  minutes built from agendas → meeting: completed
│    minutes       │
└──────────────────┘
```

### Step-by-step

| Step | Who | What happens |
|------|-----|--------------|
| **1. Create meeting** | VP | Sets title, meeting number, type (Senate or SEC), submission window, date, time, and venue. Meeting starts in `draft`. |
| **2. Open submissions** | VP | Moves meeting to `open`. Eligible members are notified. Home page shows the deadline and calendar. |
| **3. Submit agendas** | GS / Senator (see meeting type) | Upload a main document (required) and up to 5 supporting files. Agenda is linked to the open meeting and gets an auto-generated ID like `AGD-2026-042`. |
| **4. Close submissions** | VP | Moves meeting to `review`. No new agendas can be submitted. |
| **5. Review agendas** | VP | Accept (assign item number), reject, merge into another agenda, or finalise accepted items for the official agenda. |
| **6. Schedule meeting** | VP | Moves meeting to `scheduled` once the agenda is ready. Members receive a notification. |
| **7. Senate meeting** | All | Discussion happens in person; the portal does not host live meetings. |
| **8. Post-meeting notes** | VP | Adds discussion notes, consensus, and plan of action per agenda item. |
| **9. Minutes** | VP | Generates minutes from finalized agendas, optionally uploads a PDF/DOC, then publishes. Meeting moves to `completed`. |

## Meeting Lifecycle

Each `SenateMeeting` moves through a fixed set of statuses. Only the VP can advance the lifecycle.

```
draft ──open──► open ──close──► review ──schedule──► scheduled ──publish minutes──► completed
  │                │                  │                      │
  │                │                  │                      └── visible on public /senate-meetings
  │                │                  └── VP reviews & finalises agendas
  │                └── GS/Senators submit agendas
  └── VP configures dates, venue, meeting type
```

| Status | Meaning |
|--------|---------|
| `draft` | Meeting created; not yet accepting submissions. VP can still edit details. |
| `open` | Submission window is active. Members can submit agendas until the deadline. |
| `review` | Submissions closed. VP reviews and finalises the agenda. |
| `scheduled` | Meeting date confirmed. Awaiting the actual senate session. |
| `completed` | Minutes published. Meeting appears in the public archive. |

**Visibility by role:** VP sees all statuses. GS and Senators see `open`, `review`, `scheduled`, and `completed`. Campus Janta and unauthenticated users only see `completed` meetings on public pages.

## Agenda Lifecycle

Each agenda progresses independently through review states.

```
submitted ──► under_review ──► accepted ──► finalised
                  │                │
                  ├── rejected     └── merged (into another agenda)
                  └── merged
```

| Status | Meaning |
|--------|---------|
| `submitted` | Newly uploaded by a GS or Senator. |
| `under_review` | VP is actively reviewing. |
| `accepted` | Approved; item number may be assigned. |
| `finalised` | Included in the official meeting agenda (requires item number). |
| `rejected` | Not included in the meeting. |
| `merged` | Combined into another agenda (`mergedInto` reference). |

**VP review actions:** `accept`, `reject`, `merge`, `finalise` — each updates status and optionally sets `itemNumber` or `vpRemarks`.

**Submitter edits:** GS and Senators can update their own agenda's title, description, board, and files while the meeting is still open.

## Meeting Types

Two meeting types control who can submit agendas and who gets notified.

| Type | Who can submit | Who is notified |
|------|----------------|---------------|
| **Senate** (`senate`) | VP, GS, and Senators | Senators, VP, GS |
| **SEC** (`sec`) | VP and GS only | VP and GS (Senators are notified but cannot submit) |

SEC meetings are used when only General Secretaries and the VP need to submit items; Senators receive notifications but are blocked from uploading.

## Minutes Workflow

After a scheduled meeting, the VP uses the minutes module to close out the cycle.

1. **Record discussion** — For each finalised agenda, the VP adds `discussionNotes`, `consensus`, and `planOfAction`.
2. **Generate minutes** — `POST /minutes/:senateId/generate` aggregates all agendas for the meeting into a structured `Minutes` document with ordered items.
3. **Upload file (optional)** — VP can attach a formatted PDF or DOC version.
4. **Publish** — Publishing sets `isPublished: true` and marks the meeting `completed`. Published minutes appear on the public `/minutes` page.

## Notifications

The backend sends in-app notifications automatically on key events:

- Submission window opens or closes
- Submission deadline or meeting details change
- Meeting is scheduled
- VP posts a meeting announcement
- Minutes are published

Notifications are role-targeted based on meeting type (Senate vs SEC).

## API Overview

| Prefix | Purpose |
|--------|---------|
| `/auth` | Microsoft OAuth login and session handling |
| `/senate-meetings` | Meeting CRUD, submission windows, announcements |
| `/agendas` | Agenda submission, review, and discussion |
| `/minutes` | Meeting minutes upload and retrieval |
| `/notifications` | User and broadcast notifications |
| `/users` | User profile and preferences |
| `/uploads` | Served agenda and minutes documents |
| `/health` | Health check |

## Docker

Both services include Dockerfiles and compose files for dev and production deployments.

**Backend**

```bash
cd backend
docker compose -f docker-compose.dev.yml up --build
```

**Frontend**

```bash
cd frontend
docker compose -f docker-compose.dev.yml up --build
```

Production compose files and build args (`VITE_BASE`, `VITE_BACKEND_URL`) are configured for the IITG SWC deployment path.

## Scripts

### Backend

| Command | Description |
|---------|-------------|
| `npm run dev` | Start with nodemon (hot reload) |
| `npm start` | Start production server |
| `npm run lint` | Syntax check |

### Frontend

| Command | Description |
|---------|-------------|
| `npm run dev` | Start Vite dev server |
| `npm run build` | Production build to `dist/` |
| `npm run preview` | Preview production build |
| `npm run lint` | Run ESLint |

## License

ISC
