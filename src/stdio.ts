import "dotenv/config";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { createOmniServer } from "./server.js";

const server = await createOmniServer();
const transport = new StdioServerTransport();
await server.connect(transport);