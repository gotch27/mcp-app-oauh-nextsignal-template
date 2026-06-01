const commands = [
  ["Next app", "npm run dev", "http://localhost:3000"],
  ["MCP app", "npm run mcp:dev", "http://localhost:3001/mcp"],
  ["Inspector", "npm run mcp:dev", "http://localhost:3001/inspector"],
];

export default function Home() {
  return (
    <main
      style={{
        width: "min(960px, calc(100% - 32px))",
        margin: "0 auto",
        padding: "56px 0",
      }}
    >
      <section style={{ display: "grid", gap: 18 }}>
        <p style={{ margin: 0, color: "var(--accent)", fontWeight: 700 }}>
          MCP App starter
        </p>
        <h1 style={{ margin: 0, fontSize: 42, lineHeight: 1.05, letterSpacing: 0 }}>
          Manufact widgets, WorkOS OAuth, and NextSignal processes.
        </h1>
        <p style={{ margin: 0, maxWidth: 720, color: "var(--muted)", lineHeight: 1.6 }}>
          This Next.js app shares code and configuration with a sidecar Manufact MCP
          server under <code>src/mcp</code>. The MCP server exposes OAuth-protected
          tools, including a React widget tool that receives server-owned data from
          a NextSignal process.
        </p>
      </section>

      <section
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
          gap: 12,
          marginTop: 36,
        }}
      >
        {commands.map(([label, command, url]) => (
          <article
            key={label}
            style={{
              background: "var(--panel)",
              border: "1px solid var(--border)",
              borderRadius: 8,
              padding: 18,
            }}
          >
            <h2 style={{ margin: "0 0 10px", fontSize: 18 }}>{label}</h2>
            <code style={{ display: "block", marginBottom: 10 }}>{command}</code>
            <a href={url} style={{ color: "var(--accent-strong)", fontWeight: 700 }}>
              {url}
            </a>
          </article>
        ))}
      </section>
    </main>
  );
}
