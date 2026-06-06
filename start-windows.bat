@echo off
echo ========================================
echo PredictHR Employee Attrition Platform
echo ========================================
echo.

REM Check if Node.js is installed
where node >nul 2>nul
if %errorlevel% neq 0 (
    echo ERROR: Node.js is not installed or not in PATH.
    echo Please install Node.js 18+ from https://nodejs.org/
    pause
    exit /b 1
)

REM Check Node version
for /f "tokens=1" %%i in ('node --version') do set NODE_VERSION=%%i
echo Node.js version: %NODE_VERSION%
echo.

REM Check if dependencies are installed
if not exist "node_modules" (
    echo Installing dependencies...
    call npm install
    if %errorlevel% neq 0 (
        echo ERROR: Failed to install dependencies.
        pause
        exit /b 1
    )
    echo Dependencies installed successfully.
    echo.
)

REM Check if .env exists
if not exist ".env" (
    echo Setting up environment...
    copy .env.example .env >nul
    echo Created .env file from template.
    echo Please review .env file if needed.
    echo.
)

REM Check if Prisma client is generated
if not exist "node_modules\.prisma\client\index.js" (
    echo Generating Prisma client...
    call npx prisma generate
    if %errorlevel% neq 0 (
        echo ERROR: Failed to generate Prisma client.
        pause
        exit /b 1
    )
    echo Prisma client generated.
    echo.
)

REM Check if database exists
if not exist "prisma\dev.db" (
    echo Initializing database...
    call npx prisma db push
    if %errorlevel% neq 0 (
        echo ERROR: Failed to initialize database.
        pause
        exit /b 1
    )
    
    echo Seeding database with demo data...
    call npx tsx prisma/seed.ts
    if %errorlevel% neq 0 (
        echo ERROR: Failed to seed database.
        pause
        exit /b 1
    )
    echo Database initialized and seeded.
    echo.
)

echo ========================================
echo Starting PredictHR Platform...
echo ========================================
echo.
echo Application will be available at: http://localhost:3000
echo.
echo Demo Credentials:
echo   Admin:      admin@attrition.com / password123
echo   HR Manager: hr@attrition.com / password123
echo   Viewer:     viewer@attrition.com / password123
echo.
echo Press Ctrl+C to stop the server.
echo ========================================
echo.

REM Start the development server
call npm run dev