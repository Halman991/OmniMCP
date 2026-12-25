import fs from "node:fs/promises";
import path from "node:path";
import { z } from "zod";
import {
  resolveWorkspacePath,
  relativeWorkspacePath,
  isInsideRoot,
  WORKSPACE_ROOT
} from "../security.js";

const MAX_BINARY_BYTES = 8 * 1024 * 1024;

async function assertParentInsideWorkspace(target: string): Promise<void> {
  const parent = await fs.realpath(path.dirname(target));
  if (!isInsideRoot(parent)) {
    throw new Error("Destination parent is outside WORKSPACE_ROOT.");
  }
}

function isSameOrChild(parent: string, candidate: string): boolean {
  const relative = path.relative(parent, candidate);
  return relative === "" || (!relative.startsWith("..") && !path.isAbsolute(relative));
}

async function destinationExists(target: string): Promise<boolean> {
  try {
    await fs.lstat(target);
    return true;
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return false;
    throw error;
  }
}

async function prepareDestination(target: string, overwrite: boolean): Promise<void> {
  await assertParentInsideWorkspace(target);
  if (!(await destinationExists(target))) return;
  if (!overwrite) throw new Error("Destination already exists. Set overwrite=true to replace it.");
  if (target === path.resolve(WORKSPACE_ROOT)) {
    throw new Error("Replacing the workspace root is forbidden.");
  }
  const stat = await fs.lstat(target);
  if (stat.isSymbolicLink() || stat.isFile()) await fs.unlink(target);
  else if (stat.isDirectory()) await fs.rm(target, { recursive: true, force: false });
  else throw new Error("Cannot replace this special filesystem entry.");
}

