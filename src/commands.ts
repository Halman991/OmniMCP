import { spawn, execFile } from "node:child_process";
import { promisify } from "node:util";
import fs from "node:fs/promises";
import path from "node:path";
import { resolveWorkspacePath, relativeWorkspacePath } from "./security.js";

const execFileAsync = promisify(execFile);

export const APPROVED_COMMANDS = [
  "npm-typecheck",
  "npm-test",
  "npm-build",
  "npm-lint",
  "gradle-tasks",
  "gradle-build",
  "gradle-test",
  "gradle-runClient",
  "maven-test",
  "maven-package",
  "python-pytest"
] as const;

export type ApprovedCommand = typeof APPROVED_COMMANDS[number];

type CommandSpec = {
  file: string;
  args: string[];
  source: "path" | "workspace";
  windowsOnly: true;
};

const COMMANDS: Record<ApprovedCommand, CommandSpec> = {
  "npm-typecheck": { file: "npm.cmd", args: ["run", "typecheck"], source: "path", windowsOnly: true },
  "npm-test": { file: "npm.cmd", args: ["test"], source: "path", windowsOnly: true },
  "npm-build": { file: "npm.cmd", args: ["run", "build"], source: "path", windowsOnly: true },
  "npm-lint": { file: "npm.cmd", args: ["run", "lint"], source: "path", windowsOnly: true },
  "gradle-tasks": { file: "gradlew.bat", args: ["tasks"], source: "workspace", windowsOnly: true },
  "gradle-build": { file: "gradlew.bat", args: ["build"], source: "workspace", windowsOnly: true },
  "gradle-test": { file: "gradlew.bat", args: ["test"], source: "workspace", windowsOnly: true },
  "gradle-runClient": { file: "gradlew.bat", args: ["runClient"], source: "workspace", windowsOnly: true },
  "maven-test": { file: "mvn.cmd", args: ["test"], source: "path", windowsOnly: true },
  "maven-package": { file: "mvn.cmd", args: ["package"], source: "path", windowsOnly: true },
  "python-pytest": { file: "python.exe", args: ["-m", "pytest"], source: "path", windowsOnly: true }
};

const MAX_OUTPUT_CHARS = 30000;
const MAX_COMMAND_CHARS = 8000;

function commandTimeout(requested?: number): number {
  const configured = Number(process.env.COMMAND_TIMEOUT_MS || 120000);
  const base = Number.isFinite(requested) ? Number(requested) : configured;
  return Math.min(Math.max(base, 1000), 600000);
}

function safeChildEnvironment(): NodeJS.ProcessEnv {
  const blocked = /(TOKEN|SECRET|PASSWORD|API[_-]?KEY|PRIVATE|CREDENTIAL)/i;
  return Object.fromEntries(
    Object.entries(process.env).filter(([key, value]) => value !== undefined && !blocked.test(key))
  ) as NodeJS.ProcessEnv;
}

export async function runApprovedCommand(
  command: ApprovedCommand,
  cwdInput = "."
): Promise<{ command: string; cwd: string; stdout: string; stderr: string; exitCode: number; timedOut: boolean }> {
  const cwd = await resolveWorkspacePath(cwdInput);
  const spec = COMMANDS[command];
  if (!spec || !APPROVED_COMMANDS.includes(command)) {
    throw new Error("Command is not on the approved list.");
  }
  if (process.platform !== "win32") {
    throw new Error("The approved command presets currently require Windows.");
  }

  let executable = spec.file;
  if (spec.source === "workspace") {
    executable = path.join(cwd, spec.file);
    await fs.access(executable);
  }

  const timeout = commandTimeout();
  const commandLine = [spec.file, ...spec.args].join(" ");
  try {
    let result: { stdout: string; stderr: string };
    if (spec.file.toLowerCase().endsWith(".cmd") || spec.file.toLowerCase().endsWith(".bat")) {
      // The command string is assembled only from this fixed, internal allowlist.
      result = await execFileAsync("cmd.exe", ["/d", "/s", "/c", commandLine], {
        cwd,
        timeout,
        maxBuffer: 8 * 1024 * 1024,
        windowsHide: true,
        shell: false,
        env: safeChildEnvironment()
      });
    } else {
      result = await execFileAsync(executable, spec.args, {
        cwd,
        timeout,
        maxBuffer: 8 * 1024 * 1024,
        windowsHide: true,
        shell: false,
        env: safeChildEnvironment()
      });
    }
    return {
      command: commandLine,
      cwd: relativeWorkspacePath(cwd),
      stdout: result.stdout.slice(-MAX_OUTPUT_CHARS),
      stderr: result.stderr.slice(-MAX_OUTPUT_CHARS),
      exitCode: 0,
      timedOut: false
    };
  } catch (error: any) {
    const timedOut = error?.killed === true || error?.code === "ETIMEDOUT";
    return {
      command: commandLine,
      cwd: relativeWorkspacePath(cwd),
      stdout: String(error?.stdout || "").slice(-MAX_OUTPUT_CHARS),
      stderr: String(error?.stderr || error?.message || "").slice(-MAX_OUTPUT_CHARS),
      exitCode: typeof error?.code === "number" ? error.code : 1,
      timedOut
    };
  }
}

export async function runShellCommand(
  shell: "cmd" | "powershell",
  command: string,
  cwdInput = ".",
  requestedTimeout?: number
): Promise<{
  shell: string;
  cwd: string;
  command: string;
  stdout: string;
  stderr: string;
  exitCode: number;
  timedOut: boolean;
  durationMs: number;
}> {
  if (process.platform !== "win32") {
    throw new Error("CMD and Windows PowerShell execution currently require Windows.");
  }
  if (!command.trim()) throw new Error("Command cannot be empty.");
  if (command.length > MAX_COMMAND_CHARS) {
    throw new Error(`Command exceeds the ${MAX_COMMAND_CHARS}-character limit.`);
  }
  if (command.includes("\\0")) throw new Error("Command contains a null character.");

  const cwd = await resolveWorkspacePath(cwdInput);
  const timeout = commandTimeout(requestedTimeout);
  const executable = shell === "cmd" ? "cmd.exe" : "powershell.exe";
  const args = shell === "cmd"
    ? ["/d", "/s", "/c", command]
    : ["-NoLogo", "-NoProfile", "-NonInteractive", "-Command", command];

  return await new Promise((resolve, reject) => {
    const started = Date.now();
    const child = spawn(executable, args, {
      cwd,
      env: safeChildEnvironment(),
      windowsHide: true,
      stdio: ["ignore", "pipe", "pipe"],
      shell: false
    });

    let stdout = "";
    let stderr = "";
    let timedOut = false;
    let settled = false;
    const append = (current: string, chunk: Buffer) =>
      (current + chunk.toString("utf8")).slice(-MAX_OUTPUT_CHARS);

    child.stdout.on("data", (chunk: Buffer) => { stdout = append(stdout, chunk); });
    child.stderr.on("data", (chunk: Buffer) => { stderr = append(stderr, chunk); });
    let timer: ReturnType<typeof setTimeout>;
    child.on("error", (error) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      reject(error);
    });

    timer = setTimeout(() => {
      timedOut = true;
      child.kill();
    }, timeout);

    child.on("close", (code) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      resolve({
        shell,
        cwd: relativeWorkspacePath(cwd),
        command,
        stdout,
        stderr,
        exitCode: typeof code === "number" ? code : (timedOut ? 124 : 1),
        timedOut,
        durationMs: Date.now() - started
      });
    });
  });
}
