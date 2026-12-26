@echo off
setlocal
cd /d "%~dp0"

echo === OmniMCP 1.0.0 ===
echo Loading your local settings...

if not exist ".env" (
  echo ERROR: .env is missing.
  echo Run: copy .env.example .env
  echo Then put your tunnel key in .env.
  pause
  exit /b 1
)

for /f "usebackq tokens=1,* delims==" %%A in (".env") do (
  if "%%A"=="CONTROL_PLANE_API_KEY" set "CONTROL_PLANE_API_KEY=%%B"
)

if not defined CONTROL_PLANE_API_KEY (
  echo ERROR: CONTROL_PLANE_API_KEY is missing from .env.
  pause
  exit /b 1
)

if not exist "OpenAI tunnel\tunnel-client.exe" (
  echo ERROR: OpenAI tunnel\tunnel-client.exe was not found.
  echo Put your OpenAI tunnel folder next to launch.bat.
  pause
  exit /b 1
)

echo Starting the MCP server...
start "OmniMCP Server" cmd /k "cd /d ""%~dp0"" && call StartServer.bat"

echo Waiting for the MCP server on port 3000...
:waitserver
curl --silent --fail http://127.0.0.1:3000/health >nul
if errorlevel 1 (
  timeout /t 1 /nobreak >nul
  goto waitserver
)

echo MCP server is ready.
echo Starting your OpenAI tunnel profile: OmniMCP
echo Keep this window open while using ChatGPT.
echo.
"OpenAI tunnel\tunnel-client.exe" run --profile OmniMCP

echo.
echo OpenAI tunnel stopped.
pause
