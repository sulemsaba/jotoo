#!/usr/bin/env python3
"""Keep-alive wrapper for the FastAPI backend server."""
import subprocess
import sys
import os
import time

os.chdir(os.path.dirname(os.path.abspath(__file__)))

while True:
    print("Starting JOTOFA Backend API server...")
    proc = subprocess.Popen(
        [sys.executable, "-m", "uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"],
        cwd=os.path.dirname(os.path.abspath(__file__)),
    )
    proc.wait()
    print(f"Server exited with code {proc.returncode}. Restarting in 3s...")
    time.sleep(3)
