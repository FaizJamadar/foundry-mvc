@echo off
title Foundry MVC - Setup

echo.
echo  ==========================================
echo   🏭  FOUNDRY MVC - FIRST TIME SETUP
echo  ==========================================
echo.

:: Check Node.js is installed
node -v >nul 2>&1
IF %ERRORLEVEL% NEQ 0 (
    echo  [ERROR] Node.js is NOT installed on this machine.
    echo.
    echo  Please download and install Node.js from:
    echo  https://nodejs.org  (Download the LTS version)
    echo.
    echo  After installing Node.js, run this file again.
    pause
    exit /b 1
)

echo  [OK] Node.js found:
node -v
echo.

:: Check npm is available
npm -v >nul 2>&1
IF %ERRORLEVEL% NEQ 0 (
    echo  [ERROR] npm not found. Please reinstall Node.js from https://nodejs.org
    pause
    exit /b 1
)

echo  [OK] npm found:
npm -v
echo.

:: Install dependencies
echo  [1/3] Installing dependencies...
echo  (This may take a minute on first run)
echo.
call npm install
IF %ERRORLEVEL% NEQ 0 (
    echo.
    echo  [ERROR] npm install failed. Check your internet connection and try again.
    pause
    exit /b 1
)
echo.
echo  [OK] Dependencies installed.
echo.

:: Seed the database
echo  [2/3] Setting up database...
call node db/seed.js
IF %ERRORLEVEL% NEQ 0 (
    echo.
    echo  [ERROR] Database setup failed.
    pause
    exit /b 1
)
echo.

:: Start the server
echo  [3/3] Starting the server...
echo.
echo  ==========================================
echo   App is running at: http://localhost:3000
echo   Open that link in your browser.
echo   Press Ctrl+C to stop the server.
echo  ==========================================
echo.
call npm start
