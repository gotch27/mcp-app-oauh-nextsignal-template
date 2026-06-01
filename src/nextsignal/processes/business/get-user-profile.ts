import { businessProcess, ok, validationFail, value } from "@gotch/nextsignal";

import type { WorkOSClaims } from "@/lib/workos-auth";
import type { AppServices } from "@/nextsignal/services";
import type { UserProfile } from "@/nextsignal/services/workos";

export type GetUserProfileInput = {
  userId?: unknown;
  claims?: WorkOSClaims;
};

export const getUserProfile = businessProcess<GetUserProfileInput, UserProfile, AppServices>({
  name: "users.profile.get",
  description: "Builds a display profile for the authenticated WorkOS user.",
  auth: () => ok(),
  validate: (_ctx, input) =>
    typeof input.userId === "string" && input.userId.length > 0
      ? ok()
      : validationFail("Authenticated WorkOS user id is missing."),
  async handle(ctx, input) {
    const profile = await ctx.services.workos.getUserProfile(input.userId as string, input.claims);
    return value(profile);
  },
});
