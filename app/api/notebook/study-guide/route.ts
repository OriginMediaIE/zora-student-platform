import { NextResponse } from "next/server";
import { complete } from "@/lib/claude";
import { studyGuideSystem } from "@/lib/prompts";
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
    const system = studyGuideSystem({ moduleTitle: body.moduleTitle, files });
    const markdown = await complete({
      system,
      messages: [{ role: "user", content: "Write the study guide now." }],
      maxTokens: 1000,
      temperature: 0.3,
    });
    return NextResponse.json({ markdown });
  } catch (err) {
    console.error("notebook/study-guide error", err);
    return NextResponse.json({
      markdown:
        "## Study Guide\n\nCould not generate study guide — check your API key and try again.",
    });
  }
}
