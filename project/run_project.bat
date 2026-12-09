@echo off
title JobTrackr Launcher
echo ========================================================
echo         Launching JobTrackr (Full Stack)
echo ========================================================
echo.

:: 1. Start Backend in a dedicated window
echo [1/2] Starting Backend Server (Node.js / Express on port 5000)...
start "JobTrackr Backend Server" cmd /k "cd /d ""%~dp0backend"" && npm run dev"

:: 2. Wait 3 seconds for backend initialization
echo [2/2] Waiting for server initialization...
timeout /t 3 /nobreak >nul

:: 3. Open Frontend in default browser
echo Opening Frontend in your web browser...
start "" "%~dp0frontend\index.html"

echo.
echo ========================================================
echo   JobTrackr is now running!
echo   - Backend API: http://localhost:5000/api/health
echo   - Frontend: Opened in your browser
echo   - Demo Login: alex@example.com / password123
echo ========================================================
echo You can close this launcher window at any time.
pause
