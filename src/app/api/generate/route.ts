import { NextRequest, NextResponse } from 'next/server';
import { generateArchitecture, AIConfig } from '@/lib/ai/provider';

export const maxDuration = 60; // Increase timeout to 60 seconds

function getErrorMessage(error: unknown) {
  return error instanceof Error ? error.message : "Failed to generate architecture";
}

export async function GET() {
  return NextResponse.json({ status: "API is reachable" });
}

export async function POST(req: NextRequest) {
  try {
    const { prompt, config } = await req.json() as { prompt?: unknown, config?: AIConfig };

    if (typeof prompt !== "string" || !prompt.trim()) {
      return NextResponse.json({ error: "Prompt is required" }, { status: 400 });
    }

    if (!config?.provider || !config.modelName) {
      return NextResponse.json({ error: "AI provider and model are required" }, { status: 400 });
    }

    console.log(`[API] Generating architecture using provider: ${config.provider}`);
    const data = await generateArchitecture(prompt, config);
    console.log(`[API] Generation successful. Nodes: ${data.nodes.length}`);
    return NextResponse.json(data);
  } catch (error: unknown) {
    console.error("[API ERROR]:", error);
    return NextResponse.json({ 
      error: getErrorMessage(error),
    }, { status: 500 });
  }
}
