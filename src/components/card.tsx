import type { ReactNode } from "react";

export function Card({
  title,
  eyebrow,
  children,
}: {
  title: string;
  eyebrow?: string;
  children: ReactNode;
}) {
  return (
    <section
      style={{
        border: "1px solid color-mix(in srgb, currentColor 16%, transparent)",
        borderRadius: 8,
        background: "color-mix(in srgb, Canvas 94%, CanvasText 6%)",
        padding: 16,
      }}
    >
      {eyebrow ? (
        <p style={{ margin: "0 0 6px", fontSize: 12, fontWeight: 700, opacity: 0.68 }}>
          {eyebrow}
        </p>
      ) : null}
      <h2 style={{ margin: "0 0 12px", fontSize: 20, lineHeight: 1.2 }}>{title}</h2>
      {children}
    </section>
  );
}
