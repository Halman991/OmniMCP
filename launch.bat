@echo off
setlocal
cd /d "%~dp0"

rem Set your tunnel Control Plane API key here.
set "CONTROL_PLANE_API_KEY=YOUR_RUNTIME_API_KEY"

if "%CONTROL_PLANE_API_KEY%"=="YOUR_RUNTIME_API_KEY" (
    echo ERROR: Set CONTROL_PLANE_API_KEY in launch.bat before starting OmniMCP.
    pause
    exit /b 1
)

if not exist "OpenAI tunnel\tunnel-client.exe" (
    echo ERROR: Missing OpenAI tunnel\tunnel-client.exe
    echo See README.md for setup instructions.
    pause
    exit /b 1
)

echo Starting OmniMCP HTTP server...
start "OmniMCP Server" StartServer.bat

echo Waiting for OmniMCP health endpoint...
:wait_for_server
curl.exe --fail --silent --output nul http://127.0.0.1:3000/health
if not errorlevel 1 goto server_ready

rem Keep waiting indefinitely. Slow computers may need more than a minute.
timeout /t 2 /nobreak >nul
goto wait_for_server

:server_ready
echo OmniMCP is ready. Starting the tunnel...
"OpenAI tunnel\tunnel-client.exe" run --profile OmniMCP
set "TUNNEL_EXIT_CODE=%ERRORLEVEL%"
echo.
echo Tunnel client exited with code %TUNNEL_EXIT_CODE%.
pause
exit /b %TUNNEL_EXIT_CODE%
