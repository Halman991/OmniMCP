# OmniMCP 1.0.0 · Master Feature Tracker

> This tracker records the complete 1.0.0 scope. Features are not being split into later major or minor feature releases.

## Status meanings

- **Present**: implementation exists in the repository. This does not claim that runtime testing has passed.
- **Planned**: not implemented in the current repository snapshot.

A feature can be marked Present even when it has not yet been runtime-tested. Every feature remains assigned to **OmniMCP 1.0.0**.

## Scope

Recovered from the original planning notes and expanded into a trackable checklist. The 14 categories below preserve the original product direction: a complete modular AI-controlled computing environment, not merely a small MCP toolbox.

**Feature-list note:** code-backed features are marked Present even when runtime testing has not yet been completed. Planned means the implementation is not present in the current repository snapshot.

## 01 · Core architecture

| ID | Feature | Status |
|---|---|---|
| CORE-01 | Modular server architecture | Present |
| CORE-02 | Persistent configuration loading | Present |
| CORE-03 | Startup configuration validation | Planned |
| CORE-04 | Dynamic tool registration | Planned |
| CORE-05 | Tool discovery and capability listing | Planned |
| CORE-06 | MCP resource registry | Planned |
| CORE-07 | MCP prompt registry | Planned |
| CORE-08 | Concurrent task execution | Planned |
| CORE-09 | Background task manager | Planned |
| CORE-10 | Persistent task queue | Planned |
| CORE-11 | Task history and result storage | Planned |
| CORE-12 | Task cancellation and recovery | Planned |

## 02 · Desktop interaction

| ID | Feature | Status |
|---|---|---|
| DESK-01 | Headed and headless operating modes | Planned |
| DESK-02 | On-demand desktop screenshots | Present |
| DESK-03 | Live screen viewing or streaming | Planned |
| DESK-04 | Mouse movement and positioning | Planned |
| DESK-05 | Mouse clicks and button actions | Planned |
| DESK-06 | Keyboard input and shortcuts | Planned |
| DESK-07 | Clipboard read and write | Planned |
| DESK-08 | Visible window listing | Present |
| DESK-09 | Window focus, resize and management | Planned |
| DESK-10 | Approved application launching | Present |
| DESK-11 | Application closing and lifecycle control | Planned |
| DESK-12 | Multi-monitor selection and capture | Planned |

## 03 · Universal file management

| ID | Feature | Status |
|---|---|---|
| FILE-01 | Workspace file and folder listing | Present |
| FILE-02 | Bounded directory tree | Present |
| FILE-03 | UTF-8 text file reading | Present |
| FILE-04 | UTF-8 text file creation and writing | Present |
| FILE-05 | Directory creation | Present |
| FILE-06 | Confirmed file and directory deletion | Present |
| FILE-07 | File and folder copying | Present |
| FILE-08 | File and folder moving | Present |
| FILE-09 | File and folder renaming | Present |
| FILE-10 | File metadata and timestamps | Present |
| FILE-11 | Binary file handling | Present |
| FILE-12 | ZIP creation and extraction | Present |

## 04 · Command and language execution

| ID | Feature | Status |
|---|---|---|
| EXEC-01 | General Windows CMD execution | Present |
| EXEC-02 | General Windows PowerShell execution | Present |
| EXEC-03 | Predefined development command presets | Present |
| EXEC-04 | Python execution and test workflows | Present |
| EXEC-05 | Java execution and build workflows | Planned |
| EXEC-06 | JavaScript execution and package scripts | Present |
| EXEC-07 | TypeScript execution and build workflows | Planned |
| EXEC-08 | Rust execution and Cargo workflows | Planned |
| EXEC-09 | C and C++ build workflows | Planned |
| EXEC-10 | C# and .NET workflows | Planned |
| EXEC-11 | Live stdout and stderr streaming | Planned |
| EXEC-12 | Process tracking, cancellation and exit status | Planned |

## 05 · Execution sandboxes

