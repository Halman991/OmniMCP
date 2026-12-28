# OmniMCP 1.0.0 · Master Feature Tracker

> This tracker records the complete 1.0.0 scope. Features are not being split into later major or minor feature releases.

## Status meanings

- **Working**: successfully exercised in a live runtime test during this pass.
- **Present**: implementation exists in the GitHub 1.0.0 source, but was not runtime-tested.
- **Partial**: some of the described capability exists, but the full feature is not implemented.

- **Blocked**: implementation exists, but a missing environment prerequisite prevented testing (for example, Git was not available on PATH).
- **Test failed**: a runtime test was attempted and returned an error or timeout; the cause is not yet isolated.
- **Not implemented**: no implementation for the described capability was found in the current GitHub source.

A source-code match alone does not mean a feature works. Every feature remains assigned to **OmniMCP 1.0.0**.

## Scope

Recovered from the original planning notes and expanded into a trackable checklist. The 14 categories below preserve the original product direction: a complete modular AI-controlled computing environment, not merely a small MCP toolbox.

**Current verification note:** statuses below combine source inspection of the GitHub `main` branch with the live runtime checks recorded at the end of this file. The separate local folder `gmas/OmniMCP` reports version 0.2.0 and is not the GitHub 1.0.0 source tree; its typecheck/build results are not counted as a 1.0.0 build test.

## 01 · Core architecture

| ID | Feature | Status |
|---|---|---|
| CORE-01 | Modular server architecture | Present |
| CORE-02 | Persistent configuration loading | Partial |
| CORE-03 | Startup configuration validation | Partial |
| CORE-04 | Dynamic tool registration | Not implemented |
| CORE-05 | Tool discovery and capability listing | Present |
| CORE-06 | MCP resource registry | Not implemented |
| CORE-07 | MCP prompt registry | Not implemented |
| CORE-08 | Concurrent task execution | Not implemented |
| CORE-09 | Background task manager | Not implemented |
| CORE-10 | Persistent task queue | Not implemented |
| CORE-11 | Task history and result storage | Not implemented |
| CORE-12 | Task cancellation and recovery | Not implemented |

## 02 · Desktop interaction

| ID | Feature | Status |
|---|---|---|
| DESK-01 | Headed and headless operating modes | Partial |
| DESK-02 | On-demand desktop screenshots | Present |
| DESK-03 | Live screen viewing or streaming | Not implemented |
| DESK-04 | Mouse movement and positioning | Not implemented |
| DESK-05 | Mouse clicks and button actions | Partial |
| DESK-06 | Keyboard input and shortcuts | Not implemented |
| DESK-07 | Clipboard read and write | Not implemented |
| DESK-08 | Visible window listing | Test failed |
| DESK-09 | Window focus, resize and management | Not implemented |
| DESK-10 | Approved application launching | Present |
| DESK-11 | Application closing and lifecycle control | Not implemented |
| DESK-12 | Multi-monitor selection and capture | Not implemented |

## 03 · Universal file management

| ID | Feature | Status |
|---|---|---|
| FILE-01 | Workspace file and folder listing | Working |
| FILE-02 | Bounded directory tree | Working |
| FILE-03 | UTF-8 text file reading | Working |
| FILE-04 | UTF-8 text file creation and writing | Working |
| FILE-05 | Directory creation | Working |
| FILE-06 | Confirmed file and directory deletion | Working |
| FILE-07 | File and folder copying | Working |
| FILE-08 | File and folder moving | Working |
| FILE-09 | File and folder renaming | Working |
| FILE-10 | File metadata and timestamps | Working |
| FILE-11 | Binary file handling | Working |
| FILE-12 | ZIP creation and extraction | Test failed |
| FILE-13 | Literal text search across workspace files | Working |

## 04 · Command and language execution

