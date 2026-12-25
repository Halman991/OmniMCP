import { z } from "zod";
import { runApprovedCommand, APPROVED_COMMANDS } from "../commands.js";

export function registerCommandTools(server: any) {
  server.registerTool("command_list_approved", {
    description: "List the exact development commands OmniMCP is allowed to run."
  }, async () => ({
    content: [{ type: "text", text: APPROVED_COMMANDS.join("\n") }]
  }));

  server.registerTool("command_run_approved", {
    description: "Run one fixed, approved development command in a workspace project. Arbitrary commands and extra arguments are not accepted.",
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
      return { isError: true, content: [{ type: "text", text: e instanceof Error ? e.message : String(e) }] };
    }
  });
}