# OmniMCP 1.0.0

A Windows-first MCP toolbox with local stdio and optional remote Streamable HTTP.

> **Release status:** Source release. This project has not been independently security-audited. Review the code and test it in a disposable workspace before using it with important files or exposing it remotely.

## Features

- Workspace listing, bounded tree view, text read/write/search, directory creation and confirmed deletion.
- Project inspection and static diagnostics.
- Git status, diff, log, branch listing, branch creation and explicitly selected-file commits.
- Fixed allowlisted development commands. There is no arbitrary shell tool.
- Controlled Playwright browser tools for HTTP/HTTPS pages.
- Read-only Windows system/process/window inspection, screenshot on request, and launching Notepad, Calculator or workspace-limited Explorer.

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
```

Wait for each command to finish. If the type check reports errors, resolve those before connecting the server.

## Start OmniMCP

### Local mode (recommended starting point)

Run:

```cmd
npm run stdio
```

Or double-click `launch.bat`.

For an MCP client that supports a local stdio server, configure it to launch Node/npm with the OmniMCP project folder as its working directory and run `npm run stdio`. The exact configuration format depends on the client.

### Remote HTTP mode

Remote mode verifies OAuth bearer tokens. Configure the `auth` object in `Omni.MCPsettings` or the matching `OAUTH_*` environment variables with values from your OAuth provider:

- `issuer`: the exact token issuer URL.
- `jwksUrl`: the provider's JSON Web Key Set endpoint.
- `audience`: the API audience expected in the access token.
- `requiredScopes`: optional scopes that must be present in the token.

Keep the server bound to `127.0.0.1`. Start it from CMD in the project folder:

```cmd
npm run http
```

The MCP endpoint is `http://127.0.0.1:3000/mcp` by default, and the health endpoint is `http://127.0.0.1:3000/health`.

**Do not expose HTTP mode through a tunnel until OAuth is configured and tested.** Do not set `AUTH_MODE=none` on a remotely reachable server. Anyone who can reach an unauthenticated endpoint may be able to invoke its tools.

An optional LocalTunnel helper is included in `Start-OmniMCP-Public.ps1`. It uses `npx` to obtain LocalTunnel when needed. The generated tunnel URL should be treated as public. A tunnel does not replace authentication.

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
- Workspace tools can read, write and delete files. Git commits and approved build/test commands can change project data. Keep backups.
- Browser tools can interact with public pages. Do not enter passwords, payment information or other secrets.
- Keep HTTP mode on localhost unless you have correctly configured OAuth and understand the risks of remote access.
- This is source code, not a certified or security-audited product.

## Project structure

- `src/server.ts`: MCP server registration
- `src/http.ts`: stateless Streamable HTTP transport and OAuth verification
- `src/stdio.ts`: local stdio transport
- `src/security.ts`: workspace path restrictions
- `src/modules/`: workspace, Git, project, command, browser and Windows tools
- `workspace/`: your local projects and files for OmniMCP to access

## License

OmniMCP is licensed under the MIT License. See [LICENSE](LICENSE).