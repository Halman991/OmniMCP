# OmniMCP 1.0.0

A modular AI-controlled computing environment targeting Windows first, with local stdio and optional remote Streamable HTTP.

> **Development status:** The repository is being brought back in line with the full OmniMCP 1.0.0 specification. It is not feature-complete yet. See [FEATURES.md](FEATURES.md) for the 175-item master tracker and current verification statuses. Existing code has not been runtime-tested during this GitHub-only update.

## Features

- Workspace listing, bounded tree view, text and binary read/write, search, metadata, copy/move/rename, directory creation, confirmed deletion and ZIP archive creation/extraction.
- Project inspection and static diagnostics.
- Git status, diff, log, branch listing, branch creation and explicitly selected-file commits.
- General CMD and Windows PowerShell command execution with explicit per-run confirmation, plus predefined development command presets. This is not a security sandbox: commands can affect files and resources available to the Windows account.
- Controlled Playwright browser tools for HTTP/HTTPS pages.
- Read-only Windows system/process/window inspection, screenshot on request, and launching Notepad, Calculator or workspace-limited Explorer.

## Full 1.0.0 scope

OmniMCP 1.0.0 is intended to include desktop interaction, universal file management, command and language execution, execution sandboxes, multi-PC networking, automation, plugins, developer tools, system management, security, MCP integration and a user interface. The full scope is tracked in [FEATURES.md](FEATURES.md). All listed features belong to 1.0.0; they are not being deferred to later feature releases.

# Complete setup guide

This README is the setup guide for both local use and the ChatGPT tunnel connection. You do not need a separate setup document.

## 1. Requirements

Install or prepare:

- Windows 10 or 11.
- Node.js 20 or newer, including npm.
- Git for Windows, with Git added to PATH (needed for OmniMCP's Git tools).
- Internet access for installing npm dependencies and Playwright Chromium.
- An MCP-compatible client if you want to use local stdio mode.
- For the ChatGPT tunnel: the tunnel-client executable, a configured tunnel profile named `OmniMCP`, and the tunnel service's Control Plane API key.

Check Node, npm and Git from CMD:

```cmd
node --version
npm --version
git --version
```

If `git` is not recognized, reinstall Git for Windows and enable the installer option that adds Git to PATH. Close and reopen CMD after installation.

## 2. Get the project

Download this repository using **Code → Download ZIP**, extract it, and open the extracted `OmniMCP` folder.

Alternatively, clone it from CMD:

```cmd
git clone https://github.com/Halman991/OmniMCP.git
cd OmniMCP
```

All commands below should be run from the root `OmniMCP` folder, where `package.json` and `launch.bat` are located.

## 3. Prepare the workspace

The repository includes a `workspace\` folder. Put the folders for projects you want OmniMCP to work with inside it.

Example:

```text
OmniMCP/
├── src/
├── workspace/
│   ├── MyPythonProject/
│   ├── MyWebsite/
│   └── MyGame/
└── package.json
```

Create project folders in File Explorer or from CMD:

```cmd
mkdir workspace\MyPythonProject
mkdir workspace\MyWebsite
```

No environment file or workspace-path configuration is needed. OmniMCP always uses the `workspace\` folder inside the project directory as its file-access boundary. Keep only projects you intend OmniMCP to access there. Workspace contents are ignored by Git except for `workspace/README.md`, so personal project files are not added to public commits by accident.

## 4. Install dependencies

Open CMD in the OmniMCP project folder and run these commands:

```cmd
npm ci
npm run install-browser
npm run typecheck
npm run build
```

Wait for each command to finish. Fix any type-check or build errors before connecting a client.

## 5. Configure OmniMCP settings

The `Omni.MCPsettings` file controls HTTP authentication. For the OpenAI tunnel workflow described below, set `auth.mode` to `none`. The tunnel client provides the remote connection, so OmniMCP's HTTP server stays bound to localhost.

Do not expose port 3000 directly to your LAN or the internet. Keep the server on `127.0.0.1`.

If you use a separately authenticated HTTP connection instead of the tunnel workflow, configure OAuth in `Omni.MCPsettings` and follow the OAuth settings supported by the server.

## 6. Set up the tunnel client (ChatGPT connection)

The tunnel client is a separate executable and is not included in this public repository.

1. Obtain the tunnel-client executable from the tunnel service/provider you use.
2. Put it at this exact path inside the OmniMCP folder:

   ```text
   OmniMCP\OpenAI tunnel\tunnel-client.exe
   ```

3. Configure a tunnel profile named exactly `OmniMCP` in the tunnel client. Its local upstream/service target must point to the OmniMCP HTTP server:

   ```text
   http://127.0.0.1:3000
   ```

   The profile is managed by the tunnel client, not by this repository. Use the configuration method supplied by your tunnel provider to create or update it. The launcher invokes the profile by name and does not overwrite your existing profile.

4. Obtain the **Control Plane API key** issued for your tunnel service/account. This is the credential used by the tunnel client. It is not your OpenAI model API key and it is not an OmniMCP OAuth token.
5. Open `launch.bat` in a text editor and replace `YOUR_RUNTIME_API_KEY` with that Control Plane API key:

   ```bat
   set "CONTROL_PLANE_API_KEY=YOUR_RUNTIME_API_KEY"
   ```

   Keep the key private. Do not paste it into README.md, source files, screenshots, public issues or GitHub commits. The key belongs only in your local `launch.bat`.

The expected local layout is:

```text
OmniMCP/
├── OpenAI tunnel/
│   └── tunnel-client.exe
├── launch.bat
├── StartServer.bat
├── Omni.MCPsettings
└── package.json
```

## 7. Start OmniMCP and the tunnel

Double-click `launch.bat`, or run it from CMD:

```cmd
launch.bat
```

The launcher performs this sequence:

1. Checks that the API key and tunnel-client executable are present.
2. Starts `StartServer.bat`, which runs the OmniMCP HTTP server.
3. Polls `http://127.0.0.1:3000/health` until the server responds successfully.
4. Starts the tunnel profile `OmniMCP` only after the health check succeeds.
5. Keeps checking indefinitely until the server becomes healthy. There is no startup timeout, so slower computers can take as long as needed. The tunnel is not started until the health endpoint responds.

The server window remains available so you can inspect startup errors. Do not close it while using the tunnel.

The local MCP endpoint is:

```text
http://127.0.0.1:3000/mcp
```

The health-check endpoint is:

```text
http://127.0.0.1:3000/health
```

## 8. Local stdio mode (without the tunnel)

For an MCP client that supports a local stdio server, run:

```cmd
npm run stdio
```

If your client requires a JSON configuration entry, use this template and adjust the path to your installation:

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

## Command execution

The `command_run` MCP tool supports both `cmd` and `powershell`. It accepts a command, a workspace-relative working directory, an optional timeout, and requires `confirmation: true` for every run. The working directory must remain inside OmniMCP's fixed `workspace\` folder.

This command runner is **not a sandbox**. Workspace path validation controls the starting directory, but a shell command can still access other files and system resources available to the Windows account. Review each command before confirming it. The predefined `command_run_approved` tool remains available for the fixed development-command list.

## Useful commands

| Command | Purpose |
|---|---|
| `npm run stdio` | Start local stdio mode |
| `npm run http` | Start the HTTP server directly |
| `launch.bat` | Start the HTTP server, wait for its health check, then start the tunnel |
| `npm run typecheck` | Run TypeScript checks |
| `npm run build` | Compile TypeScript |
| `npm run install-browser` | Install Playwright Chromium |

## Troubleshooting

- **'node' or 'npm' is not recognized:** Install Node.js 20 or newer, then reopen CMD.
- **'git' is not recognized:** Reinstall Git for Windows with the PATH option enabled, then reopen CMD.
- **Dependencies are missing:** Run `npm ci` from the OmniMCP folder.
- **The server does not become healthy:** Check the OmniMCP Server window. Confirm port 3000 is available and that `npm run http` starts without errors.
- **The tunnel does not start:** Confirm the executable exists at `OpenAI tunnel\tunnel-client.exe`, the profile is named `OmniMCP`, the profile targets `http://127.0.0.1:3000`, and the Control Plane API key in your local `launch.bat` is valid.
- **The tunnel reports an authentication error:** Recheck the Control Plane API key. Do not replace it with an OpenAI model API key or OAuth token.

## Security notes

- Never commit tunnel keys, OAuth client secrets, private certificates or personal configuration.
- Keep personal projects and files inside your local `workspace\` folder. Git ignores its contents except this README, so they are not published by default.
- Keep only projects you intend OmniMCP to access inside the fixed `workspace\` folder.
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
- `workspace/`: your local projects for OmniMCP to access

## License

OmniMCP is licensed under the MIT License. See [LICENSE](LICENSE).
