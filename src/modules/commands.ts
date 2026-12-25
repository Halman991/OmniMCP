import { z } from "zod";
import { runApprovedCommand, runShellCommand, APPROVED_COMMANDS } from "../commands.js";

export function registerCommandTools(server: any) {
  server.registerTool("command_list_approved", {
    description: "List the exact predefined development commands OmniMCP is allowed to run."
  }, async () => ({
    content: [{ type: "text", text: APPROVED_COMMANDS.join("\n") }]
  }));

  server.registerTool("command_run_approved", {
    description: "Run one predefined development command in a workspace project. The command must be on the approved list and explicit confirmation is required.",
    inputSchema: {
      command: z.enum(APPROVED_COMMANDS),
      path: z.string().default("."),
      confirmation: z.literal(true)
    }
  }, async ({ command, path, confirmation }: any) => {
    try {
      if (confirmation !== true) throw new Error("Explicit confirmation required.");
      const result = await runApprovedCommand(command, path);
      return {
        isError: result.exitCode !== 0,
        content: [{ type: "text", text: JSON.stringify(result, null, 2) }]
      };
    } catch (e) {
      return {
        isError: true,
        content: [{ type: "text", text: e instanceof Error ? e.message : String(e) }]
      };
    }
  });

  server.registerTool("command_run", {
    description: "Run a CMD or Windows PowerShell command with the selected workspace project as its working directory. This is a general command runner, not a sandbox: commands may still affect the computer and files accessible to the current Windows account. Explicit confirmation is required for every run.",
    inputSchema: {
      shell: z.enum(["cmd", "powershell"]),
      command: z.string().min(1).max(8000),
      path: z.string().default("."),
      timeoutMs: z.number().int().min(1000).max(600000).optional(),
      confirmation: z.literal(true)
    }
  }, async ({ shell, command, path, timeoutMs, confirmation }: any) => {
    try {
      if (confirmation !== true) throw new Error("Explicit confirmation required.");
      const result = await runShellCommand(shell, command, path, timeoutMs);
      return {
        isError: result.exitCode !== 0,
        content: [{ type: "text", text: JSON.stringify(result, null, 2) }]
      };
    } catch (e) {
      return {
        isError: true,
        content: [{ type: "text", text: e instanceof Error ? e.message : String(e) }]
      };
    }
  });
}
