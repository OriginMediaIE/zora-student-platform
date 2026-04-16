import { NextResponse } from "next/server";
import { complete } from "@/lib/claude";
import { tutorSystem } from "@/lib/prompts";
import type { ChatMessage, FileAsset, WellbeingState } from "@/lib/types";

export const runtime = "nodejs";

type Body = {
  moduleTitle: string;
  files: FileAsset[];
  wellbeing: WellbeingState;
  messages: ChatMessage[];
};

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as Body;
    const system = tutorSystem({ moduleTitle: body.moduleTitle, files: body.files, wellbeing: body.wellbeing });
    const text = await complete({ system, messages: body.messages, maxTokens: 600, temperature: 0.5 });
    return NextResponse.json({ text });
  } catch (err) {
    console.error("tutor route error", err);
    return NextResponse.json({ text: "I'm just catching my breath — can you try again in a moment?" }, { status: 200 });
  }
}
