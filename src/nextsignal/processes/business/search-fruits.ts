import { businessProcess, ok, validationFail, value } from "@gotch/nextsignal";

import type { WorkOSClaims } from "@/lib/workos-auth";
import { fruits, type Fruit } from "@/nextsignal/processes/data/fruits";
import type { AppServices } from "@/nextsignal/services";
import type { UserProfile } from "@/nextsignal/services/workos";

export type SearchFruitsInput = {
  query?: unknown;
  userId?: unknown;
  claims?: WorkOSClaims;
};

export type FruitSearchResult = {
  query: string;
  results: Fruit[];
  profile: UserProfile;
  generatedAt: string;
};

export const searchFruits = businessProcess<SearchFruitsInput, FruitSearchResult, AppServices>({
  name: "fruits.search",
  description: "Filters demo fruit records and includes authenticated user context.",
  auth: () => ok(),
  validate: (_ctx, input) => {
    if (input.query !== undefined && typeof input.query !== "string") {
      return validationFail("Query must be a string when provided.");
    }

    return typeof input.userId === "string" && input.userId.length > 0
      ? ok()
      : validationFail("Authenticated WorkOS user id is missing.");
  },
  async handle(ctx, input) {
    const query = typeof input.query === "string" ? input.query.trim().toLowerCase() : "";
    const results = fruits.filter((fruit) => {
      if (!query) return true;
      return [fruit.name, fruit.flavor, fruit.region, fruit.notes]
        .join(" ")
        .toLowerCase()
        .includes(query);
    });
    const profile = await ctx.services.workos.getUserProfile(input.userId as string, input.claims);

    return value({
      query,
      results,
      profile,
      generatedAt: new Date().toISOString(),
    });
  },
});
