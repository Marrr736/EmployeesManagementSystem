@echo off
setlocal

set CLIENT_DIR=./client
set SERVER_DIR=./server

:: Change to the client directory and start the client app
cd %CLIENT_DIR%
start cmd /c npm start

:: Change to the server directory
cd ..
cd %SERVER_DIR%

:: Check if Docker containers are running
docker ps | find /i "server-mongodb-1" >nul
if errorlevel 1 (
    echo Starting Docker containers...
    docker-compose up -d
) else (
    echo Docker containers already running.
)

:: Start the server application
start cmd /c npm run devStart

:: Change back to the original directory
cd %~dp0

echo Script completed.
endlocal