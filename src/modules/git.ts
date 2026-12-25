import { execFile } from "node:child_process";
import { promisify } from "node:util";
import { z } from "zod";
import { resolveWorkspacePath, relativeWorkspacePath } from "../security.js";

const exec = promisify(execFile);

async function git(cwd: string, args: string[]) {
  const result = await exec("git", args, { cwd, timeout: 30000, maxBuffer: 2 * 1024 * 1024, windowsHide: true, shell: false });
  return result.stdout.trim();
}

export function registerGitTools(server: any) {
  server.registerTool("git_status", {
    description: "Get Git status for a repository inside the workspace.",
    inputSchema: { path: z.string().default(".") }
  }, async ({ path: input }: { path: string }) => {
    try {
      const cwd = await resolveWorkspacePath(input);
      return ok(await git(cwd, ["status", "--short", "--branch"]));
    } catch (e) { return fail(e); }
  });

  server.registerTool("git_diff", {
    description: "Show a bounded Git diff. Does not change the repository.",
    inputSchema: { path: z.string().default("."), staged: z.boolean().default(false) }
  }, async ({ path: input, staged }: any) => {
    try {
      const cwd = await resolveWorkspacePath(input);
      const args = ["diff", "--no-ext-diff", "--no-color"];
      if (staged) args.push("--cached");
      args.push("--", ".");
      return ok((await git(cwd, args)).slice(0, 50000));
    } catch (e) { return fail(e); }
  });

  server.registerTool("git_log", {
    description: "Show recent Git commits.",
    inputSchema: { path: z.string().default("."), count: z.number().int().min(1).max(50).default(10) }
  }, async ({ path: input, count }: any) => {
    try {
      const cwd = await resolveWorkspacePath(input);
      return ok(await git(cwd, ["log", `-${count}`, "--oneline", "--decorate"]));
    } catch (e) { return fail(e); }
  });

  server.registerTool("git_branches", {
    description: "List local and remote Git branches.",
    inputSchema: { path: z.string().default(".") }
  }, async ({ path: input }: { path: string }) => {
    try {
      const cwd = await resolveWorkspacePath(input);
      return ok(await git(cwd, ["branch", "--all", "--no-color"]));
    } catch (e) { return fail(e); }
  });

  server.registerTool("git_create_branch", {
    description: "Create and switch to a new branch. Requires confirmation=true.",
    inputSchema: { path: z.string().default("."), name: z.string().regex(/^[A-Za-z0-9][A-Za-z0-9._/-]{0,79}$/), confirmation: z.literal(true) }
  }, async ({ path: input, name, confirmation }: any) => {
    try {
      if (!confirmation) throw new Error("Explicit confirmation required.");
      if (name.includes("..") || name.endsWith("/") || name.includes("//")) throw new Error("Invalid branch name.");
      const cwd = await resolveWorkspacePath(input);
      return ok(await git(cwd, ["switch", "-c", name]));
    } catch (e) { return fail(e); }
  });

  server.registerTool("git_stage_and_commit", {
    description: "Stage explicitly named workspace-relative files and commit them. Requires confirmation=true. Does not support staging the entire repository.",
    inputSchema: {
      path: z.string().default("."),
      files: z.array(z.string().min(1)).min(1).max(30),
      message: z.string().min(1).max(200),
      confirmation: z.literal(true)
    }
  }, async ({ path: input, files, message, confirmation }: any) => {
    try {
      if (!confirmation) throw new Error("Explicit confirmation required.");
      const cwd = await resolveWorkspacePath(input);
      const safeFiles: string[] = [];
      for (const item of files) {
        const full = await resolveWorkspacePath(`${input.replace(/[\\/]+$/, "")}/${item}`);
        safeFiles.push(relativeWorkspacePath(full));
      }
      await git(cwd, ["add", "--", ...safeFiles]);
      return ok(await git(cwd, ["commit", "-m", message]));
    } catch (e) { return fail(e); }
  });
}
function ok(value: unknown) { return { content: [{ type: "text" as const, text: typeof value === "string" ? value : JSON.stringify(value, null, 2) }] }; }
function fail(error: unknown) { return { isError: true, content: [{ type: "text" as const, text: error instanceof Error ? error.message : String(error) }] }; }