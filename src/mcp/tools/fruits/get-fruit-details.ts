import { error, object } from "mcp-use/server";
import { z } from "zod";

import { app } from "@/nextsignal/app";
import type { Fruit } from "@/nextsignal/processes/data/fruits";
import { fruitSchema } from "../../schemas";
import { firstError } from "../../tool-context";
import type { TemplateMcpServer } from "../../types";

export function registerGetFruitDetailsTool(server: TemplateMcpServer) {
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
}
