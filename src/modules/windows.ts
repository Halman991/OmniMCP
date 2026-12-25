import { execFile } from "node:child_process";
import { promisify } from "node:util";
import os from "node:os";
import path from "node:path";
import { z } from "zod";
import { resolveWorkspacePath } from "../security.js";

const exec = promisify(execFile);

export function registerWindowsTools(server: any) {
  server.registerTool("windows_system_info", {
    description: "Return basic operating-system and runtime information."
  }, async () => ({
    content: [{ type: "text", text: JSON.stringify({
      platform: os.platform(),
      release: os.release(),
      architecture: os.arch(),
      hostname: os.hostname(),
      node: process.version,
      uptimeSeconds: os.uptime(),
      totalMemoryBytes: os.totalmem(),
      freeMemoryBytes: os.freemem()
    }, null, 2) }]
  }));

  server.registerTool("windows_list_windows", {
    description: "List visible Windows application windows by process name, ID, and window title. Read-only.",
    inputSchema: { limit: z.number().int().min(1).max(100).default(40) }
  }, async ({ limit }: { limit: number }) => {
    if (process.platform !== "win32") return fail("This tool requires Windows.");
    try {
      const n = Math.min(Math.max(limit, 1), 100);
      const script = `Get-Process | Where-Object { $_.MainWindowHandle -ne 0 } | Select-Object -First ${n} ProcessName,Id,MainWindowTitle | ConvertTo-Json -Compress`;
      const { stdout } = await exec("powershell.exe", ["-NoProfile", "-NonInteractive", "-Command", script], {
        timeout: 15000, windowsHide: true, maxBuffer: 1024 * 1024, shell: false
      });
      return ok(stdout.trim() || "[]");
    } catch (e) { return fail(e); }
  });

  server.registerTool("windows_list_processes", {
    description: "List running Windows processes by name and memory use. Does not expose command lines or terminate processes.",
    inputSchema: { limit: z.number().int().min(1).max(100).default(30) }
  }, async ({ limit }: { limit: number }) => {
    if (process.platform !== "win32") return fail("This tool requires Windows.");
    try {
      const n = Math.min(Math.max(limit, 1), 100);
      const script = `Get-Process | Sort-Object WorkingSet64 -Descending | Select-Object -First ${n} ProcessName,Id,CPU,WorkingSet64 | ConvertTo-Json -Compress`;
      const { stdout } = await exec("powershell.exe", ["-NoProfile", "-NonInteractive", "-Command", script], {
        timeout: 15000, windowsHide: true, maxBuffer: 1024 * 1024, shell: false
      });
      return ok(stdout.trim() || "[]");
    } catch (e) { return fail(e); }
  });

  server.registerTool("windows_screenshot", {
    description: "Capture the primary Windows desktop as a PNG image. The screenshot may contain private information, so only use when the user requests it.",
    inputSchema: {}
  }, async () => {
    if (process.platform !== "win32") return fail("This tool requires Windows.");
    const script = [
      "Add-Type -AssemblyName System.Windows.Forms",
      "Add-Type -AssemblyName System.Drawing",
      "$b = [System.Windows.Forms.Screen]::PrimaryScreen.Bounds",
      "$bmp = New-Object System.Drawing.Bitmap($b.Width, $b.Height)",
      "$g = [System.Drawing.Graphics]::FromImage($bmp)",
      "$g.CopyFromScreen($b.Location, [System.Drawing.Point]::Empty, $b.Size)",
      "$m = New-Object System.IO.MemoryStream",
      "$bmp.Save($m, [System.Drawing.Imaging.ImageFormat]::Png)",
      "[Convert]::ToBase64String($m.ToArray())",
      "$g.Dispose(); $bmp.Dispose(); $m.Dispose()"
    ].join("; ");
    try {
      const { stdout } = await exec("powershell.exe", ["-NoProfile", "-NonInteractive", "-Command", script], {
        timeout: 20000, windowsHide: true, maxBuffer: 15 * 1024 * 1024, shell: false
      });
      const base64 = stdout.trim().split(/\r?\n/).pop() || "";
      if (!base64) throw new Error("Screenshot returned no image data.");
      return { content: [
        { type: "text" as const, text: "Primary desktop screenshot." },
        { type: "image" as const, data: base64, mimeType: "image/png" }
      ] };
    } catch (e) { return fail(e); }
  });

  server.registerTool("windows_launch_app", {
    description: "Launch one of three approved Windows applications. Explorer can only open a folder inside WORKSPACE_ROOT.",
    inputSchema: {
      app: z.enum(["notepad", "calculator", "explorer"]),
      workspacePath: z.string().optional()
    }
  }, async ({ app, workspacePath }: { app: "notepad" | "calculator" | "explorer"; workspacePath?: string }) => {
    if (process.platform !== "win32") return fail("This tool requires Windows.");
    try {
      const executable = app === "notepad" ? "notepad.exe" :
        app === "calculator" ? "calc.exe" : "explorer.exe";
      const args: string[] = [];
      if (app === "explorer" && workspacePath) {
        args.push(await resolveWorkspacePath(workspacePath));
      } else if (workspacePath) {
        throw new Error("workspacePath is only supported for Explorer.");
      }
      const { spawn } = await import("node:child_process");
      const child = spawn(executable, args, { detached: true, stdio: "ignore", windowsHide: false });
      child.unref();
      return ok(`Launched ${app}.`);
    } catch (e) { return fail(e); }
  });
}

function ok(value: unknown) {
  return { content: [{ type: "text" as const, text: typeof value === "string" ? value : JSON.stringify(value, null, 2) }] };
}
function fail(error: unknown) {
  return { isError: true, content: [{ type: "text" as const, text: error instanceof Error ? error.message : String(error) }] };
}