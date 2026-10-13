# HomeNova Smart Home Automation System — Launch Script
# Launches both FastAPI Backend and Vite Frontend in separate PowerShell windows

$ProjectRoot = Split-Path -Parent $PSScriptRoot

Write-Host "==========================================================" -ForegroundColor Cyan
Write-Host "  Starting HomeNova Smart Home Automation System...      " -ForegroundColor Green
Write-Host "==========================================================" -ForegroundColor Cyan
Write-Host "Project Directory: $ProjectRoot"

# 1. Start Backend in a new window
Write-Host "Launching Backend API (FastAPI + Uvicorn + SQLite)..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$ProjectRoot\backend'; .\venv\Scripts\Activate.ps1; python -m uvicorn app.main:app --reload --host 127.0.0.1 --port 8000"

# 2. Start Frontend in a new window
Write-Host "Launching Frontend Dev Server (Vite + React)..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$ProjectRoot\frontend'; npm run dev"

Write-Host ""
Write-Host "Both services are launching in separate windows:" -ForegroundColor Green
Write-Host "  -> Backend API:      http://127.0.0.1:8000 (Docs: http://127.0.0.1:8000/docs)" -ForegroundColor White
Write-Host "  -> Frontend App:     http://localhost:5173" -ForegroundColor White
Write-Host "==========================================================" -ForegroundColor Cyan
