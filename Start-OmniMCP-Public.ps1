$ErrorActionPreference = "Stop"
$Root = $PSScriptRoot
$Port = if ($env:PORT) { [int]$env:PORT } else { 3000 }
$Server = $null
$Tunnel = $null

try {
    Write-Host "=== OmniMCP 1.0.0 Remote Launcher ==="
    if (!(Test-Path (Join-Path $Root ".env"))) {
        throw "Missing .env. Copy .env.example to .env and configure OAuth first."
    }

    $Server = Start-Process -FilePath "npm.cmd" -ArgumentList @("run", "http") -WorkingDirectory $Root -PassThru -NoNewWindow
    Start-Sleep -Seconds 3
    if ($Server.HasExited) { throw "OmniMCP HTTP server exited during startup." }

    $Tunnel = Start-Process -FilePath "npx.cmd" -ArgumentList @("--yes", "localtunnel", "--port", "$Port", "--local-host", "127.0.0.1") -WorkingDirectory $Root -PassThru -NoNewWindow

    Write-Host ""
    Write-Host "OmniMCP is running. LocalTunnel prints the public URL above."
    Write-Host "MCP endpoint: https://YOUR-SUBDOMAIN.loca.lt/mcp"
    Write-Host "OAuth must be configured and tested before remote use."
    Write-Host "Keep this window open. Press Ctrl+C to stop."
    while (!$Server.HasExited -and !$Tunnel.HasExited) { Start-Sleep -Seconds 1 }
}
finally {
    if ($Tunnel -and !$Tunnel.HasExited) { & taskkill.exe /PID $Tunnel.Id /T /F 2>$null }
    if ($Server -and !$Server.HasExited) { & taskkill.exe /PID $Server.Id /T /F 2>$null }
    Write-Host "OmniMCP stopped."
}