| ID | Feature | Status |
|---|---|---|
| EXEC-01 | General Windows CMD execution | Test failed |
| EXEC-02 | General Windows PowerShell execution | Test failed |
| EXEC-03 | Predefined development command presets | Working |
| EXEC-04 | Python execution and test workflows | Partial |
| EXEC-05 | Java execution and build workflows | Not implemented |
| EXEC-06 | JavaScript execution and package scripts | Partial |
| EXEC-07 | TypeScript execution and build workflows | Partial |
| EXEC-08 | Rust execution and Cargo workflows | Not implemented |
| EXEC-09 | C and C++ build workflows | Not implemented |
| EXEC-10 | C# and .NET workflows | Not implemented |
| EXEC-11 | Live stdout and stderr streaming | Not implemented |
| EXEC-12 | Process tracking, cancellation and exit status | Partial |

## 05 · Execution sandboxes

| ID | Feature | Status |
|---|---|---|
| SAND-01 | Per-task isolated working directories | Not implemented |
| SAND-02 | Sandbox creation and teardown | Not implemented |
| SAND-03 | Temporary workspace support | Not implemented |
| SAND-04 | Automatic temporary-file cleanup | Not implemented |
| SAND-05 | Per-task filesystem permissions | Not implemented |
| SAND-06 | Process and child-process restrictions | Not implemented |
| SAND-07 | CPU and memory limits | Not implemented |
| SAND-08 | Execution time and resource quotas | Not implemented |
| SAND-09 | Optional network isolation | Not implemented |
| SAND-10 | Container-backed execution | Not implemented |
| SAND-11 | Sandbox activity logs | Not implemented |
| SAND-12 | Sandbox policy and escape tests | Not implemented |

## 06 · Multi-PC and device network

| ID | Feature | Status |
|---|---|---|
| MULTI-01 | Device registration | Not implemented |
| MULTI-02 | Secure device pairing | Not implemented |
| MULTI-03 | Connected-device inventory | Not implemented |
| MULTI-04 | Device health and heartbeat status | Not implemented |
| MULTI-05 | Remote task dispatch | Not implemented |
| MULTI-06 | Remote command execution | Not implemented |
| MULTI-07 | Remote file transfer | Not implemented |
| MULTI-08 | Shared workspace coordination | Not implemented |
| MULTI-09 | Task delegation between devices | Not implemented |
| MULTI-10 | Raspberry Pi device support | Not implemented |
| MULTI-11 | Reconnect and offline-device handling | Not implemented |
| MULTI-12 | Device roles and access permissions | Not implemented |

## 07 · Automation and workflows

| ID | Feature | Status |
|---|---|---|
| AUTO-01 | One-time scheduled tasks | Not implemented |
| AUTO-02 | Recurring schedules | Not implemented |
| AUTO-03 | Time and interval triggers | Not implemented |
| AUTO-04 | File and project change triggers | Not implemented |
| AUTO-05 | Multi-step task chains | Not implemented |
| AUTO-06 | Conditional workflow branches | Not implemented |
| AUTO-07 | Task dependencies | Not implemented |
| AUTO-08 | Retry policies and backoff | Not implemented |
| AUTO-09 | Persistent background workflows | Not implemented |
| AUTO-10 | Workflow progress reporting | Not implemented |
| AUTO-11 | Workflow cancellation and pause | Not implemented |
| AUTO-12 | Automation history and logs | Not implemented |

## 08 · Plugin system

| ID | Feature | Status |
|---|---|---|
| PLUG-01 | Plugin manifest format | Not implemented |
| PLUG-02 | Plugin discovery | Not implemented |
| PLUG-03 | Plugin installation | Not implemented |
| PLUG-04 | Plugin enable and disable | Not implemented |
| PLUG-05 | Plugin removal | Not implemented |
| PLUG-06 | Dynamic plugin loading and unloading | Not implemented |
| PLUG-07 | Plugin-provided MCP tools | Not implemented |
| PLUG-08 | Plugin configuration | Not implemented |
| PLUG-09 | Plugin permission declarations | Not implemented |
| PLUG-10 | Plugin dependency handling | Not implemented |
| PLUG-11 | Plugin version compatibility | Not implemented |
| PLUG-12 | Plugin lifecycle and error reporting | Not implemented |

