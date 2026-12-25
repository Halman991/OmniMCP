import fs from "node:fs/promises";
import path from "node:path";

export const WORKSPACE_ROOT = path.resolve(
  process.env.WORKSPACE_ROOT || path.join(process.cwd(), "workspace")
);

export function isInsideRoot(candidate: string): boolean {
  const relative = path.relative(WORKSPACE_ROOT, candidate);
  return relative === "" ||
    (!relative.startsWith("..") && !path.isAbsolute(relative));
}

export async function resolveWorkspacePath(input: string): Promise<string> {
  const target = path.resolve(WORKSPACE_ROOT, input || ".");
  if (!isInsideRoot(target)) {
    throw new Error("Access denied: path is outside WORKSPACE_ROOT.");
  }

  let resolved: string;
  try {
    resolved = await fs.realpath(target);
  } catch (error) {
    const code = (error as NodeJS.ErrnoException).code;
    if (code !== "ENOENT") throw error;
    const parent = await fs.realpath(path.dirname(target));
    resolved = path.join(parent, path.basename(target));
  }

  if (!isInsideRoot(resolved)) {
    throw new Error("Access denied: symbolic link escapes WORKSPACE_ROOT.");
  }
  return target;
}

export async function ensureWorkspace(): Promise<void> {
  await fs.mkdir(WORKSPACE_ROOT, { recursive: true });
  const real = await fs.realpath(WORKSPACE_ROOT);
  if (path.resolve(real) !== WORKSPACE_ROOT) {
    throw new Error("WORKSPACE_ROOT resolves through a symbolic link. Choose a real directory.");
  }
}

export function relativeWorkspacePath(target: string): string {
  return path.relative(WORKSPACE_ROOT, target) || ".";
}

export async function assertRegularFile(target: string): Promise<void> {
  const info = await fs.lstat(target);
  if (info.isSymbolicLink() || !info.isFile()) {
    throw new Error("Expected a regular file; links and special files are not allowed.");
  }
}