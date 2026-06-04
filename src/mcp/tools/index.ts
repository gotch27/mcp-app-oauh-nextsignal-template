import type { TemplateMcpServer } from "../types";
import { registerGetFruitDetailsTool } from "./fruits/get-fruit-details";
import { registerSearchFruitsWidgetTool } from "./fruits/search-fruits-widget";
import { registerGetUserProfileTool } from "./users/get-user-profile";

export function registerTools(server: TemplateMcpServer) {
  registerGetUserProfileTool(server);
  registerGetFruitDetailsTool(server);
  registerSearchFruitsWidgetTool(server);
}
