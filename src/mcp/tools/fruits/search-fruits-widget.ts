import { error, text, widget } from "mcp-use/server";
import { z } from "zod";

import type { WorkOSClaims } from "@/lib/workos-auth";
import { app } from "@/nextsignal/app";
import type { FruitSearchResult } from "@/nextsignal/processes/business/search-fruits";
import { fruitSearchOutputSchema } from "../../schemas";
import { firstError, getClaims, getUserId } from "../../tool-context";
import type { TemplateMcpServer } from "../../types";

export function registerSearchFruitsWidgetTool(server: TemplateMcpServer) {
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
}
