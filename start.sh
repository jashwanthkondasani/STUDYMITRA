#!/bin/bash
# Nexus AI - Personal Productivity Workspace Launcher

set -e

WORKSPACE_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$WORKSPACE_DIR"

echo "=================================================="
echo "⚡️ Starting Nexus AI Personal Productivity Workspace"
echo "=================================================="

# Check Python environment
if [ ! -d "backend/.venv" ]; then
    echo "Creating Python virtual environment..."
    python3 -m venv backend/.venv
    source backend/.venv/bin/activate
    pip install -r backend/requirements.txt
else
    source backend/.venv/bin/activate
fi

# Check Node modules
if [ ! -d "frontend/node_modules" ]; then
    echo "Installing frontend dependencies..."
    npm --prefix frontend install
fi

# Export PYTHONPATH
export PYTHONPATH="$WORKSPACE_DIR"

echo ""
echo "🚀 Starting FastAPI Backend on http://127.0.0.1:8000 ..."
python backend/run.py &
BACKEND_PID=$!

echo "🚀 Starting React + Vite Frontend on http://localhost:5173 ..."
npm --prefix frontend run dev &
FRONTEND_PID=$!

cleanup() {
    echo ""
    echo "🛑 Stopping Nexus AI Workspace..."
    kill $BACKEND_PID 2>/dev/null || true
    kill $FRONTEND_PID 2>/dev/null || true
    exit 0
}

trap cleanup SIGINT SIGTERM EXIT

echo ""
echo "✨ Workspace is live!"
echo "   • Frontend:  http://localhost:5173"
echo "   • Backend:   http://127.0.0.1:8000"
echo "   • API Docs:  http://127.0.0.1:8000/docs"
echo ""
echo "Press CTRL+C to stop both servers."

wait
