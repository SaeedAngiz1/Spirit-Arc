import { describe, expect, it } from "vitest";
import type { DiagramData } from "./provider";
import { buildSpecContext, createSpecDownloadName } from "./spec";

describe("buildSpecContext", () => {
  it("summarizes nodes, edges, generated code, and AI reasoning for spec generation", () => {
    const diagram: DiagramData = {
      reasoning: "Use Redis to absorb traffic spikes.",
      nodes: [
        {
          id: "web",
          type: "client",
          data: {
            label: "Web App",
            category: "client",
            status: "Stable",
            filename: "src/app/page.tsx",
            code: "export default function Page() {}",
          },
          position: { x: 10.2, y: 42.8 },
        },
        {
          id: "cache",
          type: "cache",
          data: {
            label: "Redis Cache",
            category: "cache",
          },
        },
      ],
      edges: [
        {
          id: "web-cache",
          source: "web",
          target: "cache",
          label: "cached reads",
        },
      ],
    };

    expect(buildSpecContext(diagram)).toMatchInlineSnapshot(`
      "## Architecture Reasoning
      Use Redis to absorb traffic spikes.

      ## Canvas Nodes
      - Web App (id: web, type: client, category: client, status: Stable, position: 10,43)
        - File: src/app/page.tsx
        - Generated code excerpt:
      \`\`\`
      export default function Page() {}
      \`\`\`
      - Redis Cache (id: cache, type: cache, category: cache)

      ## Canvas Connections
      - Web App -> Redis Cache [cached reads]"
    `);
  });

  it("returns explicit empty-state context when the canvas has no graph", () => {
    expect(buildSpecContext({ nodes: [], edges: [], reasoning: "" })).toContain(
      "## Canvas Nodes\n(none)"
    );
  });
});

describe("createSpecDownloadName", () => {
  it("normalizes project names into dated markdown filenames", () => {
    expect(createSpecDownloadName("AI Checkout / Payments", new Date("2026-06-01T12:00:00Z"))).toBe(
      "ai-checkout-payments-spec-2026-06-01.md"
    );
  });
});
