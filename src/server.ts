import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { ensureWorkspace } from "./security.js";
import { registerFileTools } from "./modules/files.js";
import { registerAdvancedFileTools } from "./modules/files-advanced.js";
import { registerProjectTools } from "./modules/projects.js";
import { registerGitTools } from "./modules/git.js";
import { registerCommandTools } from "./modules/commands.js";
import { registerBrowserTools } from "./modules/browser.js";
import { registerWindowsTools } from "./modules/windows.js";

export async function createOmniServer() {
  await ensureWorkspace();
  const server = new McpServer({
    name: "OmniMCP",
    version: "1.0.0"
  });

  registerFileTools(server);
  registerAdvancedFileTools(server);
  registerProjectTools(server);
  registerGitTools(server);
  registerCommandTools(server);
  registerBrowserTools(server);
  registerWindowsTools(server);

  return server;
}