# 🚀 Deployment Guide — StudyAI+ Productivity Workspace

This guide explains how to deploy your complete application to the web so that anyone (or you on any device) can access it 24/7.

---

## 🎯 Architecture Summary for Production

Your application is built with:
- **Frontend**: React 19 + TypeScript + Vite (`frontend/`)
- **Backend**: FastAPI + SQLAlchemy + SQLite / PostgreSQL + Uvicorn (`backend/`)
- **Single-Port Mode (Enabled)**: In production, FastAPI automatically serves the built frontend (`frontend/dist`) and all REST APIs (`/api/...`) from a **single port**. This means you only need to deploy **one service**!

---

## 🌟 Option 1: Render.com (Recommended — Quick & Free Tier)

Render is the easiest cloud platform for hosting FastAPI web services with continuous deployment from GitHub.

### Step 1: Push Code to GitHub
```bash
git init
git add .
git commit -m "Complete StudyAI+ workspace with curated LeetCode DSA and GPT assistant"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO_NAME.git
git push -u origin main
```

### Step 2: Create a Web Service on Render
1. Go to [Render Dashboard](https://dashboard.render.com/) and click **New +** → **Web Service**.
2. Connect your GitHub repository.
3. Configure settings:
   - **Name**: `studyai-workspace`
   - **Region**: Choose closest to you (e.g., Singapore, Frankfurt, Oregon)
   - **Runtime**: **Python 3**
   - **Build Command**:
     ```bash
     npm --prefix frontend install && npm --prefix frontend run build && pip install -r backend/requirements.txt
     ```
   - **Start Command**:
     ```bash
     uvicorn backend.app.main:app --host 0.0.0.0 --port $PORT
     ```
   - **Instance Type**: Free

### Step 3: Add Environment Variables
Under the **Environment** tab on Render, add:
- `PYTHONPATH`: `.`
- `OPENAI_API_KEY`: *(Your optional OpenAI key, or leave blank to use the built-in precision planner)*
- `OPENAI_MODEL`: `gpt-4o-mini`
- `DATABASE_URL`: `sqlite:///./backend/data/workspace.db`

### Step 4: Add Persistent Disk (To Keep Notes & Tasks Safe)
1. In the service settings, go to **Disks** → **Add Disk**.
2. Mount Path: `/app/backend/data` (or `backend/data`).
3. Size: `1 GB`.

Click **Deploy**! Once completed, you will receive a free public URL: `https://studyai-workspace.onrender.com`.

---

## 🚂 Option 2: Railway.app (Automatic Docker Deployment)

Railway automatically detects your repository's `Dockerfile` and builds both frontend and backend automatically.

1. Go to [Railway.app](https://railway.app/) and sign in with GitHub.
2. Click **New Project** → **Deploy from GitHub repo**.
3. Select this repository.
4. Railway will automatically pick up the [Dockerfile](file:///Users/kondasanijashwanth/Desktop/AI%20AGENT/Dockerfile).
5. In **Variables**, add:
   - `OPENAI_API_KEY`: `your-key`
   - `PORT`: `8000`
6. Click **Generate Domain** in **Settings** → **Networking**.
Your site is live instantly with an SSL HTTPS domain!

---

## 🐳 Option 3: Docker & Self-Hosted VPS (AWS EC2 / DigitalOcean / Linode / Hetzner)

If you have a Linux server (Ubuntu/Debian) or want to run on your own machine:

### 1. Install Docker & Docker Compose
```bash
sudo apt update && sudo apt install -y docker.io docker-compose-plugin
```

### 2. Clone Repository & Setup Environment
```bash
git clone https://github.com/YOUR_USERNAME/YOUR_REPO.git
cd "AI AGENT"
cp .env.example .env
nano .env   # (Optional: paste your OPENAI_API_KEY)
```

### 3. Launch with Docker Compose
```bash
docker compose up -d --build
```

### 4. Verify
```bash
docker compose ps
curl http://localhost:8000/api/health
```
Your workspace is now live on `http://YOUR_SERVER_IP:8000`!

---

## ⚡ Option 4: Split Hosting (Vercel for Frontend + Render for Backend)

If you prefer hosting the frontend on Vercel's global edge network:

### Backend (Render or Railway):
Deploy the backend following **Option 1**, exposing your API at `https://your-api.onrender.com`.

### Frontend (Vercel):
1. In `frontend/src/services/api.ts`, change `API_BASE` or set Vite proxy:
   ```ts
   const API_BASE = import.meta.env.VITE_API_BASE_URL || '/api';
   ```
2. Push to GitHub and import the repository into [Vercel](https://vercel.com).
3. Set **Root Directory** to `frontend`.
4. In **Environment Variables**, add:
   - `VITE_API_BASE_URL`: `https://your-api.onrender.com/api`
5. Click **Deploy**.

---

## 🛡️ Pre-Deployment Checklist

- [x] Run backend automated tests:
  ```bash
  PYTHONPATH=. backend/.venv/bin/pytest backend/tests -v
  ```
- [x] Test production bundle build:
  ```bash
  npm --prefix frontend run build
  ```
- [x] Verify single-port serving:
  ```bash
  curl -s http://127.0.0.1:8000/api/health
  curl -s http://127.0.0.1:8000/
  ```
- [x] Confirm `.env` is listed in `.gitignore` so your private API keys are never pushed to public GitHub.
