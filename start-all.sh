#!/usr/bin/env bash
# Start all JOTOFA Group services
# Usage: bash start-all.sh

set -e

ROOT_DIR="$(cd "$(dirname "$0")" && pwd)"

echo "🚀 Starting JOTOFA Group Monorepo Services..."
echo ""

# Export paths
export PGDATA="${PGDATA:-$ROOT_DIR/.pgdata}"

# ─── 1. Start PostgreSQL ───
echo "📦 Starting PostgreSQL..."
if ! pg_isready -q 2>/dev/null; then
    pg_ctl -D "$PGDATA" -l "$PGDATA/logfile" start 2>/dev/null
    sleep 2
    if pg_isready -q 2>/dev/null; then
        echo "   ✅ PostgreSQL started"
    else
        echo "   ❌ PostgreSQL failed to start"
        exit 1
    fi
else
    echo "   ✅ PostgreSQL already running"
fi

# ─── 2. Start FastAPI Backend ───
echo "⚙️  Starting FastAPI Backend..."
if ! curl -s http://localhost:8000/health > /dev/null 2>&1; then
    cd "$ROOT_DIR/backend"
    nohup python -m uvicorn app.main:app --host 0.0.0.0 --port 8000 > "$ROOT_DIR/backend/server.log" 2>&1 &
    disown
    sleep 3
    if curl -s http://localhost:8000/health > /dev/null 2>&1; then
        echo "   ✅ FastAPI backend started on port 8000"
    else
        echo "   ❌ FastAPI backend failed to start"
        exit 1
    fi
else
    echo "   ✅ FastAPI backend already running on port 8000"
fi

# ─── 3. Next.js dev server ───
echo "🌐 Checking Next.js dev server..."
if curl -s http://localhost:3000 > /dev/null 2>&1; then
    echo "   ✅ Next.js already running on port 3000"
else
    echo "   ⚠️  Next.js not running. Start with: bun run dev"
fi

echo ""
echo "🎉 All services ready!"
echo ""
echo "📍 Access Points:"
echo "   Website:     http://localhost:3000"
echo "   Admin Panel: http://localhost:3000/admin"
echo "   API Docs:    http://localhost:8000/docs"
echo ""
echo "🔑 Admin Credentials:"
echo "   Email:    admin@jotofa.co.tz"
echo "   Password: admin123"
