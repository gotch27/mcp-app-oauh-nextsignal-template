import { WorkOS } from "@workos-inc/node";

import { config } from "@/nextsignal/config";
import type { WorkOSClaims } from "@/lib/workos-auth";

export type UserProfile = {
  userId: string;
  displayName: string;
  email?: string;
  organizationId?: string;
  roles: string[];
  permissions: string[];
  source: "token" | "workos-api";
};

let workos: WorkOS | undefined;

async function getWorkOS() {
  await config.load();
  const apiKey = config.get<string>("workos_api_key");

  if (!apiKey?.trim()) {
    return undefined;
  }

  workos ??= new WorkOS(apiKey);
  return workos;
}

function stringArray(value: unknown): string[] {
  return Array.isArray(value) ? value.filter((item): item is string => typeof item === "string") : [];
}

function displayNameFromClaims(claims: WorkOSClaims | undefined, userId: string) {
  if (!claims) return userId;
  if (claims.name) return claims.name;

  const fullName = [claims.given_name, claims.family_name].filter(Boolean).join(" ");
  if (fullName) return fullName;

  return claims.email ?? claims.preferred_username ?? claims.sub ?? userId;
}

export const workosService = {
  async getUserProfile(userId: string, claims?: WorkOSClaims): Promise<UserProfile> {
    const fallback: UserProfile = {
      userId,
      displayName: displayNameFromClaims(claims, userId),
      email: claims?.email,
      organizationId: claims?.org_id,
      roles: stringArray(claims?.roles),
      permissions: stringArray(claims?.permissions),
      source: "token",
    };

    const client = await getWorkOS();
    if (!client) return fallback;

    const user = await client.userManagement.getUser(userId);
    const displayName =
      [user.firstName, user.lastName].filter(Boolean).join(" ") || user.email || user.id;

    return {
      ...fallback,
      displayName,
      email: user.email ?? fallback.email,
      source: "workos-api",
    };
  },
};
