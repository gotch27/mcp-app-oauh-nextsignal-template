import { MCPServer, error, object, oauthCustomProvider, text, widget } from "mcp-use/server";
import { z } from "zod";

import { getAuthKitDomain, getMcpBaseUrl, verifyWorkOSBearerToken, type WorkOSClaims } from "@/lib/workos-auth";
import { app } from "@/nextsignal/app";
import type { Fruit } from "@/nextsignal/processes/data/fruits";
import type { FruitSearchResult } from "@/nextsignal/processes/business/search-fruits";
import type { UserProfile } from "@/nextsignal/services/workos";

const authKitDomain = getAuthKitDomain();

const fruitSchema = z.object({
  id: z.string(),
  name: z.string(),
  color: z.string(),
  flavor: z.string(),
  region: z.string(),
  notes: z.string(),
});

const profileSchema = z.object({
  userId: z.string(),
  displayName: z.string(),
  email: z.string().optional(),
  organizationId: z.string().optional(),
  roles: z.array(z.string()),
  permissions: z.array(z.string()),
  source: z.enum(["token", "workos-api"]),
});

const fruitSearchOutputSchema = z.object({
  query: z.string(),
  results: z.array(fruitSchema),
  profile: profileSchema,
  generatedAt: z.string(),
});

const server = new MCPServer({
  name: "nextsignal-workos-mcp-app",
  version: "0.1.0",
  title: "NextSignal WorkOS MCP App",
  description: "Starter MCP App with Manufact widgets, WorkOS OAuth, and NextSignal processes.",
  baseUrl: getMcpBaseUrl(),
  oauth: oauthCustomProvider({
    issuer: authKitDomain,
    authEndpoint: `${authKitDomain}/oauth2/authorize`,
    tokenEndpoint: `${authKitDomain}/oauth2/token`,
    scopesSupported: ["openid", "profile", "email", "offline_access"],
    grantTypesSupported: ["authorization_code", "refresh_token"],
    verifyToken: async (token) => {
      const verified = await verifyWorkOSBearerToken(token);
      return { payload: verified.payload as Record<string, unknown> };
    },
    getUserInfo: (payload) => {
      const claims = payload as WorkOSClaims;
      const scope = typeof claims.scope === "string" ? claims.scope.split(" ").filter(Boolean) : [];

      return {
        userId: String(claims.sub),
        email: claims.email,
        name: claims.name,
        username: claims.preferred_username,
        picture: claims.picture,
        roles: Array.isArray(claims.roles) ? claims.roles : [],
        permissions: Array.isArray(claims.permissions) ? claims.permissions : [],
        scopes: scope,
        organization_id: claims.org_id,
        email_verified: claims.email_verified,
      };
    },
  }),
});

function getUserId(ctx: { auth?: { user?: { userId?: unknown } } }) {
  const userId = ctx.auth?.user?.userId;

  if (typeof userId !== "string" || !userId) {
    throw new Error("Authenticated WorkOS user id is missing.");
  }

  return userId;
}

function getClaims(ctx: { auth?: { payload?: unknown } }) {
  return ctx.auth?.payload as WorkOSClaims | undefined;
}

function firstError(result: { errors?: { publicMessage?: string; message: string }[] }) {
  return result.errors?.[0]?.publicMessage ?? result.errors?.[0]?.message ?? "Process failed.";
}

server.tool(
  {
    name: "get-user-profile",
    description: "Return the authenticated WorkOS user profile through a NextSignal process.",
    annotations: {
      readOnlyHint: true,
      destructiveHint: false,
      openWorldHint: true,
    },
    outputSchema: profileSchema,
  },
  async (_args, ctx) => {
    const result = await app.dispatch<{ userId: string; claims?: WorkOSClaims }, UserProfile>(
      "users.profile.get",
      {
        userId: getUserId(ctx),
        claims: getClaims(ctx),
      },
    );

    return result.ok && result.data ? object(result.data) : error(firstError(result));
  },
);

server.tool(
  {
    name: "get-fruit-details",
    description: "Return details for one demo fruit. Widgets can call this tool interactively.",
    schema: z.object({
      fruitId: z.string().describe("Fruit id returned by search-fruits-widget, for example mango."),
    }),
    annotations: {
      readOnlyHint: true,
      destructiveHint: false,
      openWorldHint: false,
    },
    outputSchema: fruitSchema,
  },
  async ({ fruitId }) => {
    const result = await app.dispatch<{ fruitId: string }, Fruit>("fruits.details.get", { fruitId });
    return result.ok && result.data ? object(result.data) : error(firstError(result));
  },
);

server.tool(
  {
    name: "search-fruits-widget",
    description: "Search demo fruit data and render the result as an MCP Apps React widget.",
    schema: z.object({
      query: z.string().optional().describe("Optional fruit, flavor, note, or region search text."),
    }),
    annotations: {
      readOnlyHint: true,
      destructiveHint: false,
      openWorldHint: true,
    },
    outputSchema: fruitSearchOutputSchema,
    widget: {
      name: "fruit-board",
      invoking: "Searching fruits...",
      invoked: "Fruit board ready",
    },
  },
  async ({ query }, ctx) => {
    const result = await app.dispatch<
      { query?: string; userId: string; claims?: WorkOSClaims },
      FruitSearchResult
    >("fruits.search", {
      query,
      userId: getUserId(ctx),
      claims: getClaims(ctx),
    });

    if (!result.ok || !result.data) {
      return error(firstError(result));
    }

    return widget({
      props: result.data,
      metadata: {
        process: "fruits.search",
        profileSource: result.data.profile.source,
      },
      output: text(
        `Rendered ${result.data.results.length} fruit result${
          result.data.results.length === 1 ? "" : "s"
        } for ${result.data.profile.displayName}.`,
      ),
    });
  },
);

await server.listen();
