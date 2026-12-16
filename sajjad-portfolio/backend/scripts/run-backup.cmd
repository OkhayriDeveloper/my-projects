@echo off
cd /d "%~dp0.."

"C:\Program Files\nodejs\node.exe" "scripts\backup-db.js"

exit /b %errorlevel%