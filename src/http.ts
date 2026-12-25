import "dotenv/config";
import fs from "node:fs/promises";
import path from "node:path";
import express, { type Request, type Response, type NextFunction } from "express";
import { createRemoteJWKSet, jwtVerify } from "jose";
import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";
import { createOmniServer } from "./server.js";
import { closeBrowser } from "./modules/browser.js";

type AuthMode = "oauth" | "none";

interface AuthSettings {
  mode?: AuthMode;
  issuer?: string;
  jwksUrl?: string;
  audience?: string | string[];
  requiredScopes?: string[];
}

interface OmniMcpSettingsFile {
  auth?: AuthSettings;
}

interface LoadedAuthConfig {
  mode: AuthMode;
  issuer?: string;
  jwksUrl?: string;
  audience?: string | string[];
  requiredScopes: string[];
}

const HOST = process.env.HOST || "127.0.0.1";
const PORT = Number(process.env.PORT || 3000);
const SETTINGS_PATH =
  process.env.OMNI_MCP_SETTINGS || path.resolve(process.cwd(), "Omni.MCPsettings");

async function loadAuthConfig(): Promise<LoadedAuthConfig> {
  let fileAuth: AuthSettings | undefined;

  for (const candidate of [SETTINGS_PATH, `${SETTINGS_PATH}.json`]) {
    try {
      const raw = await fs.readFile(candidate, "utf8");
      const parsed = JSON.parse(raw) as OmniMcpSettingsFile;
      if (parsed.auth) {
        fileAuth = parsed.auth;
        break;
      }
    } catch (err) {
      const code = (err as NodeJS.ErrnoException).code;
      if (code !== "ENOENT") {
        throw new Error(`Failed reading settings file ${candidate}: ${(err as Error).message}`);
      }
    }
  }

  const envMode = process.env.AUTH_MODE?.toLowerCase();
  const mode: AuthMode =
    fileAuth?.mode === "none" || envMode === "none" ? "none" : "oauth";

  if (mode === "none") {
    return { mode: "none", requiredScopes: [] };
  }

  const issuer = fileAuth?.issuer || process.env.OAUTH_ISSUER;
  if (!issuer) {
    throw new Error(
      'OAuth is enabled by default. Configure auth.issuer in Omni.MCPsettings, set OAUTH_ISSUER, or set auth.mode to "none".'
    );
  }

  const normalizedIssuer = issuer.endsWith("/") ? issuer : `${issuer}/`;
  const jwksUrl =
    fileAuth?.jwksUrl ||
    process.env.OAUTH_JWKS_URL ||
    `${normalizedIssuer}.well-known/jwks.json`;

  const envAudience = process.env.OAUTH_AUDIENCE
    ? process.env.OAUTH_AUDIENCE.split(",").map((s) => s.trim()).filter(Boolean)
    : undefined;
  const audience = fileAuth?.audience ?? envAudience;

  const envScopes = process.env.OAUTH_REQUIRED_SCOPES
    ? process.env.OAUTH_REQUIRED_SCOPES.split(/[\s,]+/).filter(Boolean)
    : undefined;
  const requiredScopes = fileAuth?.requiredScopes ?? envScopes ?? [];

  return {
    mode: "oauth",
    issuer,
    jwksUrl,
    audience,
    requiredScopes
  };
}

function hasRequiredScopes(payload: Record<string, unknown>, requiredScopes: string[]): boolean {
  if (requiredScopes.length === 0) return true;

  const granted = new Set<string>();
  if (typeof payload.scope === "string") {
    for (const s of payload.scope.split(/\s+/)) {
      if (s) granted.add(s);
    }
  }
  if (Array.isArray(payload.scp)) {
    for (const s of payload.scp) {
      if (typeof s === "string") granted.add(s);
    }
  }

  return requiredScopes.every((scope) => granted.has(scope));
}

const authConfig = await loadAuthConfig();
const jwks =
  authConfig.mode === "oauth"
    ? createRemoteJWKSet(new URL(authConfig.jwksUrl!))
    : undefined;

