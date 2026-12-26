# OmniMCP 1.0.0

A modular AI-controlled computing environment targeting Windows first, with local stdio and optional remote Streamable HTTP.

> **Development status:** The repository is being brought back in line with the full OmniMCP 1.0.0 specification. It is not feature-complete yet. See [FEATURES.md](FEATURES.md) for the 168-item master tracker and current verification statuses. Existing code has not been runtime-tested during this GitHub-only update.

## Features

- Workspace listing, bounded tree view, text and binary read/write, search, metadata, copy/move/rename, directory creation, confirmed deletion and ZIP archive creation/extraction.
- Project inspection and static diagnostics.
- Git status, diff, log, branch listing, branch creation and explicitly selected-file commits.
- General CMD and Windows PowerShell command execution with explicit per-run confirmation, plus predefined development command presets. This is not a security sandbox: commands can affect files and resources available to the Windows account.
- Controlled Playwright browser tools for HTTP/HTTPS pages.
- Read-only Windows system/process/window inspection, screenshot on request, and launching Notepad, Calculator or workspace-limited Explorer.

## Full 1.0.0 scope

OmniMCP 1.0.0 is intended to include desktop interaction, universal file management, command and language execution, execution sandboxes, multi-PC networking, automation, plugins, developer tools, system management, security, MCP integration and a user interface. The full scope is tracked in [FEATURES.md](FEATURES.md). All listed features belong to 1.0.0; they are not being deferred to later feature releases.

## Requirements

- Windows 10 or 11 (the Windows inspection tools are Windows-only).
- Node.js 20 or newer and npm.
- Git installed and available on PATH for Git tools.
- Internet access during dependency and Chromium installation.
- An MCP-compatible client for connecting to OmniMCP.

## Setup

### 1. Download the project

Download the repository using **Code → Download ZIP**, extract it, and open the extracted `OmniMCP` folder in File Explorer.

### 2. Put your projects in the workspace folder

The repository includes a `workspace/` folder. Put the folders for projects you want OmniMCP to work with inside it.

For example:

```text
OmniMCP/
├── src/
├── workspace/
│   ├── MyPythonProject/
│   ├── MyWebsite/
│   └── MyGame/
├── .env
└── package.json
```

Each project should have its own subfolder. You can create folders using File Explorer, or from CMD in the OmniMCP project directory:

```cmd
mkdir workspace\MyPythonProject
mkdir workspace\MyWebsite
```

Then put each project's files inside its matching folder. The `workspace/README.md` file is only a guide. Project files you create in `workspace/` stay on your computer and are ignored by Git, so they will not be added to public commits by accident.

### 3. Configure the workspace path

In the OmniMCP project folder, open CMD and run:

```cmd
copy .env.example .env
notepad .env
```

Set `WORKSPACE_ROOT` to the full path of the repository's `workspace` folder. For example:

```dotenv
WORKSPACE_ROOT=C:\Users\YOUR-WINDOWS-USERNAME\OmniMCP\workspace
HOST=127.0.0.1
PORT=3000
BROWSER_HEADLESS=true
COMMAND_TIMEOUT_MS=120000
```

Replace the example Windows username and folder path with the actual location where you extracted OmniMCP. Keep `HOST=127.0.0.1` unless you understand the network exposure implications.

Do not point OmniMCP at your whole user profile, Desktop, OneDrive root, or another folder containing private files.

The default `Omni.MCPsettings` file enables OAuth for HTTP mode. The placeholder issuer and audience values must be replaced with real values from your OAuth provider before HTTP mode can start successfully.

### 4. Install dependencies

Open CMD in the OmniMCP project folder and run:

```cmd
npm ci
npm run install-browser
npm run typecheck
npm run build
```

Wait for each command to finish. If the type check reports errors, resolve those before connecting the server.

## Command execution

The `command_run` MCP tool supports both `cmd` and `powershell`. It accepts a command, a workspace-relative working directory, an optional timeout, and requires `confirmation: true` for every run. The working directory must remain inside `WORKSPACE_ROOT`.