| ID | Feature | Status |
|---|---|---|
| SAND-01 | Per-task isolated working directories | Planned |
| SAND-02 | Sandbox creation and teardown | Planned |
| SAND-03 | Temporary workspace support | Planned |
| SAND-04 | Automatic temporary-file cleanup | Planned |
| SAND-05 | Per-task filesystem permissions | Planned |
| SAND-06 | Process and child-process restrictions | Planned |
| SAND-07 | CPU and memory limits | Planned |
| SAND-08 | Execution time and resource quotas | Planned |
| SAND-09 | Optional network isolation | Planned |
| SAND-10 | Container-backed execution | Planned |
| SAND-11 | Sandbox activity logs | Planned |
| SAND-12 | Sandbox policy and escape tests | Planned |

## 06 · Multi-PC and device network

| ID | Feature | Status |
|---|---|---|
| MULTI-01 | Device registration | Planned |
| MULTI-02 | Secure device pairing | Planned |
| MULTI-03 | Connected-device inventory | Planned |
| MULTI-04 | Device health and heartbeat status | Planned |
| MULTI-05 | Remote task dispatch | Planned |
| MULTI-06 | Remote command execution | Planned |
| MULTI-07 | Remote file transfer | Planned |
| MULTI-08 | Shared workspace coordination | Planned |
| MULTI-09 | Task delegation between devices | Planned |
| MULTI-10 | Raspberry Pi device support | Planned |
| MULTI-11 | Reconnect and offline-device handling | Planned |
| MULTI-12 | Device roles and access permissions | Planned |

## 07 · Automation and workflows

| ID | Feature | Status |
|---|---|---|
| AUTO-01 | One-time scheduled tasks | Planned |
| AUTO-02 | Recurring schedules | Planned |
| AUTO-03 | Time and interval triggers | Planned |
| AUTO-04 | File and project change triggers | Planned |
| AUTO-05 | Multi-step task chains | Planned |
| AUTO-06 | Conditional workflow branches | Planned |
| AUTO-07 | Task dependencies | Planned |
| AUTO-08 | Retry policies and backoff | Planned |
| AUTO-09 | Persistent background workflows | Planned |
| AUTO-10 | Workflow progress reporting | Planned |
| AUTO-11 | Workflow cancellation and pause | Planned |
| AUTO-12 | Automation history and logs | Planned |

## 08 · Plugin system

| ID | Feature | Status |
|---|---|---|
| PLUG-01 | Plugin manifest format | Planned |
| PLUG-02 | Plugin discovery | Planned |
| PLUG-03 | Plugin installation | Planned |
| PLUG-04 | Plugin enable and disable | Planned |
| PLUG-05 | Plugin removal | Planned |
| PLUG-06 | Dynamic plugin loading and unloading | Planned |
| PLUG-07 | Plugin-provided MCP tools | Planned |
| PLUG-08 | Plugin configuration | Planned |
| PLUG-09 | Plugin permission declarations | Planned |
| PLUG-10 | Plugin dependency handling | Planned |
| PLUG-11 | Plugin version compatibility | Planned |
| PLUG-12 | Plugin lifecycle and error reporting | Planned |

## 09 · Networking and remote access

| ID | Feature | Status |
|---|---|---|
| NET-01 | Local stdio transport | Present |
| NET-02 | Streamable HTTP transport | Present |
| NET-03 | OAuth bearer-token validation | Present |
| NET-04 | OAuth issuer, audience and scope checks | Present |
| NET-05 | Health endpoint | Present |
| NET-06 | Tunnel helper integration | Present |
| NET-07 | Connection profiles | Planned |
| NET-08 | Remote endpoint discovery | Planned |
| NET-09 | Connection monitoring | Planned |
| NET-10 | Automatic reconnect | Planned |
| NET-11 | TLS and certificate configuration | Planned |
| NET-12 | Authenticated peer-to-peer connections | Planned |

## 10 · Developer environment

| ID | Feature | Status |
|---|---|---|
| DEV-01 | Project language and build-system inspection | Present |
| DEV-02 | Static project diagnostics | Present |
| DEV-03 | Git status | Present |
| DEV-04 | Git diff | Present |
| DEV-05 | Git history and branch listing | Present |
| DEV-06 | Git branch creation | Present |
| DEV-07 | Explicit-file Git commits | Present |
| DEV-08 | Project templates and scaffolding | Planned |
| DEV-09 | Integrated code editor | Planned |
| DEV-10 | Debugging workflows | Planned |
| DEV-11 | Build and test orchestration | Present |
| DEV-12 | Live build and test logs | Planned |

