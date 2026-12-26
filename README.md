<div align="center">

# <span style="color:#38bdf8">Study</span><span style="color:#fb923c">Mitra</span>

### All-in-One AI-Powered Personal Study, DSA & Productivity Workspace

*One unified, mobile-ready workspace to manage your **notes, tasks, DSA practice, job hunt, concepts, calendar, and AI study plans**.*

![Python](https://img.shields.io/badge/Python-3.11+-3776AB?style=for-the-badge&logo=python&logoColor=white)
![FastAPI](https://img.shields.io/badge/FastAPI-0.115+-009688?style=for-the-badge&logo=fastapi&logoColor=white)
![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-7-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![SQLite](https://img.shields.io/badge/SQLite-SQLAlchemy_2.0-003B57?style=for-the-badge&logo=sqlite&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-Ready-2496ED?style=for-the-badge&logo=docker&logoColor=white)

</div>

---

## Table of Contents

- [What is StudyMitra?](#what-is-studymitra)
- [Features & Modules (What's Inside)](#features--modules-whats-inside)
- [Mobile Support & Local Network Access](#mobile-support--local-network-access)
- [System Architecture](#system-architecture)
- [Project Structure](#project-structure)
- [Tech Stack](#tech-stack)
- [API Endpoints Reference](#api-endpoints-reference)
- [Quick Start (Local Setup)](#quick-start-local-setup)
- [Environment Variables](#environment-variables)
- [Docker & Production Deployment](#docker--production-deployment)
- [Testing & Verification](#testing--verification)
- [Keyboard Shortcuts & Tips](#keyboard-shortcuts--tips)
- [Important Notes](#important-notes)

---

## What is StudyMitra?

**StudyMitra** is a full-stack personal productivity and study companion built with **FastAPI**, **React 19**, **TypeScript**, and **SQLite**. Instead of juggling separate apps for notes, to-dos, LeetCode/DSA tracking, job applications, and scheduling, StudyMitra connects everything inside a single dark-mode glassmorphic workspace (with light mode toggle) that works smoothly on both **desktop and mobile**.

Every module talks to the same local SQLite database through a clean REST API, and production builds are packaged into a single Docker container where FastAPI serves both the API and the compiled React frontend.

---

## Features & Modules (What's Inside)

StudyMitra includes **9 integrated views** accessible from the sidebar (or slide-out drawer on mobile):

| Module | What It Does |
| :--- | :--- |
| **🏠 Home (Dashboard)** | Live KPI overview (tasks due, in-progress items, saved notes, completion rate, job hunt stats), priority action items with inline completion, recently edited notes, and quick navigation. |
| **💼 Job Hunt Tracker** | Track job applications with company, role, status, applied date, and notes. Includes search, status/date filtering, quick-add form, and aggregate pipeline statistics. |
| **✅ Tasks & Projects** | Switch between **List View** and **Kanban Board** (To Do, In Progress, Completed, Deferred). Supports priorities (`low`, `medium`, `high`, `urgent`), categories, due dates, filters, and nested **subtasks**. |
| **📝 Notes & Documents** | 3-pane workspace with **Folders**, **Filterable Notes List**, and **Markdown Editor**. Features color-coded folders, tags, pinning, favorites, autosave, soft-delete **Trash & Restore**, and permanent delete. On mobile, switches cleanly between panes. |
| **📅 Calendar & Scheduler** | Month and Week agenda views with event types, **conflict detection** before scheduling overlaps, and **one-click auto-scheduling** for DSA revision sessions. |
| **📚 Concepts Library** | Built-in structured reference library of core computer science / interview concepts. Save any concept directly into your Notes with one click. |
| **💻 DSA Practice Tracker** | Track problems by topic, difficulty, and status (`solved`, `attempted`, revision queue). Create linked study notes straight from a problem and **auto-schedule spaced revisions** onto the calendar. |
| **🤖 AI Assistant & Planner** | Available both as a **full page** and as a **slide-over drawer** from any screen (`Ask AI`). Generates study plans (including 90-day / 30-day plans), explains patterns, and lets you **apply plans directly to your Calendar, Notes, or Tasks**. Supports optional **OpenAI (`gpt-4o` / `gpt-4o-mini`)** with your own API key stored locally in the browser (or server-side via `.env`), plus built-in fallback planning. |
| **⚙️ Settings** | Manage workspace preferences, dark/light theme, AI configuration, and local workspace data. |

### UI & Design Highlights
- **StudyMitra Branding:** Custom two-tone wordmark (`Study` in cyan-blue, `Mitra` in amber-orange-rose) set in the **`Syne`** display font with a matching **`GraduationCap`** logo.
- **Glassmorphic Dark Theme + Light Theme:** Toggle instantly from the header bar.
- **Global Search:** Quickly jump across notes, tasks, and job applications from the header (`Ctrl/Cmd + K`).

---

## Mobile Support & Local Network Access

StudyMitra is built to work cleanly on phones and tablets:
- **Responsive Layout:** Collapsible slide-out navigation drawer with backdrop, compact mobile header wordmark, adaptive grids, and horizontally scrollable Kanban/Week views.
- **Touch-Friendly UI:** Bottom-sheet style modals (`max-height: 92dvh`), `16px` input sizing (prevents iOS auto-zoom), momentum scrolling, and notched-screen safe-area insets (`viewport-fit=cover`).
- **Mobile Notes View:** Dedicated pane switcher bar for folders, list, and editor.

### Open on Your Phone (Same Wi-Fi)
`frontend/vite.config.ts` is configured with `host: true` so Vite exposes your dev server on your local network and proxies `/api` calls to FastAPI automatically.

1. Start the project on your computer (`./start.sh` or separate terminals).
2. Look at the Vite terminal output for the **`Network:`** URL (e.g., `http://192.168.x.x:5173/`).
3. Open that URL in Safari or Chrome on your phone (connected to the same Wi-Fi).
4. *(Optional)* Tap **Share → Add to Home Screen** (iOS) or **Menu → Install app** (Android) to use StudyMitra full-screen like a native app.

---

## System Architecture

```mermaid
flowchart LR
    subgraph Client["Frontend (React 19 + TypeScript + Vite)"]
        UI["9 Views + Modals + AI Drawer"]
        APIClient["Typed API Client (src/services/api.ts)"]
    end

    subgraph Server["Backend (FastAPI + Python)"]
        Routers["REST Routers (/api/*)"]
        Services["Service Layer"]
        ORM["SQLAlchemy 2.0 ORM"]
        Static["SPA Static Host (frontend/dist)"]
    end

    DB[("SQLite Database\nworkspace.db")]
    LLM["OpenAI API\n(Optional)"]

    UI --> APIClient
    APIClient -->|"HTTP / JSON"| Routers
    Routers --> Services
    Services --> ORM
    ORM --> DB
    Services -.->|"Optional"| LLM
    Server -->|"Production Single-Port"| Static
```

- **In development:** Vite (`:5173`) serves the React app with HMR and proxies `/api/*` to FastAPI (`:8000`).
- **In production (Docker):** FastAPI (`:8000` / `$PORT`) serves **both** the `/api/*` endpoints and the compiled React SPA from `frontend/dist`.

---

## Project Structure

```text
StudyMItra/
├── backend/
│   ├── app/
│   │   ├── config.py              # Pydantic settings, env loading, data directories
│   │   ├── database.py            # SQLAlchemy engine, session maker, Base
│   │   ├── main.py                # FastAPI app, CORS, routers, static SPA serving
│   │   ├── seed.py                # Initial seed data for fresh databases
│   │   ├── models/                # SQLAlchemy ORM models
│   │   │   ├── calendar.py        # CalendarEvent
│   │   │   ├── dsa.py             # DSAProblem
│   │   │   ├── job.py             # JobApplication
│   │   │   ├── note.py            # Folder, Note
│   │   │   └── task.py            # Task, Subtask
│   │   ├── schemas/               # Pydantic v2 request/response schemas
│   │   │   ├── ai.py
│   │   │   ├── calendar.py
│   │   │   ├── dashboard.py
│   │   │   ├── dsa.py
│   │   │   ├── job.py
│   │   │   ├── note.py
│   │   │   └── task.py
│   │   ├── services/              # Business logic layer
│   │   │   ├── ai_service.py
│   │   │   ├── calendar_service.py
│   │   │   ├── dashboard_service.py
│   │   │   ├── dsa_service.py
│   │   │   ├── job_service.py
│   │   │   ├── note_service.py
│   │   │   └── task_service.py
│   │   └── routers/               # FastAPI route handlers
│   │       ├── ai.py              # /api/ai
│   │       ├── calendar.py        # /api/calendar
│   │       ├── dashboard.py       # /api/dashboard
│   │       ├── dsa.py             # /api/dsa
│   │       ├── folders.py         # /api/folders
│   │       ├── jobs.py            # /api/jobs
│   │       ├── notes.py           # /api/notes
│   │       └── tasks.py           # /api/tasks
│   ├── tests/                     # Automated pytest test suite
│   ├── requirements.txt           # Python dependencies
│   └── run.py                     # Local Uvicorn dev runner (port 8000, reload=True)
│
├── frontend/
│   ├── public/                    # Static public assets
│   ├── src/
│   │   ├── assets/                # Images & icons
│   │   ├── components/            # Shared UI components
│   │   │   ├── AiAssistantDrawer.tsx
│   │   │   ├── FolderModal.tsx
│   │   │   ├── Header.tsx
│   │   │   ├── Sidebar.tsx
│   │   │   └── TaskModal.tsx
│   │   ├── data/
│   │   │   └── conceptsData.ts    # Built-in CS concepts library data
│   │   ├── pages/                 # Application views
│   │   │   ├── AiAssistantPage.tsx
│   │   │   ├── CalendarPage.tsx
│   │   │   ├── ConceptsPage.tsx
│   │   │   ├── DSAPage.tsx
│   │   │   ├── Dashboard.tsx
│   │   │   ├── JobHuntPage.tsx
│   │   │   ├── NotesPage.tsx
│   │   │   ├── SettingsPage.tsx
│   │   │   └── TasksPage.tsx
│   │   ├── services/
│   │   │   └── api.ts             # Typed REST API client (/api)
│   │   ├── types/
│   │   │   └── index.ts           # Shared TypeScript interfaces
│   │   ├── App.tsx                # Root layout, state sync & view routing
│   │   ├── index.css              # Design system, themes & mobile responsiveness
│   │   └── main.tsx               # React entry point
│   ├── index.html                 # Viewport, PWA meta tags & Google Fonts (Syne, Plus Jakarta Sans, JetBrains Mono)
│   ├── package.json               # Frontend dependencies & npm scripts
│   ├── tsconfig.json              # TypeScript config
│   └── vite.config.ts             # Vite config (host: true, /api proxy)
│
├── .dockerignore                  # Excludes venv, node_modules, .env, local DBs
├── .env.example                   # Sample environment configuration
├── Dockerfile                     # Multi-stage production build (Node -> Python)
├── docker-compose.yml             # One-command container + SQLite volume
├── DEPLOYMENT.md                  # Extended deployment guide
├── start.sh                       # One-command local launcher (backend + frontend)
└── README.md
```

---

## Tech Stack

| Layer | Technology | Purpose |
| :--- | :--- | :--- |
| **Frontend** | React 19, TypeScript, Vite 8 | Component UI, type safety, fast dev/HMR & bundling |
| **Icons & Fonts** | Lucide React, Syne, Plus Jakarta Sans, JetBrains Mono | Consistent icons, distinctive brand typography & code font |
| **Backend** | FastAPI, Uvicorn, Pydantic v2 | High-performance async REST API & OpenAPI docs |
| **Database** | SQLite, SQLAlchemy 2.0 | Zero-setup persistent relational storage |
| **AI (Optional)** | OpenAI SDK (`gpt-4o` / `gpt-4o-mini`) | Study plan generation & Q&A assistant |
| **Testing** | Pytest, HTTPX | Automated backend API testing |
| **Deployment** | Docker (multi-stage), Docker Compose | Single-port production containerization |

---

## API Endpoints Reference

Interactive Swagger docs are available at **`http://127.0.0.1:8000/docs`** when the backend is running.

| Group | Method & Endpoint | Description |
| :--- | :--- | :--- |
| **Health** | `GET /api/health` | Service health check (`status`, `app`, `version`) |
| **Dashboard** | `GET /api/dashboard/stats` | Aggregated workspace metrics & overview |
| **Folders** | `GET /api/folders`, `POST /api/folders`, `DELETE /api/folders/{id}` | Manage note folders |
| **Notes** | `GET /api/notes`, `GET /api/notes/{id}`, `POST /api/notes`, `PUT /api/notes/{id}`, `DELETE /api/notes/{id}?permanent=bool`, `POST /api/notes/{id}/restore`, `GET /api/notes/tags/all` | Full note CRUD, filters, trash/restore & tags |
| **Tasks** | `GET /api/tasks`, `GET /api/tasks/{id}`, `POST /api/tasks`, `PUT /api/tasks/{id}`, `DELETE /api/tasks/{id}`, `POST /api/tasks/{id}/toggle` | Task CRUD, filtering & completion toggle |
| **Subtasks** | `POST /api/tasks/{taskId}/subtasks`, `PUT /api/tasks/subtasks/{subtaskId}/toggle`, `DELETE /api/tasks/subtasks/{subtaskId}` | Nested task subtasks |
| **DSA** | `GET /api/dsa`, `GET /api/dsa/stats`, `GET /api/dsa/{id}`, `POST /api/dsa`, `PUT /api/dsa/{id}`, `DELETE /api/dsa/{id}`, `POST /api/dsa/{id}/toggle-solved` | DSA problem tracking & stats |
| **Calendar** | `GET /api/calendar`, `POST /api/calendar`, `PUT /api/calendar/{id}`, `DELETE /api/calendar/{id}`, `POST /api/calendar/check-conflicts`, `POST /api/calendar/auto-schedule` | Events, conflict detection & revision scheduling |
| **AI** | `POST /api/ai/chat`, `POST /api/ai/apply-plan-to-calendar`, `POST /api/ai/save-plan-to-notes`, `POST /api/ai/import-plan-tasks` | AI chat & one-click plan import |
| **Jobs** | `GET /api/jobs`, `GET /api/jobs/stats`, `POST /api/jobs`, `PUT /api/jobs/{id}`, `DELETE /api/jobs/{id}` | Job application tracking & pipeline stats |

---

## Quick Start (Local Setup)

### Prerequisites
- **Python 3.11+**
- **Node.js 18+** and **npm**

### Option 1: One-Command Launch (`start.sh`)

```bash
chmod +x start.sh
./start.sh
```

This automatically creates/activates `backend/.venv`, installs dependencies if missing, starts FastAPI on `:8000`, and starts Vite on `:5173`.

### Option 2: Run Backend & Frontend Separately

**Terminal 1 — Backend**
```bash
python3 -m venv backend/.venv
source backend/.venv/bin/activate
pip install -r backend/requirements.txt
python backend/run.py
```

**Terminal 2 — Frontend**
```bash
cd frontend
npm install
npm run dev
```

### Local URLs
| Service | URL |
| :--- | :--- |
| Frontend (Desktop) | `http://localhost:5173` |
| Frontend (Mobile / Same Wi-Fi) | `http://<your-lan-ip>:5173` *(printed by Vite)* |
| Backend API | `http://127.0.0.1:8000` |
| Interactive API Docs (Swagger) | `http://127.0.0.1:8000/docs` |

---

## Environment Variables

Copy `.env.example` to `.env` and customize as needed:

| Variable | Default | Description |
| :--- | :--- | :--- |
| `APP_NAME` | `"StudyMitra"` *(set in `.env`)* | Display name returned by `/api/health` and FastAPI docs |
| `APP_VERSION` | `"1.0.0"` | Application version string |
| `DEBUG` | `True` (`False` in prod) | Enables debug mode |
| `DATABASE_URL` | `sqlite:///./backend/workspace.db` | SQLAlchemy database connection URL |
| `OPENAI_API_KEY` | `""` | Optional server-side OpenAI API key for AI Assistant |
| `OPENAI_MODEL` | `"gpt-4o-mini"` | Default OpenAI model (`gpt-4o`, `gpt-4o-mini`, etc.) |

---

## Docker & Production Deployment

### Run with Docker Compose

```bash
docker compose up --build -d
```

- Opens on **`http://localhost:8000`** (single port serving both API and frontend).
- Persists SQLite data on your host via the volume `./backend/data:/app/backend/data`.
- Includes a built-in `/api/health` Docker healthcheck.

### Cloud Platforms (Render, Railway, Fly.io, etc.)
- The multi-stage [Dockerfile](Dockerfile) respects the platform `$PORT` variable automatically.
- **Important for data persistence:** Mount a **persistent disk/volume** at `/app/backend/data` and set:
  ```env
  DATABASE_URL=sqlite:////app/backend/data/workspace.db
  DEBUG=False
  ```
- See [DEPLOYMENT.md](DEPLOYMENT.md) for more platform-specific guidance.

---

## Testing & Verification

**Backend tests (pytest):**
```bash
source backend/.venv/bin/activate
PYTHONPATH=. pytest backend/tests -v
```

**Frontend production build & TypeScript check:**
```bash
npm --prefix frontend run build
```

**Frontend lint:**
```bash
npm --prefix frontend run lint
```

---

## Keyboard Shortcuts & Tips

| Shortcut / Control | Action |
| :--- | :--- |
| `Ctrl + K` / `Cmd + K` | Focus global search bar |
| **Sun / Moon** icon (header) | Toggle Dark / Light theme |
| **Ask AI** button (header) | Open the slide-over AI Assistant drawer from any page |
| **Menu** button (mobile) | Open/close the slide-out navigation drawer |

---

## Important Notes

- **Privacy & Authentication:** StudyMitra is currently designed as a **personal workspace** without built-in user login/authentication. Keep deployed URLs private or place them behind an auth proxy before exposing them publicly.
- **Secrets:** Never commit `.env` or API keys to Git. OpenAI keys entered inside the AI Assistant UI modal are stored locally in your browser.
- **Backup:** All your data lives in the SQLite database file (`workspace.db`), so backing up that single file preserves your notes, tasks, DSA problems, calendar events, and job applications.

---

<div align="center">

Built with ❤️ using **FastAPI**, **React 19**, **TypeScript**, and **SQLite**.

</div>
