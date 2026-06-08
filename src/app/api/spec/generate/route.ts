import { NextRequest, NextResponse } from "next/server";
import { generateTechnicalSpec, type AIConfig, type DiagramData } from "@/lib/ai/provider";

export const maxDuration = 60;

function getErrorMessage(error: unknown) {
  return error instanceof Error ? error.message : "Failed to generate technical spec";
}

function isDiagramData(value: unknown): value is DiagramData {
  if (typeof value !== "object" || value === null) return false;
  const candidate = value as Partial<DiagramData>;

  return Array.isArray(candidate.nodes) && Array.isArray(candidate.edges);
}

export async function POST(req: NextRequest) {
  try {
    const { diagram, config } = await req.json() as {
      diagram?: unknown;
      config?: AIConfig;
    };

    if (!isDiagramData(diagram)) {
      return NextResponse.json({ error: "Diagram nodes and edges are required" }, { status: 400 });
    }

    if (diagram.nodes.length === 0) {
      return NextResponse.json({ error: "Add or generate at least one canvas node before creating a spec" }, { status: 400 });
    }

    if (!config?.provider || !config.modelName) {
      return NextResponse.json({ error: "AI provider and model are required" }, { status: 400 });
    }

    const markdown = await generateTechnicalSpec(
      { ...diagram, reasoning: diagram.reasoning || "" },
      config
    );

    return NextResponse.json({
      markdown,
      generatedAt: new Date().toISOString(),
    });
  } catch (error: unknown) {
    console.error("[SPEC API ERROR]:", error);
    return NextResponse.json({
      error: getErrorMessage(error),
    }, { status: 500 });
  }
}