export function registerAdvancedFileTools(server: any) {
  server.registerTool("workspace_metadata", {
    description: "Get filesystem metadata for an item inside the workspace.",
    inputSchema: { path: z.string() }
  }, async ({ path: input }: { path: string }) => {
    try {
      const target = await resolveWorkspacePath(input);
      const stat = await fs.lstat(target);
      return ok({
        path: relativeWorkspacePath(target),
        kind: stat.isSymbolicLink() ? "symlink" : stat.isDirectory() ? "directory" : stat.isFile() ? "file" : "other",
        sizeBytes: stat.size,
        createdAt: stat.birthtime.toISOString(),
        modifiedAt: stat.mtime.toISOString(),
        accessedAt: stat.atime.toISOString(),
        permissions: (stat.mode & 0o777).toString(8)
      });
    } catch (error) { return fail(error); }
  });

  server.registerTool("workspace_copy", {
    description: "Copy a file or directory within WORKSPACE_ROOT. Replacing an existing destination requires overwrite=true.",
    inputSchema: {
      source: z.string().min(1),
      destination: z.string().min(1),
      overwrite: z.boolean().default(false)
    }
  }, async ({ source, destination, overwrite }: any) => {
    try {
      const from = await resolveWorkspacePath(source);
      const to = await resolveWorkspacePath(destination);
      if (from === to) throw new Error("Source and destination are the same path.");
      const stat = await fs.lstat(from);
      if (stat.isSymbolicLink()) throw new Error("Copying symbolic links is not supported.");
      if (stat.isDirectory() && isSameOrChild(from, to)) {
        throw new Error("A directory cannot be copied into itself or one of its descendants.");
      }
      await prepareDestination(to, overwrite);
      await fs.cp(from, to, { recursive: true, force: false, errorOnExist: true, dereference: false, preserveTimestamps: true });
      return ok({ copied: relativeWorkspacePath(from), destination: relativeWorkspacePath(to) });
    } catch (error) { return fail(error); }
  });

  server.registerTool("workspace_move", {
    description: "Move a file or directory within WORKSPACE_ROOT. Replacing an existing destination requires overwrite=true.",
    inputSchema: {
      source: z.string().min(1),
      destination: z.string().min(1),
      overwrite: z.boolean().default(false)
    }
  }, async ({ source, destination, overwrite }: any) => {
    try {
      const from = await resolveWorkspacePath(source);
      const to = await resolveWorkspacePath(destination);
      if (from === to) throw new Error("Source and destination are the same path.");
      if (from === path.resolve(WORKSPACE_ROOT)) throw new Error("Moving the workspace root is forbidden.");
      const stat = await fs.lstat(from);
      if (stat.isSymbolicLink()) throw new Error("Moving symbolic links is not supported.");
      if (stat.isDirectory() && isSameOrChild(from, to)) {
        throw new Error("A directory cannot be moved into itself or one of its descendants.");
      }
      await prepareDestination(to, overwrite);
      await fs.rename(from, to);
      return ok({ moved: relativeWorkspacePath(from), destination: relativeWorkspacePath(to) });
    } catch (error) { return fail(error); }
  });

  server.registerTool("workspace_rename", {
    description: "Rename a file or directory without changing its parent folder.",
    inputSchema: {
      path: z.string().min(1),
      newName: z.string().min(1).max(255),
      overwrite: z.boolean().default(false)
    }
  }, async ({ path: input, newName, overwrite }: any) => {
    try {
      if (newName === "." || newName === ".." || /[<>:"|?*]/.test(newName) ||
          newName.includes("/") || newName.includes("\\\\") || newName.includes("\\0")) {
        throw new Error("newName must be a single valid folder or file name.");
      }
      const from = await resolveWorkspacePath(input);
      if (from === path.resolve(WORKSPACE_ROOT)) throw new Error("Renaming the workspace root is forbidden.");
      const stat = await fs.lstat(from);
      if (stat.isSymbolicLink()) throw new Error("Renaming symbolic links is not supported.");
      const to = path.join(path.dirname(from), newName);
      await prepareDestination(to, overwrite);
      await fs.rename(from, to);
      return ok({ renamed: relativeWorkspacePath(from), destination: relativeWorkspacePath(to) });
    } catch (error) { return fail(error); }
  });

  server.registerTool("workspace_read_binary", {
    description: "Read a binary file inside the workspace as base64 (maximum 8 MB).",
    inputSchema: { path: z.string().min(1) }
  }, async ({ path: input }: { path: string }) => {
    try {
      const target = await resolveWorkspacePath(input);
      const stat = await fs.lstat(target);
      if (!stat.isFile() || stat.isSymbolicLink()) throw new Error("Expected a regular file.");
      if (stat.size > MAX_BINARY_BYTES) throw new Error("File exceeds the 8 MB binary limit.");
      const data = await fs.readFile(target);
      return ok({ path: relativeWorkspacePath(target), sizeBytes: data.length, encoding: "base64", data: data.toString("base64") });
    } catch (error) { return fail(error); }
  });

  server.registerTool("workspace_write_binary", {
    description: "Write base64-encoded binary data to a file inside the workspace (maximum 8 MB).",
    inputSchema: {
      path: z.string().min(1),
      data: z.string().max(Math.ceil(MAX_BINARY_BYTES * 4 / 3) + 8),
      overwrite: z.boolean().default(false)
    }
  }, async ({ path: input, data, overwrite }: any) => {
    try {
      const target = await resolveWorkspacePath(input);
      const bytes = Buffer.from(data, "base64");
      if (bytes.length > MAX_BINARY_BYTES) throw new Error("Decoded data exceeds the 8 MB binary limit.");
      if (bytes.toString("base64").replace(/=+$/, "") !== data.replace(/=+$/, "")) {
        throw new Error("Input is not valid base64.");
      }
      await prepareDestination(target, overwrite);
      const temp = `${target}.omnimcp-tmp-${Date.now()}`;
      await fs.writeFile(temp, bytes, { flag: "wx" });
      await fs.rename(temp, target);
      return ok({ written: relativeWorkspacePath(target), sizeBytes: bytes.length });
    } catch (error) { return fail(error); }
  });
}

function ok(value: unknown) {
  return { content: [{ type: "text" as const, text: JSON.stringify(value, null, 2) }] };
}
function fail(error: unknown) {
  return { isError: true, content: [{ type: "text" as const, text: error instanceof Error ? error.message : String(error) }] };
}
