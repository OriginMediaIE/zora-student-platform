import { NextResponse } from "next/server";
import { complete } from "@/lib/claude";
import { quizSystem } from "@/lib/prompts";
import type { FileAsset, QuizQuestion, Topic } from "@/lib/types";

export const runtime = "nodejs";

type Body = {
  moduleTitle: string;
  topic: Topic;
  files: { name: string; text: string }[];
};

function tryParseQuestions(raw: string): QuizQuestion[] | null {
  const cleaned = raw
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/```\s*$/i, "")
    .trim();
  try {
    const p = JSON.parse(cleaned);
    if (Array.isArray(p?.questions) && p.questions.length > 0) {
      return p.questions.map((q: QuizQuestion, i: number) => ({
        id: q.id ?? `q${i + 1}`,
        prompt: String(q.prompt ?? ""),
        options: Array.isArray(q.options) ? q.options.map(String) : ["A", "B", "C", "D"],
        correctIndex: Number(q.correctIndex ?? 0),
        explanation: String(q.explanation ?? ""),
      }));
    }
  } catch {/* fall through */}
  return null;
}

function fallbackQuestions(topic: Topic): QuizQuestion[] {
  return [
    {
      id: "q1",
      prompt: `Which of the following best describes the core idea of "${topic.title}"?`,
      options: [
        topic.summary,
        "A method for sorting large datasets",
        "A statistical test for normality",
        "A framework for network analysis",
      ],
      correctIndex: 0,
      explanation: `"${topic.title}" is best understood as: ${topic.summary}`,
    },
    {
      id: "q2",
      prompt: `The study of "${topic.title}" is primarily relevant to which field?`,
      options: [
        "Business analytics and data science",
        "Quantum mechanics",
        "Medieval history",
        "Structural engineering",
      ],
      correctIndex: 0,
      explanation: "This module is situated in a business analytics context.",
    },
    {
      id: "q3",
      prompt: "Which question should you ask when first reviewing new course material?",
      options: [
        "What is the core concept being explained?",
        "How many pages is the document?",
        "What is the font used?",
        "Who published this paper?",
      ],
      correctIndex: 0,
      explanation: "Leading with the core concept grounds all further understanding.",
    },
  ];
}

export async function POST(req: Request) {
  const body = (await req.json()) as Body;
  try {
    const files: FileAsset[] = body.files.map((f, i) => ({
      id: `f${i}`,
      name: f.name,
      kind: "pdf",
      extractedText: f.text,
    }));
    const system = quizSystem({
      moduleTitle: body.moduleTitle,
      topic: body.topic,
      files,
    });
    const raw = await complete({
      system,
      messages: [{ role: "user", content: "Generate the quiz JSON now." }],
      maxTokens: 1200,
      temperature: 0.4,
    });
    const questions = tryParseQuestions(raw) ?? fallbackQuestions(body.topic);
    return NextResponse.json({ questions });
  } catch (err) {
    console.error("quiz/generate error", err);
    return NextResponse.json({ questions: fallbackQuestions(body.topic) });
  }
}
