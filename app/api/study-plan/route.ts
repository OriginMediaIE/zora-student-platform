import { NextResponse } from "next/server";
import { complete } from "@/lib/claude";
import { fallbackPlan, studyPlanSystem } from "@/lib/prompts";
import type { FileAsset, StudyPlan, WellbeingState } from "@/lib/types";

export const runtime = "nodejs";

type Body = { moduleTitle: string; files: FileAsset[]; wellbeing: WellbeingState };

function isOverwhelmed(w: WellbeingState) {
  return w.stress >= 4 || w.workload >= 4 || w.confidence <= 2;
}

function tryParsePlan(raw: string): StudyPlan | null {
  const cleaned = raw.replace(/^```json\s*/i, "").replace(/^```\s*/i, "").replace(/```\s*$/i, "").trim();
  try {
    const parsed = JSON.parse(cleaned);
    if (parsed && typeof parsed.summary === "string" && Array.isArray(parsed.milestones)) {
      parsed.milestones = parsed.milestones.map((m: Record<string, unknown>, i: number) => ({
        id: m.id ?? `m${i + 1}`,
        title: String(m.title ?? "Untitled step"),
        steps: Array.isArray(m.steps) ? (m.steps as unknown[]).map(String) : [],
        estMinutes: Number(m.estMinutes ?? 30),
        priority: ["high", "medium", "low"].includes(m.priority as string) ? m.priority : "medium",
        done: false,
      }));
      return parsed as StudyPlan;
    }
  } catch { /* fall through */ }
  return null;
}

export async function POST(req: Request) {
  const body = (await req.json()) as Body;
  const overwhelmed = isOverwhelmed(body.wellbeing);
  try {
    const system = studyPlanSystem({ moduleTitle: body.moduleTitle, files: body.files, wellbeing: body.wellbeing });
    const raw = await complete({ system, messages: [{ role: "user", content: "Generate the plan JSON now." }], maxTokens: 1000, temperature: 0.3 });
    const parsed = tryParsePlan(raw);
    if (parsed) return NextResponse.json({ plan: parsed });
    return NextResponse.json({ plan: fallbackPlan(overwhelmed) });
  } catch (err) {
    console.error("study-plan route error", err);
    return NextResponse.json({ plan: fallbackPlan(overwhelmed) });
  }
}