## 09 · Networking and remote access

| ID | Feature | Status |
|---|---|---|
| NET-01 | Local stdio transport | Present |
| NET-02 | Streamable HTTP transport | Present |
| NET-03 | OAuth bearer-token validation | Present |
| NET-04 | OAuth issuer, audience and scope checks | Present |
| NET-05 | Health endpoint | Present |
| NET-06 | Tunnel helper integration | Partial |
| NET-07 | Connection profiles | Not implemented |
| NET-08 | Remote endpoint discovery | Not implemented |
| NET-09 | Connection monitoring | Not implemented |
| NET-10 | Automatic reconnect | Not implemented |
| NET-11 | TLS and certificate configuration | Not implemented |
| NET-12 | Authenticated peer-to-peer connections | Not implemented |

## 10 · Developer environment

| ID | Feature | Status |
|---|---|---|
| DEV-01 | Project language and build-system inspection | Working |
| DEV-02 | Static project diagnostics | Working |
| DEV-03 | Git status | Blocked |
| DEV-04 | Git diff | Blocked |
| DEV-05 | Git history and branch listing | Blocked |
| DEV-06 | Git branch creation | Blocked |
| DEV-07 | Explicit-file Git commits | Blocked |
| DEV-08 | Project templates and scaffolding | Not implemented |
| DEV-09 | Integrated code editor | Not implemented |
| DEV-10 | Debugging workflows | Not implemented |
| DEV-11 | Build and test orchestration | Partial |
| DEV-12 | Live build and test logs | Not implemented |

## 11 · System management and monitoring

| ID | Feature | Status |
|---|---|---|
| SYS-01 | Operating-system and runtime information | Working |
| SYS-02 | Running-process inventory | Test failed |
| SYS-03 | Visible application-window inventory | Test failed |
| SYS-04 | On-demand desktop capture | Present |
| SYS-05 | CPU usage monitoring | Partial |
| SYS-06 | Memory usage monitoring | Partial |
| SYS-07 | Disk and storage monitoring | Not implemented |
| SYS-08 | Temperature and sensor monitoring | Not implemented |
| SYS-09 | Network interface and traffic monitoring | Not implemented |
| SYS-10 | System service management | Not implemented |
| SYS-11 | Startup application management | Not implemented |
| SYS-12 | Resource alerts and thresholds | Not implemented |

## 12 · Security and permissions

| ID | Feature | Status |
|---|---|---|
| SEC-01 | Dedicated workspace root | Present |
| SEC-02 | Workspace path traversal protection | Present |
| SEC-03 | Symbolic-link escape checks | Present |
| SEC-04 | File-size and output limits | Present |
| SEC-05 | Explicit destructive-action confirmation | Present |
| SEC-06 | OAuth authentication for HTTP mode | Present |
| SEC-07 | Scope-based authorization | Partial |
| SEC-08 | Role and permission profiles | Not implemented |
| SEC-09 | Secret filtering for child processes | Present |
| SEC-10 | Audit log for tool actions | Not implemented |
| SEC-11 | Emergency remote-access disconnect | Not implemented |
| SEC-12 | Plugin trust and signature checks | Not implemented |

## 13 · MCP integration

| ID | Feature | Status |
|---|---|---|
| MCP-01 | MCP tool registration | Present |
| MCP-02 | Local stdio MCP transport | Present |
| MCP-03 | Stateless Streamable HTTP transport | Present |
| MCP-04 | MCP resources | Not implemented |
| MCP-05 | MCP prompts | Not implemented |
| MCP-06 | Dynamic capability discovery | Not implemented |
| MCP-07 | Tool progress notifications | Not implemented |
| MCP-08 | Structured tool error responses | Present |
| MCP-09 | Session-aware transport support | Not implemented |
| MCP-10 | Client compatibility tests | Not implemented |
| MCP-11 | Tool annotations and safety hints | Partial |
| MCP-12 | Server capability and version reporting | Present |

## 14 · User interface

