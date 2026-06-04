import { error, object } from "mcp-use/server";

import type { WorkOSClaims } from "@/lib/workos-auth";
import { app } from "@/nextsignal/app";
import type { UserProfile } from "@/nextsignal/services/workos";
import { profileSchema } from "../../schemas";
import { firstError, getClaims, getUserId } from "../../tool-context";
import type { TemplateMcpServer } from "../../types";

export function registerGetUserProfileTool(server: TemplateMcpServer) {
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
}
