import { createTemplateMcpServer } from "./server";
import { registerTools } from "./tools";

const server = createTemplateMcpServer();
registerTools(server);
await server.listen();
