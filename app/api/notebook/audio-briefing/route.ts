import { NextResponse } from "next/server";
import { complete } from "@/lib/claude";
import { audioBriefingSystem } from "@/lib/prompts";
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
    const system = audioBriefingSystem({ moduleTitle: body.moduleTitle, files });
    const script = await complete({
      system,
      messages: [{ role: "user", content: "Write the audio briefing script now." }],
      maxTokens: 1200,
      temperature: 0.6,
    });
    // Estimate reading time: ~130 wpm spoken
    const wordCount = script.split(/\s+/).length;
    const estMinutes = Math.max(1, Math.round(wordCount / 130));
    return NextResponse.json({ script, estMinutes });
  } catch (err) {
    console.error("notebook/audio-briefing error", err);
    return NextResponse.json({
      script: "Host A: We couldn't generate the briefing right now.\nHost B: Please check your API key and try again.",
      estMinutes: 0,
    });
  }
}