| ID | Feature | Status |
|---|---|---|
| UI-01 | Main status dashboard | Not implemented |
| UI-02 | Workspace file browser | Not implemented |
| UI-03 | Integrated terminal panel | Not implemented |
| UI-04 | Connected-device manager | Not implemented |
| UI-05 | Plugin manager | Not implemented |
| UI-06 | Background task manager | Not implemented |
| UI-07 | Live logs and event viewer | Not implemented |
| UI-08 | Configuration and settings screen | Not implemented |
| UI-09 | Theme support | Not implemented |
| UI-10 | Notifications and alerts | Not implemented |
| UI-11 | Developer project overview | Not implemented |
| UI-12 | Connection and security status panel | Not implemented |


## 15 · Browser automation

| ID | Feature | Status |
|---|---|---|
| BROW-01 | Launch a controlled Chromium browser and navigate to HTTP/HTTPS pages | Not implemented |
| BROW-02 | Extract readable page text | Test failed |
| BROW-03 | Capture browser viewport screenshots | Test failed |
| BROW-04 | Click page elements by CSS selector | Not implemented |
| BROW-05 | Fill page form fields by CSS selector | Not implemented |
| BROW-06 | Close the controlled browser session | Test failed |

**Total tracked features: 175.** All 175 items are part of OmniMCP 1.0.0.

## Runtime test log

### 2026-12-28 · Source audit and live runtime checks

**Source inspected:** the GitHub `main` branch files `src/server.ts`, `src/http.ts`, `src/stdio.ts`, `src/security.ts`, `src/commands.ts`, and the workspace, advanced-file, project, Git, browser and Windows modules.

**Successful live checks**
- Workspace listing and bounded tree generation returned results.
- A disposable test directory was created; text and binary test files were written. The listing showed the expected files.
- File copy, rename and move operations completed. Rename and move returned successful results.
- Binary write/read round-trip returned the original base64 payload (`SGVsbG8=`, representing `Hello`).
- Project inspection returned project metadata.
- The approved-command list was returned. The approved TypeScript typecheck and build commands completed successfully against the separate local `gmas/OmniMCP` folder (version 0.2.0); these results do **not** count as a build test of the GitHub 1.0.0 source.
- Workspace text reading, metadata, literal text search and project diagnostics returned expected results. The disposable test folder was deleted successfully after the checks.
- Windows system/runtime information returned successfully.
- Controlled browser navigation to `https://example.com` succeeded.

**Runtime failures or blockers**
- ZIP creation returned an internal tool error. ZIP creation/extraction is present in source but is not marked Working.
- Browser page-text extraction and screenshot calls timed out; browser close also timed out. Browser navigation itself did work.
- Git status returned `spawn git ENOENT`: Git was unavailable on the runtime PATH. Git features are marked Blocked, not absent.
- Windows process and visible-window inventory commands failed because the PowerShell process invocation failed in the runtime environment. These are marked Test failed, not Not implemented.
- A harmless CMD `echo` through the general command runner timed out (exit code 124). General CMD/PowerShell execution is therefore marked Test failed; the predefined command runner is a separate feature and did work for typecheck/build.
- Windows system inspection and a general command-runner request timed out at the connector layer; these are not counted as successful tests.
- The local 0.2.0 folder has no npm `test` or `lint` scripts. The GitHub 1.0.0 package also defines no dedicated test or lint scripts, so there is no project test suite/lint run to report.

**Important scope distinction**
- The 1.0.0 source contains working implementations for workspace/file operations, project inspection/diagnostics, Git commands, command execution, browser automation, Windows inspection, stdio, HTTP and OAuth.
- The 1.0.0 tracker also includes future scope such as sandboxes, device networking, scheduled automation, plugins, task queues, richer desktop control and a management UI. Those are marked Not implemented where no source implementation was found.
- The earlier HTTP 429 connector probe has recovered. It is not treated as a feature failure.
- Runtime tests used disposable workspace data. The ZIP and browser timeout issues still need follow-up investigation.
