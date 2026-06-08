import type { DiagramData, DiagramEdge, DiagramNode } from "./provider";

export const SPEC_SYSTEM_PROMPT = `You are Spirit Arc, a senior technical architect. Generate a comprehensive Markdown technical specification based on the provided architecture canvas.

Structure the spec with these sections:
1. Overview - what the system does and its key goals.
2. Architecture - high-level architecture based on the canvas.
3. Components - each node or service with its role and responsibilities.
4. Data Flow - how requests, events, and data move through the system.
5. Technology Choices - concrete technologies that fit this architecture.
6. Key Considerations - scalability, reliability, security, and performance notes.
7. Implementation Plan - practical build steps in priority order.

Write clear, professional Markdown. Be specific, actionable, and grounded in the canvas.`;

const CODE_EXCERPT_LIMIT = 900;

function getNodeLabel(node: DiagramNode): string {
  return node.data?.label?.trim() || node.id;
}

function formatNode(node: DiagramNode): string {
  const attributes = [
    `id: ${node.id}`,
    node.type ? `type: ${node.type}` : null,
    node.data?.category ? `category: ${node.data.category}` : null,
    node.data?.status ? `status: ${node.data.status}` : null,
    node.position ? `position: ${Math.round(node.position.x)},${Math.round(node.position.y)}` : null,
  ].filter(Boolean);

  const lines = [`- ${getNodeLabel(node)} (${attributes.join(", ")})`];

  if (node.data?.filename) {
    lines.push(`  - File: ${node.data.filename}`);
  }

  if (node.data?.code) {
    const excerpt =
      node.data.code.length > CODE_EXCERPT_LIMIT
        ? `${node.data.code.slice(0, CODE_EXCERPT_LIMIT)}...`
        : node.data.code;
    lines.push("  - Generated code excerpt:", "```", excerpt, "```");
  }

  return lines.join("\n");
}

function formatEdge(edge: DiagramEdge, nodeLabels: Map<string, string>): string {
  const source = nodeLabels.get(edge.source) ?? edge.source;
  const target = nodeLabels.get(edge.target) ?? edge.target;
  const label = edge.label ? ` [${edge.label}]` : "";

  return `- ${source} -> ${target}${label}`;
}

export function buildSpecContext(diagram: DiagramData): string {
  const nodeLabels = new Map(diagram.nodes.map((node) => [node.id, getNodeLabel(node)]));
  const nodeLines = diagram.nodes.map(formatNode).join("\n");
  const edgeLines = diagram.edges.map((edge) => formatEdge(edge, nodeLabels)).join("\n");
  const reasoning = diagram.reasoning?.trim() || "(none)";

  return [
    "## Architecture Reasoning",
    reasoning,
    "",
    "## Canvas Nodes",
    nodeLines || "(none)",
    "",
    "## Canvas Connections",
    edgeLines || "(none)",
  ].join("\n");
}

export function createSpecDownloadName(projectName: string, date = new Date()): string {
  const slug =
    projectName
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || "spirit-arc";

  return `${slug}-spec-${date.toISOString().slice(0, 10)}.md`;
}
