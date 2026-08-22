@echo off
title Forza Telemetry Bridge
echo ========================================
echo   Forza Telemetry Bridge
echo ========================================
echo.
echo Checking dependencies...
call npm install ws --no-audit --no-fund
echo.
echo Starting bridge...
echo.
node forza-telemetry-bridge.js
pause
