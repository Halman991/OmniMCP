import { execFile } from "node:child_process";
import { promisify } from "node:util";
import path from "node:path";
import { resolveWorkspacePath, WORKSPACE_ROOT } from "./security.js";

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

const COMMANDS: Record<ApprovedCommand, { file: string; args: string[]; windowsOnly?: boolean }> = {
  "npm-typecheck": { file: "npm.cmd", args: ["run", "typecheck"], windowsOnly: true },
  "npm-test": { file: "npm.cmd", args: ["test"], windowsOnly: true },
  "npm-build": { file: "npm.cmd", args: ["run", "build"], windowsOnly: true },
  "npm-lint": { file: "npm.cmd", args: ["run", "lint"], windowsOnly: true },
  "gradle-tasks": { file: "gradlew.bat", args: ["tasks"], windowsOnly: true },
  "gradle-build": { file: "gradlew.bat", args: ["build"], windowsOnly: true },
  "gradle-test": { file: "gradlew.bat", args: ["test"], windowsOnly: true },
  "gradle-runClient": { file: "gradlew.bat", args: ["runClient"], windowsOnly: true },
  "maven-test": { file: "mvn.cmd", args: ["test"], windowsOnly: true },
  "maven-package": { file: "mvn.cmd", args: ["package"], windowsOnly: true },
  "python-pytest": { file: "python.exe", args: ["-m", "pytest"], windowsOnly: true }
};

export async function runApprovedCommand(
  command: ApprovedCommand,
  cwdInput = "."
): Promise<{ command: string; cwd: string; stdout: string; stderr: string; exitCode: number }> {
  const cwd = await resolveWorkspacePath(cwdInput);
  const spec = COMMANDS[command];
  if (!spec) throw new Error("Command is not on the approved list.");

  const executable = path.join(cwd, spec.file);
  const timeout = Math.min(
    Math.max(Number(process.env.COMMAND_TIMEOUT_MS || 120000), 1000),
    600000
  );

  try {
    const result = await execFileAsync(executable, spec.args, {
      cwd,
      timeout,
      maxBuffer: 8 * 1024 * 1024,
      windowsHide: true,
      shell: false
    });
    return {
      command: `${spec.file} ${spec.args.join(" ")}`,
      cwd,
      stdout: result.stdout.slice(-30000),
      stderr: result.stderr.slice(-30000),
      exitCode: 0
    };
  } catch (error: any) {
    return {
      command: `${spec.file} ${spec.args.join(" ")}`,
      cwd,
      stdout: String(error.stdout || "").slice(-30000),
      stderr: String(error.stderr || error.message || "").slice(-30000),
      exitCode: typeof error.code === "number" ? error.code : 1
    };
  }
}

export const workspaceRoot = WORKSPACE_ROOT;