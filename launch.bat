@echo off
cd /d "%~dp0"

start "OmniMCP Server" StartServer.bat

set CONTROL_PLANE_API_KEY=YOUR_RUNTIME_API_KEY

"OpenAI tunnel\tunnel-client.exe" run --profile OmniMCP

pause
