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
set /a WAITED=0

:wait_for_server
curl.exe --fail --silent --output nul http://127.0.0.1:3000/health
if not errorlevel 1 goto server_ready

if %WAITED% GEQ 60 goto server_timeout

timeout /t 1 /nobreak >nul
set /a WAITED+=1
goto wait_for_server

:server_ready
echo OmniMCP is ready. Starting the tunnel...
"OpenAI tunnel\tunnel-client.exe" run --profile OmniMCP
set "TUNNEL_EXIT_CODE=%ERRORLEVEL%"
echo.
echo Tunnel client exited with code %TUNNEL_EXIT_CODE%.
pause
exit /b %TUNNEL_EXIT_CODE%

:server_timeout
echo.
echo ERROR: OmniMCP did not become healthy within 60 seconds.
echo Check the OmniMCP Server window for startup errors.
echo The tunnel was NOT started.
pause
exit /b 1
