@echo off
chcp 65001 >nul
cd /d "%~dp0"

where node >nul 2>&1
if %errorlevel% neq 0 (
  echo [LOI] May ban chua cai Node.js!
  echo Hay mo PowerShell va chay: winget install OpenJS.NodeJS.LTS
  echo Hoac tai tai: https://nodejs.org/
  pause
  exit /b 1
)

if not exist "node_modules" (
  echo [1/2] Dang cai dat thu vien lan dau...
  call npm install
  if %errorlevel% neq 0 (
    echo [LOI] Cai dat thu vien that bai!
    pause
    exit /b 1
  )
)

echo [2/2] Dang khoi dong server Cau Ca Online...
node server.js
pause
