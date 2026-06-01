import { McpUseProvider, useCallTool, useWidget, type WidgetMetadata } from "mcp-use/react";
import React, { useState } from "react";
import { z } from "zod";

import { Card } from "@/components/card";

const fruitSchema = z.object({
  id: z.string(),
  name: z.string(),
  color: z.string(),
  flavor: z.string(),
  region: z.string(),
  notes: z.string(),
});

const propSchema = z.object({
  query: z.string(),
  results: z.array(fruitSchema),
  profile: z.object({
    userId: z.string(),
    displayName: z.string(),
    email: z.string().optional(),
    organizationId: z.string().optional(),
    roles: z.array(z.string()),
    permissions: z.array(z.string()),
    source: z.enum(["token", "workos-api"]),
  }),
  generatedAt: z.string(),
});

export const widgetMetadata: WidgetMetadata = {
  description: "Displays authenticated fruit search results returned by a NextSignal process.",
  props: propSchema,
  exposeAsTool: false,
};

type FruitBoardProps = z.infer<typeof propSchema>;
type Fruit = z.infer<typeof fruitSchema>;

const palette = {
  page: "color-mix(in srgb, Canvas 96%, CanvasText 4%)",
  border: "color-mix(in srgb, CanvasText 18%, transparent)",
  muted: "color-mix(in srgb, CanvasText 62%, transparent)",
  accent: "#0f766e",
};

function FruitDetails({ fruit }: { fruit?: Fruit }) {
  if (!fruit) {
    return (
      <p style={{ margin: 0, color: palette.muted, lineHeight: 1.5 }}>
        Select a fruit to call the detail tool from inside the widget.
      </p>
    );
  }

  return (
    <div style={{ display: "grid", gap: 8 }}>
      <strong>{fruit.name}</strong>
      <span style={{ color: palette.muted }}>{fruit.flavor}</span>
      <span>{fruit.notes}</span>
    </div>
  );
}

function FruitBoardDisplay() {
  const { props, metadata, isPending, theme } = useWidget<FruitBoardProps>();
  const { callTool, data, isPending: isDetailPending } = useCallTool<
    { fruitId: string },
    { structuredContent?: Fruit }
  >("get-fruit-details" as string);
  const [selectedId, setSelectedId] = useState<string | undefined>();

  if (isPending || !props) {
    return (
      <div style={{ padding: 16, fontFamily: "system-ui, sans-serif" }}>
        Loading fruit board...
      </div>
    );
  }

  const selectedFruit = data?.structuredContent as Fruit | undefined;

  return (
    <div
      style={{
        minHeight: 280,
        padding: 16,
        background: palette.page,
        color: "CanvasText",
        fontFamily: "Inter, ui-sans-serif, system-ui, sans-serif",
      }}
      data-theme={theme}
    >
      <div style={{ display: "grid", gap: 12 }}>
        <Card title="Fruit board" eyebrow={`Signed in as ${props.profile.displayName}`}>
          <div style={{ display: "grid", gap: 8 }}>
            <p style={{ margin: 0, color: palette.muted, lineHeight: 1.5 }}>
              Query: <strong>{props.query || "all fruits"}</strong>. Data came from{" "}
              <strong>{String(metadata?.process ?? "fruits.search")}</strong>; profile source is{" "}
              <strong>{String(metadata?.profileSource ?? props.profile.source)}</strong>.
            </p>
            <p style={{ margin: 0, color: palette.muted, fontSize: 13 }}>
              Generated {new Date(props.generatedAt).toLocaleString()}
            </p>
          </div>
        </Card>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))",
            gap: 10,
          }}
        >
          {props.results.map((fruit) => (
            <button
              key={fruit.id}
              type="button"
              onClick={() => {
                setSelectedId(fruit.id);
                callTool({ fruitId: fruit.id });
              }}
              style={{
                minHeight: 112,
                padding: 12,
                border: `1px solid ${selectedId === fruit.id ? palette.accent : palette.border}`,
                borderRadius: 8,
                background: "Canvas",
                color: "CanvasText",
                cursor: "pointer",
                textAlign: "left",
              }}
            >
              <span
                aria-hidden="true"
                style={{
                  display: "block",
                  width: 28,
                  height: 6,
                  borderRadius: 999,
                  background: fruit.color,
                  marginBottom: 10,
                }}
              />
              <strong style={{ display: "block", marginBottom: 4 }}>{fruit.name}</strong>
              <span style={{ display: "block", color: palette.muted, fontSize: 13 }}>
                {fruit.region}
              </span>
            </button>
          ))}
        </div>

        <Card title={isDetailPending ? "Loading details" : "Fruit details"}>
          <FruitDetails fruit={selectedFruit} />
        </Card>
      </div>
    </div>
  );
}

export default function FruitBoardWidget() {
  return (
    <McpUseProvider autoSize>
      <FruitBoardDisplay />
    </McpUseProvider>
  );
}
