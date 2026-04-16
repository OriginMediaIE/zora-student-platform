import { NextResponse } from "next/server";
import { complete } from "@/lib/claude";
import { notebookSummarySystem } from "@/lib/prompts";
import type { FileAsset } from "@/lib/types";

export const runtime = "nodejs";

type Body = { moduleTitle: string; files: { name: string; text: string }[] };

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as Body;
    const files: FileAsset[] = body.files.map((f, i) => ({
      id: `f${i}`,
      name: f.name,
      kind: "pdf",
      extractedText: f.text,
    }));
    const system = notebookSummarySystem({ moduleTitle: body.moduleTitle, files });
    const summary = await complete({
      system,
      messages: [{ role: "user", content: "Generate the module summary now." }],
      maxTokens: 600,
      temperature: 0.3,
    });
    return NextResponse.json({ summary });
  } catch (err) {
    console.error("notebook/summary error", err);
    return NextResponse.json({
      summary: "Unable to generate summary right now — please check your API key and try again.",
    });
  }
}