This command runner is **not a sandbox**. Workspace path validation controls the starting directory, but a shell command can still access other files and system resources available to the Windows account. Review each command before confirming it. The predefined `command_run_approved` tool remains available for the fixed development-command list.

## Start OmniMCP

### Local mode (recommended starting point)

Run:

```cmd
npm run stdio
```

Or double-click `launch.bat`.

For an MCP client that supports a local stdio server, configure it to launch Node/npm with the OmniMCP project folder as its working directory and run `npm run stdio`. The exact configuration format depends on the client.

### Connect ChatGPT through your OpenAI tunnel

The included `launch.bat` starts the local HTTP MCP server and then starts your existing OpenAI tunnel profile named `OmniMCP`.

1. Put your tunnel client folder beside `launch.bat`, so the executable is at `OpenAI tunnel\\tunnel-client.exe`.
2. Copy `.env.example` to `.env`.
3. Open `.env` and replace `PASTE_YOUR_TUNNEL_API_KEY_HERE` with your own tunnel API key on the `CONTROL_PLANE_API_KEY=` line.
4. Make sure your tunnel client profile `OmniMCP` exists in `%APPDATA%\\tunnel-client\\OmniMCP.yaml` and points to the local MCP endpoint `http://127.0.0.1:3000/mcp`.
5. Double-click `launch.bat`. Keep both console windows open while using ChatGPT.

The local server uses `AUTH_MODE=none` because the OpenAI tunnel client handles the remote tunnel connection. The server stays bound to `127.0.0.1`; do not expose port 3000 directly to your network or the internet. The tunnel API key stays in your local `.env` file, which is ignored by Git. Never commit or share that file.

The local MCP endpoint is `http://127.0.0.1:3000/mcp`; the health endpoint is `http://127.0.0.1:3000/health`. The tunnel client profile and executable are not bundled in the public repository, so bring your own existing tunnel client folder and profile.

## Connecting an MCP client

For local stdio connections, point your MCP client to the project directory and launch:

```cmd
npm run stdio
```

If your client requires a JSON configuration entry, use this as a template and adjust the command/path to match your installation:

```json
{
  "mcpServers": {
    "omnimcp": {
      "command": "npm",
      "args": ["run", "stdio"],
      "cwd": "C:\\PATH\\TO\\OmniMCP"
    }
  }
}
```

Some clients use a different configuration format or do not support `cwd`; consult that client's MCP setup instructions.

## Useful commands

| Command | Purpose |
|---|---|
| `npm run stdio` | Start local stdio mode |
| `npm run http` | Start remote HTTP mode |
| `npm run typecheck` | Run TypeScript checks |
| `npm run install-browser` | Install Playwright Chromium |

## Security notes

- Never commit `.env`, tokens, OAuth client secrets, private certificates or personal configuration.
- Keep personal projects and files inside your local `workspace/` folder. Git ignores its contents except this README, so they are not published by default.
- Use a dedicated `WORKSPACE_ROOT` containing only projects you intend OmniMCP to access.
- Workspace tools can read, write and delete files. CMD and PowerShell commands can run programs and modify anything accessible to the current Windows account. Only run commands you understand, review the command before confirming it, and keep backups.
- Browser tools can interact with public pages. Do not enter passwords, payment information or other secrets.
- Keep HTTP mode on localhost unless you have correctly configured OAuth and understand the risks of remote access.
- This is source code, not a certified or security-audited product.

## Project structure

- `src/server.ts`: MCP server registration
- `src/http.ts`: stateless Streamable HTTP transport and OAuth verification
- `src/stdio.ts`: local stdio transport
- `src/security.ts`: workspace path restrictions
- `src/modules/`: workspace, Git, project, command, browser and Windows tools
- `FEATURES.md`: full OmniMCP 1.0.0 feature tracker
- `workspace/`: your local projects and files for OmniMCP to access

## License

OmniMCP is licensed under the MIT License. See [LICENSE](LICENSE).