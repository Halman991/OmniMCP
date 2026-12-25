import fs from "node:fs/promises";
import path from "node:path";
import { z } from "zod";
import { resolveWorkspacePath, relativeWorkspacePath } from "../security.js";

const SKIP = new Set(["node_modules", ".git", "dist", "build", ".gradle", ".idea"]);
const SOURCE_EXT = new Set([".ts", ".tsx", ".js", ".jsx", ".py", ".java", ".kt", ".cs", ".cpp", ".c", ".h", ".hpp", ".rs", ".go", ".html", ".css", ".json", ".toml", ".yml", ".yaml", ".gradle", ".kts"]);

export function registerProjectTools(server: any) {
  server.registerTool("project_inspect", {
    description: "Inspect a project: detect languages, build systems, manifests, source-file counts and common entry points.",
    inputSchema: { path: z.string().default("."), maxFiles: z.number().int().min(50).max(5000).default(1500) }
  }, async ({ path: input, maxFiles }: any) => {
    try {
      const root = await resolveWorkspacePath(input);
      const counts: Record<string, number> = {};
      const manifests: string[] = [];
      const entries: string[] = [];
      let scanned = 0;
      async function walk(dir: string): Promise<void> {
        if (scanned >= maxFiles) return;
        for (const ent of await fs.readdir(dir, { withFileTypes: true })) {
          if (scanned >= maxFiles) break;
          if (SKIP.has(ent.name) || ent.isSymbolicLink()) continue;
          const full = path.join(dir, ent.name);
          if (ent.isDirectory()) { await walk(full); continue; }
          if (!ent.isFile()) continue;
          scanned++;
          const ext = path.extname(ent.name).toLowerCase() || (ent.name === "Dockerfile" ? "Dockerfile" : "");
          if (ext) counts[ext] = (counts[ext] || 0) + 1;
          const rel = relativeWorkspacePath(full);
          if (["package.json", "pom.xml", "build.gradle", "build.gradle.kts", "settings.gradle", "settings.gradle.kts", "pyproject.toml", "requirements.txt", "Cargo.toml", "go.mod", "CMakeLists.txt"].includes(ent.name)) manifests.push(rel);
          if (/^(main|index|app|server|mod|modid)\.(ts|tsx|js|py|java|html)$/i.test(ent.name)) entries.push(rel);
        }
      }
      await walk(root);
      const buildSystems = [];
      if (manifests.some(x => x.endsWith("package.json"))) buildSystems.push("Node.js");
      if (manifests.some(x => /build\.gradle/.test(x))) buildSystems.push("Gradle");
      if (manifests.some(x => x.endsWith("pom.xml"))) buildSystems.push("Maven");
      if (manifests.some(x => /pyproject\.toml|requirements\.txt/.test(x))) buildSystems.push("Python");
      if (manifests.some(x => x.endsWith("Cargo.toml"))) buildSystems.push("Rust");
      if (manifests.some(x => x.endsWith("go.mod"))) buildSystems.push("Go");
      return ok({ root: relativeWorkspacePath(root), scannedFiles: scanned, truncated: scanned >= maxFiles, buildSystems, languageFileCounts: counts, manifests, likelyEntryPoints: entries });
    } catch (e) { return fail(e); }
  });

  server.registerTool("project_diagnostics", {
    description: "Run static project checks without executing project code: inspect manifests, scripts, Gradle wrapper and common configuration problems.",
    inputSchema: { path: z.string().default(".") }
  }, async ({ path: input }: { path: string }) => {
    try {
      const root = await resolveWorkspacePath(input);
      const issues: string[] = [];
      const facts: any = {};
      const exists = async (name: string) => {
        try { await fs.access(path.join(root, name)); return true; } catch { return false; }
      };
      if (await exists("package.json")) {
        try {
          const pkg = JSON.parse(await fs.readFile(path.join(root, "package.json"), "utf8"));
          facts.package = { name: pkg.name, version: pkg.version, scripts: Object.keys(pkg.scripts || {}) };
          if (!pkg.scripts) issues.push("package.json has no scripts section.");
          if (!await exists("node_modules")) issues.push("node_modules is missing; dependencies may not be installed.");
        } catch { issues.push("package.json is not valid JSON."); }
      }
      const gradle = await exists("build.gradle") || await exists("build.gradle.kts");
      if (gradle) {
        facts.gradle = {
          buildFile: await exists("build.gradle") ? "build.gradle" : "build.gradle.kts",
          wrapperPresent: await exists("gradlew.bat") && await exists("gradle/wrapper/gradle-wrapper.properties")
        };
        if (!facts.gradle.wrapperPresent) issues.push("Gradle wrapper files are incomplete or missing.");
      }
      if (await exists("pom.xml")) facts.maven = { pomPresent: true };
      if (await exists("pyproject.toml")) facts.python = { pyprojectPresent: true };
      if (Object.keys(facts).length === 0) issues.push("No recognized project manifest found at this directory level.");
      return ok({ root: relativeWorkspacePath(root), facts, issues, note: "These are static checks, not a compiler or test run." });
    } catch (e) { return fail(e); }
  });
}
function ok(value: unknown) { return { content: [{ type: "text" as const, text: JSON.stringify(value, null, 2) }] }; }
function fail(error: unknown) { return { isError: true, content: [{ type: "text" as const, text: error instanceof Error ? error.message : String(error) }] }; }