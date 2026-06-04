import { MCPServer, oauthCustomProvider } from "mcp-use/server";

import { getAuthKitDomain, getMcpBaseUrl, verifyWorkOSBearerToken, type WorkOSClaims } from "@/lib/workos-auth";

export function createTemplateMcpServer() {
  const authKitDomain = getAuthKitDomain();

  return new MCPServer({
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
}
