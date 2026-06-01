# MCP App + NextSignal + WorkOS Starter

This project is a starter for building OAuth-protected MCP Apps with:

- Manufact `mcp-use` for the MCP server, MCP Apps widgets, and inspector.
- NextSignal for backend process organization.
- WorkOS AuthKit / Connect for MCP OAuth.
- Next.js as the host app that shares code, env files, and components with the MCP server.

The MCP server is the main deliverable. The Next.js page is intentionally small; it is a status surface and shared-code host.

## Project Shape

```text
src/mcp/index.ts                         # Manufact MCP server
src/mcp/resources/fruit-board/widget.tsx # React MCP App widget
src/nextsignal/app.ts                    # NextSignal app instance
src/nextsignal/processes/                # Business processes called by tools
src/nextsignal/services/                 # WorkOS service integration
src/lib/workos-auth.ts                   # JWT verification for WorkOS bearer tokens
src/components/card.tsx                  # Shared React component used by Next and widget code
docs/ARCHITECTURE.md                     # Deeper architecture and widget flow
```

## Setup

Install dependencies:

```bash
npm install
```

Copy the example env file:

```bash
cp .env.example .env.local
```

Set at least:

```bash
MCP_URL=https://your-public-mcp-server-domain
WORKOS_AUTHKIT_DOMAIN=https://your-subdomain.authkit.app
```

For local OAuth testing, use an HTTPS tunnel to the MCP server port and set `MCP_URL` to that tunnel origin. The local default is `http://localhost:3001`.

In WorkOS Connect/AuthKit configuration, enable Client ID Metadata Document and Dynamic Client Registration for older MCP clients. Add Resource Indicators for both your `MCP_URL` and `MCP_URL/mcp`.

## Run

Start the Next.js app:

```bash
npm run dev
```

Start the MCP App server:

```bash
npm run mcp:dev
```

The MCP endpoint is:

```text
http://localhost:3001/mcp
```

The Manufact Inspector is:

```text
http://localhost:3001/inspector
```

## Tools

- `get-user-profile`: verifies the WorkOS-authenticated user and returns a NextSignal profile.
- `get-fruit-details`: returns one demo fruit; the widget calls this interactively.
- `search-fruits-widget`: searches demo fruit data through NextSignal and returns the `fruit-board` React widget.

## Widget Flow

`search-fruits-widget` is declared with:

```ts
widget: {
  name: "fruit-board",
  invoking: "Searching fruits...",
  invoked: "Fruit board ready",
}
```

The handler calls the `fruits.search` NextSignal process and returns:

```ts
return widget({
  props: result.data,
  metadata: { process: "fruits.search" },
  output: text("Rendered fruit results...")
});
```

Manufact converts `props` into MCP `structuredContent`. The model sees the text `output`; the React widget receives the `props` through `useWidget()`.

The widget lives at `src/mcp/resources/fruit-board/widget.tsx`, exports `widgetMetadata`, and renders inside `McpUseProvider`.

## References

- Manufact MCP Apps: https://docs.mcp-use.com/typescript/server/mcp-apps
- Manufact Next.js drop-in: https://docs.mcp-use.com/typescript/server/nextjs-drop-in
- Manufact WorkOS provider: https://docs.mcp-use.com/typescript/server/authentication/providers/workos
- WorkOS MCP AuthKit docs: https://workos.com/docs/authkit/mcp
