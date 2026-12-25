import fs from "node:fs/promises";
import path from "node:path";
import { z } from "zod";
import { resolveWorkspacePath, relativeWorkspacePath, assertRegularFile, isInsideRoot, WORKSPACE_ROOT } from "../security.js";

const MAX_TEXT_BYTES = 2 * 1024 * 1024;
const MAX_RESULTS = 300;
const SKIP = new Set(["node_modules", ".git", "dist", "build", ".gradle", ".idea"]);

export function registerFileTools(server: any) {
  server.registerTool("workspace_list", {
    description: "List entries in a directory inside the allowed workspace.",
    inputSchema: { path: z.string().default(".") }
  }, async ({ path: input }: { path: string }) => {
    try {
      const dir = await resolveWorkspacePath(input);
      const entries = await fs.readdir(dir, { withFileTypes: true });
      const result = [];
      for (const entry of entries) {
        const full = path.join(dir, entry.name);
        const stat = await fs.lstat(full);
        result.push({
          name: entry.name,
          path: relativeWorkspacePath(full),
          kind: entry.isSymbolicLink() ? "symlink" :
            entry.isDirectory() ? "directory" : entry.isFile() ? "file" : "other",
          size: stat.size
        });
      }
      return { content: [{ type: "text", text: JSON.stringify(result, null, 2) }] };
    } catch (e) { return fail(e); }
  });

  server.registerTool("workspace_tree", {
    description: "Build a bounded directory tree, excluding common dependency/build folders.",
    inputSchema: {
      path: z.string().default("."),
      maxDepth: z.number().int().min(1).max(8).default(4),
      maxEntries: z.number().int().min(10).max(1000).default(300)
    }
  }, async ({ path: input, maxDepth, maxEntries }: any) => {
    try {
      const base = await resolveWorkspacePath(input);
      let count = 0;
      async function walk(dir: string, depth: number): Promise<any[]> {
        if (depth > maxDepth || count >= maxEntries) return [];
        const entries = await fs.readdir(dir, { withFileTypes: true });
        const nodes = [];
        for (const ent of entries) {
          if (count >= maxEntries) break;
          if (SKIP.has(ent.name)) continue;
          count++;
          const full = path.join(dir, ent.name);
          const node: any = { name: ent.name, kind: ent.isSymbolicLink() ? "symlink" : ent.isDirectory() ? "directory" : "file" };
          if (ent.isDirectory()) node.children = await walk(full, depth + 1);
          nodes.push(node);
        }
        return nodes;
      }
      return ok({ root: relativeWorkspacePath(base), entries: await walk(base, 1), truncated: count >= maxEntries });
    } catch (e) { return fail(e); }
  });

  server.registerTool("workspace_read", {
    description: "Read a UTF-8 text file inside the allowed workspace (maximum 2 MB).",
    inputSchema: { path: z.string() }
  }, async ({ path: input }: { path: string }) => {
    try {
      const file = await resolveWorkspacePath(input);
      await assertRegularFile(file);
      const stat = await fs.stat(file);
      if (stat.size > MAX_TEXT_BYTES) throw new Error("File exceeds the 2 MB limit.");
      const text = await fs.readFile(file, "utf8");
      if (text.includes("\0")) throw new Error("Binary files cannot be read as text.");
      return ok(text);
    } catch (e) { return fail(e); }
  });

  server.registerTool("workspace_write", {
    description: "Create or replace a UTF-8 file inside the allowed workspace. Existing symlinks are refused.",
    inputSchema: { path: z.string(), content: z.string().max(MAX_TEXT_BYTES) }
  }, async ({ path: input, content }: { path: string; content: string }) => {
    try {
      const file = await resolveWorkspacePath(input);
      const parent = await fs.realpath(path.dirname(file));
      if (!isInsideRoot(parent)) throw new Error("Parent directory escapes workspace.");
      try {
        await assertRegularFile(file);
      } catch (e: any) {
        if (e.code !== "ENOENT") throw e;
      }
      const temp = `${file}.omnimcp-tmp`;
      await fs.writeFile(temp, content, { encoding: "utf8", flag: "wx" });
      await fs.rename(temp, file);
      return ok(`Saved ${relativeWorkspacePath(file)}`);
    } catch (e) { return fail(e); }
  });

  server.registerTool("workspace_search", {
    description: "Search literal text through text files in the workspace.",
    inputSchema: {
      query: z.string().min(1).max(500),
      path: z.string().default("."),
      maxResults: z.number().int().min(1).max(MAX_RESULTS).default(100)
    }
  }, async ({ query, path: input, maxResults }: any) => {
    try {
      const start = await resolveWorkspacePath(input);
      const matches: any[] = [];
      async function walk(dir: string): Promise<void> {
        if (matches.length >= maxResults) return;
        const entries = await fs.readdir(dir, { withFileTypes: true });
        for (const ent of entries) {
          if (matches.length >= maxResults) break;
          if (SKIP.has(ent.name) || ent.isSymbolicLink()) continue;
          const full = path.join(dir, ent.name);
          if (ent.isDirectory()) { await walk(full); continue; }
          if (!ent.isFile()) continue;
          const st = await fs.stat(full);
          if (st.size > MAX_TEXT_BYTES) continue;
          const content = await fs.readFile(full, "utf8");
          if (content.includes("\0")) continue;
          content.split(/\r?\n/).forEach((line, i) => {
            if (line.toLowerCase().includes(query.toLowerCase()) && matches.length < maxResults) {
              matches.push({ file: relativeWorkspacePath(full), line: i + 1, text: line.slice(0, 500) });
            }
          });
        }
      }
      await walk(start);
      return ok({ matches, truncated: matches.length >= maxResults });
    } catch (e) { return fail(e); }
  });

  server.registerTool("workspace_mkdir", {
    description: "Create a directory inside the allowed workspace.",
    inputSchema: { path: z.string() }
  }, async ({ path: input }: { path: string }) => {
    try {
      const dir = await resolveWorkspacePath(input);
      await fs.mkdir(dir, { recursive: true });
      return ok(`Created ${relativeWorkspacePath(dir)}`);
    } catch (e) { return fail(e); }
  });

  server.registerTool("workspace_delete", {
    description: "Delete a file or directory inside the workspace. Requires explicit confirmation=true.",
    inputSchema: { path: z.string(), confirmation: z.literal(true) }
  }, async ({ path: input, confirmation }: { path: string; confirmation: true }) => {
    try {
      if (confirmation !== true) throw new Error("Explicit confirmation required.");
      const target = await resolveWorkspacePath(input);
      if (target === path.resolve(WORKSPACE_ROOT)) {
        throw new Error("Deleting the workspace root is forbidden.");
      }
      const stat = await fs.lstat(target);
      if (stat.isSymbolicLink()) await fs.unlink(target);
      else if (stat.isDirectory()) await fs.rm(target, { recursive: true, force: false });
      else await fs.unlink(target);
      return ok(`Deleted ${relativeWorkspacePath(target)}`);
    } catch (e) { return fail(e); }
  });
}

function ok(value: unknown) {
  return { content: [{ type: "text" as const, text: typeof value === "string" ? value : JSON.stringify(value, null, 2) }] };
}
function fail(error: unknown) {
  return { isError: true, content: [{ type: "text" as const, text: error instanceof Error ? error.message : String(error) }] };
}