const primaryAudience = Array.isArray(authConfig.audience)
  ? authConfig.audience[0]
  : authConfig.audience;

const resourceMetadataHeader = primaryAudience
  ? `, resource_metadata="${new URL("/.well-known/oauth-protected-resource", primaryAudience).toString()}"`
  : "";

async function requireOAuthBearer(req: Request, res: Response, next: NextFunction): Promise<void> {
  if (authConfig.mode === "none") {
    next();
    return;
  }

  const header = req.header("authorization") || "";
  if (!header.startsWith("Bearer ")) {
    res
      .status(401)
      .set("WWW-Authenticate", `Bearer realm="OmniMCP", error="invalid_request"${resourceMetadataHeader}`)
      .json({ error: "Missing Bearer token" });
    return;
  }

  const token = header.slice(7).trim();
  if (!token) {
    res
      .status(401)
      .set("WWW-Authenticate", `Bearer realm="OmniMCP", error="invalid_token"${resourceMetadataHeader}`)
      .json({ error: "Empty Bearer token" });
    return;
  }

  try {
    const { payload } = await jwtVerify(token, jwks!, {
      issuer: authConfig.issuer!,
      ...(authConfig.audience ? { audience: authConfig.audience } : {})
    });

    if (!hasRequiredScopes(payload as Record<string, unknown>, authConfig.requiredScopes)) {
      res
        .status(403)
        .set("WWW-Authenticate", `Bearer realm="OmniMCP", error="insufficient_scope"${resourceMetadataHeader}`)
        .json({ error: "Insufficient token scope" });
      return;
    }

    (req as Request & { authPayload?: unknown }).authPayload = payload;
    next();
  } catch {
    res
      .status(401)
      .set("WWW-Authenticate", `Bearer realm="OmniMCP", error="invalid_token"${resourceMetadataHeader}`)
      .json({ error: "Invalid or expired OAuth token" });
  }
}

const app = express();
app.disable("x-powered-by");
app.use(express.json({ limit: "2mb" }));

app.get("/health", (_req, res) => {
  res.json({ name: "OmniMCP", version: "1.0.0", status: "running", auth: authConfig.mode });
});

if (authConfig.mode === "oauth") {
  app.get("/.well-known/oauth-protected-resource", (_req, res) => {
    res.json({
      resource: primaryAudience,
      authorization_servers: [authConfig.issuer],
      scopes_supported: authConfig.requiredScopes
    });
  });
}

app.use("/mcp", requireOAuthBearer);

app.post("/mcp", async (req, res) => {
  const server = await createOmniServer();
  const transport = new StreamableHTTPServerTransport({
    sessionIdGenerator: undefined,
    enableJsonResponse: true
  });

  res.on("close", () => {
    void transport.close();
    void server.close();
  });

  try {
    await server.connect(transport);
    await transport.handleRequest(req, res, req.body);
  } catch (error) {
    console.error("MCP HTTP request failed:", error);
    if (!res.headersSent) {
      res.status(500).json({ error: "Internal MCP error" });
    }
  }
});

app.get("/mcp", (_req, res) => {
  res.status(405).send("SSE GET is not enabled in this stateless configuration.");
});

app.delete("/mcp", (_req, res) => {
  res.status(405).send("Stateless transport does not support session deletion.");
});

const httpServer = app.listen(PORT, HOST, () => {
  if (authConfig.mode === "none") {
    console.warn("WARNING: OmniMCP is running with auth.mode='none'. Anyone with access to this URL can run tools!");
  }
  console.log(`OmniMCP HTTP listening at http://${HOST}:${PORT} (auth: ${authConfig.mode})`);
  console.log(`MCP endpoint: http://${HOST}:${PORT}/mcp`);
});

async function shutdown() {
  console.log("Shutting down OmniMCP...");
  await closeBrowser().catch(() => undefined);
  httpServer.close(() => process.exit(0));
  setTimeout(() => process.exit(1), 5000).unref();
}

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);