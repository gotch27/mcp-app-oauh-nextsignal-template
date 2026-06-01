# Architecture

This app uses the supported Manufact Next.js drop-in shape: the Next.js project owns shared code and env loading, while the MCP server runs as a sidecar process from `src/mcp`.

## Runtime Layout

```text
MCP client
  -> http(s)://host/mcp
  -> mcp-use MCPServer
  -> WorkOS bearer token verification
  -> MCP tool handler
  -> NextSignal process
  -> MCP tool result
  -> optional React widget render
```

The sidecar choice follows Manufact's documented drop-in model. It lets `mcp-use dev --mcp-dir src/mcp` handle widget discovery, widget bundling, inspector routes, and MCP transport without forcing those concerns through a Next.js route handler.

## OAuth Boundary

WorkOS AuthKit is the OAuth authorization server. The MCP server is the protected resource server.

`src/lib/workos-auth.ts` verifies bearer tokens with WorkOS JWKS using:

- issuer: `WORKOS_AUTHKIT_DOMAIN`
- audience: `MCP_RESOURCE_AUDIENCES`, or by default both `MCP_URL` and `MCP_URL/mcp`

`src/mcp/index.ts` passes this verifier into Manufact via `oauthCustomProvider`. The custom provider keeps Manufact's OAuth discovery and bearer middleware while preserving strict WorkOS audience validation.

## NextSignal Boundary

MCP tools do not perform business work directly. They translate MCP inputs and authenticated context into NextSignal process dispatches:

- `users.profile.get`
- `fruits.search`
- `fruits.details.get`

That keeps the MCP layer replaceable. Future tools should stay thin and delegate domain behavior to a process.

## How The Widget Gets Sent

The `search-fruits-widget` tool in `src/mcp/index.ts` has a `widget` config:

```ts
widget: {
  name: "fruit-board",
  invoking: "Searching fruits...",
  invoked: "Fruit board ready",
}
```

The `name` maps to this folder:

```text
src/mcp/resources/fruit-board/widget.tsx
```

When the tool runs:

1. The MCP client calls `tools/call` for `search-fruits-widget`.
2. Manufact verifies the bearer token through the configured OAuth provider.
3. The handler dispatches the `fruits.search` NextSignal process.
4. The process returns authenticated profile context plus filtered fruit data.
5. The handler returns `widget({ props, metadata, output })`.
6. Manufact builds an MCP tool result where:
   - `output` becomes model-visible text content.
   - `props` becomes structured widget data.
   - `metadata` becomes widget-only result metadata.
7. The MCP client uses the widget metadata in the tool definition to load the `ui://widget/fruit-board.html` resource.
8. The React widget calls `useWidget()` to read the `props` and `metadata`.

The widget also calls `get-fruit-details` with `useCallTool()`. That demonstrates a client-side widget interaction that still routes back through the authenticated MCP server and NextSignal process.

## Development Commands

```bash
npm run dev       # Next.js app on port 3000
npm run mcp:dev   # Manufact MCP server on port 3001
npm run typecheck
npm run build
```

## Production Notes

For a production deployment, configure:

- `MCP_URL` to the public MCP server origin.
- `WORKOS_AUTHKIT_DOMAIN` to the AuthKit issuer.
- WorkOS Resource Indicators for the values clients may request as `resource`.
- HTTPS for the MCP server.
- Durable session/stream storage if running multiple MCP server instances.
