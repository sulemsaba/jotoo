#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")"

if [ -d ".jotofavenv" ]; then
  # shellcheck disable=SC1091
  source ".jotofavenv/bin/activate"
fi

python -m pip install -r requirements.txt -q
python seed_data.py
exec python -m uvicorn app.main:app --host 0.0.0.0 --port "${PORT:-8000}" --reload
venv 