## 11 · System management and monitoring

| ID | Feature | Status |
|---|---|---|
| SYS-01 | Operating-system and runtime information | Present |
| SYS-02 | Running-process inventory | Present |
| SYS-03 | Visible application-window inventory | Present |
| SYS-04 | On-demand desktop capture | Present |
| SYS-05 | CPU usage monitoring | Planned |
| SYS-06 | Memory usage monitoring | Present |
| SYS-07 | Disk and storage monitoring | Planned |
| SYS-08 | Temperature and sensor monitoring | Planned |
| SYS-09 | Network interface and traffic monitoring | Planned |
| SYS-10 | System service management | Planned |
| SYS-11 | Startup application management | Planned |
| SYS-12 | Resource alerts and thresholds | Planned |

## 12 · Security and permissions

| ID | Feature | Status |
|---|---|---|
| SEC-01 | Dedicated workspace root | Present |
| SEC-02 | Workspace path traversal protection | Present |
| SEC-03 | Symbolic-link escape checks | Present |
| SEC-04 | File-size and output limits | Present |
| SEC-05 | Explicit destructive-action confirmation | Present |
| SEC-06 | OAuth authentication for HTTP mode | Present |
| SEC-07 | Scope-based authorization | Present |
| SEC-08 | Role and permission profiles | Planned |
| SEC-09 | Secret filtering for child processes | Present |
| SEC-10 | Audit log for tool actions | Planned |
| SEC-11 | Emergency remote-access disconnect | Planned |
| SEC-12 | Plugin trust and signature checks | Planned |

## 13 · MCP integration

| ID | Feature | Status |
|---|---|---|
| MCP-01 | MCP tool registration | Present |
| MCP-02 | Local stdio MCP transport | Present |
| MCP-03 | Stateless Streamable HTTP transport | Present |
| MCP-04 | MCP resources | Planned |
| MCP-05 | MCP prompts | Planned |
| MCP-06 | Dynamic capability discovery | Planned |
| MCP-07 | Tool progress notifications | Planned |
| MCP-08 | Structured tool error responses | Present |
| MCP-09 | Session-aware transport support | Planned |
| MCP-10 | Client compatibility tests | Planned |
| MCP-11 | Tool annotations and safety hints | Planned |
| MCP-12 | Server capability and version reporting | Present |

## 14 · User interface

| ID | Feature | Status |
|---|---|---|
| UI-01 | Main status dashboard | Planned |
| UI-02 | Workspace file browser | Planned |
| UI-03 | Integrated terminal panel | Planned |
| UI-04 | Connected-device manager | Planned |
| UI-05 | Plugin manager | Planned |
| UI-06 | Background task manager | Planned |
| UI-07 | Live logs and event viewer | Planned |
| UI-08 | Configuration and settings screen | Planned |
| UI-09 | Theme support | Planned |
| UI-10 | Notifications and alerts | Planned |
| UI-11 | Developer project overview | Planned |
| UI-12 | Connection and security status panel | Planned |

**Total tracked features: 168.** All 168 items are part of OmniMCP 1.0.0.

## Runtime test log

### 2026-12-28 · ChatGPT OmniMCP connector attempt

- **Result: Blocked before execution.** The connected OmniMCP service returned HTTP 429 during its MCP SSE availability probe.
- The workspace tree and approved-command-list requests both failed at the connection layer. No feature tool reached its implementation, so this is not evidence that those tools themselves are broken.
- No runtime feature tests completed in this session. No feature status was changed based on this failed connection.
- **Startup-order update:** the latest launch sequence had the OmniMCP server start before the tunnel client. This addresses the suspected startup race where the tunnel client probed `127.0.0.1:3000` before the server was listening.
- **Verification status:** the corrected startup order is in place, but a successful MCP probe or completed tool call has not yet been confirmed from the available log. The tunnel client reporting that it started is not, by itself, proof that the MCP connection succeeded.
- **Next verification step:** check the tunnel log for a successful MCP initialize/probe after startup, then exercise exposed tools against disposable test data. Test destructive operations only in a dedicated temporary test directory and use harmless commands for command-runner checks.
