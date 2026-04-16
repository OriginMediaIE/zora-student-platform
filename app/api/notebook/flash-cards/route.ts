import { NextResponse } from "next/server";
import { complete } from "@/lib/claude";
import { flashCardsSystem } from "@/lib/prompts";
import type { FileAsset } from "@/lib/types";

export const runtime = "nodejs";

type Body = { moduleTitle: string; files: { name: string; text: string }[] };

function tryParseCards(raw: string) {
  const cleaned = raw
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/```\s*$/i, "")
    .trim();
  try {
    const p = JSON.parse(cleaned);
    if (Array.isArray(p?.cards)) return p.cards;
  } catch {/* fall through */}
  return null;
}

const FALLBACK_CARDS = [
  { term: "Key concept", definition: "Re-generate once your API key is configured." },
];

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as Body;
    const files: FileAsset[] = body.files.map((f, i) => ({
      id: `f${i}`,
      name: f.name,
      kind: "pdf",
      extractedText: f.text,
    }));
    const system = flashCardsSystem({ moduleTitle: body.moduleTitle, files });
    const raw = await complete({
      system,
      messages: [{ role: "user", content: "Generate the flash cards JSON now." }],
      maxTokens: 900,
      temperature: 0.3,
    });
    const cards = tryParseCards(raw) ?? FALLBACK_CARDS;
    return NextResponse.json({ cards });
  } catch (err) {
    console.error("notebook/flash-cards error", err);
    return NextResponse.json({ cards: FALLBACK_CARDS });
  }
}
