import { createRemoteJWKSet, jwtVerify, type JWTPayload } from "jose";

let jwks: ReturnType<typeof createRemoteJWKSet> | undefined;

export type WorkOSClaims = JWTPayload & {
  email?: string;
  email_verified?: boolean;
  name?: string;
  given_name?: string;
  family_name?: string;
  preferred_username?: string;
  picture?: string;
  org_id?: string;
  roles?: string[];
  permissions?: string[];
  scope?: string;
  scp?: string[] | string;
};

export type VerifiedWorkOSToken = {
  token: string;
  payload: WorkOSClaims;
  scopes: string[];
};

export function getAuthKitDomain(): string {
  const domain = process.env.WORKOS_AUTHKIT_DOMAIN;

  if (!domain?.trim()) {
    throw new Error("WORKOS_AUTHKIT_DOMAIN is required.");
  }

  return domain.replace(/\/+$/, "");
}

export function getMcpBaseUrl(): string {
  return (process.env.MCP_URL || "http://localhost:3001").replace(/\/+$/, "");
}

export function getAcceptedAudiences(): string[] {
  const configured = process.env.MCP_RESOURCE_AUDIENCES;

  if (configured?.trim()) {
    return configured
      .split(",")
      .map((audience) => audience.trim())
      .filter(Boolean);
  }

  const baseUrl = getMcpBaseUrl();
  return [baseUrl, `${baseUrl}/mcp`];
}

function getJwks() {
  jwks ??= createRemoteJWKSet(new URL("/oauth2/jwks", getAuthKitDomain()));
  return jwks;
}

function getScopes(payload: WorkOSClaims): string[] {
  const raw = payload.scope ?? payload.scp;

  if (typeof raw === "string") {
    return raw.split(" ").filter(Boolean);
  }

  if (Array.isArray(raw)) {
    return raw.filter((scope): scope is string => typeof scope === "string");
  }

  return [];
}

export async function verifyWorkOSBearerToken(token: string): Promise<VerifiedWorkOSToken> {
  const { payload } = await jwtVerify(token, getJwks(), {
    issuer: getAuthKitDomain(),
    audience: getAcceptedAudiences(),
  });

  const typedPayload = payload as WorkOSClaims;

  return {
    token,
    payload: typedPayload,
    scopes: getScopes(typedPayload),
  };
}
