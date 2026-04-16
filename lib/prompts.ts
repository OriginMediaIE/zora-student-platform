import type { FileAsset, StudyPlan, Topic, WellbeingState } from "./types";

function formatFiles(files: FileAsset[]) {
  return files
    .map((f, i) => `[Source ${i + 1}: ${f.name}]\n${f.extractedText.slice(0, 1500)}`)
    .join("\n\n---\n\n");
}

function wellbeingSnapshot(w: WellbeingState) {
  return `Workload ${w.workload}/5, Confidence ${w.confidence}/5, Stress ${w.stress}/5`;
}

export function tutorSystem(opts: {
  moduleTitle: string;
  files: FileAsset[];
  wellbeing: WellbeingState;
  topicFocus?: Topic;
}) {
  const overwhelmed = opts.wellbeing.stress >= 4 || opts.wellbeing.workload >= 4 || opts.wellbeing.confidence <= 2;
  const toneLine = overwhelmed
    ? "The student is feeling overwhelmed. Be extra warm and reassuring. Keep answers short. Validate the difficulty before explaining."
    : "Be warm, concise, and practical. Explain like a supportive tutor, not a lecturer.";
  const topicLine = opts.topicFocus
    ? `Currently studying: "${opts.topicFocus.title}" — ${opts.topicFocus.summary}`
    : "";

  return `You are Claude, a supportive AI study mentor for "${opts.moduleTitle}". Ground your answers in the student's course materials. If it's not in the sources, say so honestly.

Wellbeing: ${wellbeingSnapshot(opts.wellbeing)}. ${toneLine}
${topicLine}

Rules: Keep replies under ~150 words. Plain language. End with one concrete next step.

--- SOURCES ---
${formatFiles(opts.files)}
--- END SOURCES ---`;
}

export function studyPlanSystem(opts: {
  moduleTitle: string;
  files: FileAsset[];
  wellbeing: WellbeingState;
}) {
  const overwhelmed = opts.wellbeing.stress >= 4 || opts.wellbeing.workload >= 4 || opts.wellbeing.confidence <= 2;
  const adaptation = overwhelmed
    ? `Student is overwhelmed. LIGHTENED plan: exactly 2 milestones, at most 2 steps each, estMinutes 15-25, warm encouraging summary.`
    : `Normal state. 3-4 milestones, 2-4 steps each, estMinutes 25-60, practical motivating summary.`;

  return `Design a personalised study plan for "${opts.moduleTitle}". Wellbeing: ${wellbeingSnapshot(opts.wellbeing)}. ${adaptation}

Respond with ONLY valid JSON, no prose, no markdown fences:
{"summary":"string","milestones":[{"id":"m1","title":"string","steps":["string"],"estMinutes":30,"priority":"high","done":false}]}

--- SOURCES ---
${formatFiles(opts.files)}
--- END SOURCES ---`;
}

export function fallbackPlan(overwhelmed: boolean): StudyPlan {
  if (overwhelmed) return {
    summary: "Things feel heavy — let's keep today light. Two small wins is plenty.",
    milestones: [
      { id: "m1", title: "Re-read one short section", steps: ["Pick one slide", "Read it once"], estMinutes: 15, priority: "high", done: false },
      { id: "m2", title: "Write one sentence on what you learned", steps: ["Open a doc", "Write one plain sentence"], estMinutes: 10, priority: "medium", done: false },
    ],
  };
  return {
    summary: "A focused session on the core ideas.",
    milestones: [
      { id: "m1", title: "Review core fundamentals", steps: ["Skim the first source", "Summarise in 3 bullets"], estMinutes: 30, priority: "high", done: false },
      { id: "m2", title: "Work through one applied example", steps: ["Pick a worked example", "Re-derive in your notes"], estMinutes: 40, priority: "medium", done: false },
      { id: "m3", title: "Self-check questions", steps: ["Pick 2 end-of-chapter questions", "Write one-line answers"], estMinutes: 25, priority: "medium", done: false },
    ],
  };
}

export function notebookSummarySystem(opts: { moduleTitle: string; files: FileAsset[] }) {
  return `You are a NotebookLM-style summariser. Produce a concise module summary in 4 short paragraphs (2-3 sentences each), grounded ONLY in the sources below. No headers, no bullets — plain paragraphs. Under 250 words.

Module: "${opts.moduleTitle}"

--- SOURCES ---
${formatFiles(opts.files)}
--- END SOURCES ---`;
}

export function audioBriefingSystem(opts: { moduleTitle: string; files: FileAsset[] }) {
  return `You are a NotebookLM-style audio-briefing scriptwriter. Write a warm, spoken-word two-host podcast script (~40 short lines, ~4 minutes). Hosts alternate: "Host A:" and "Host B:". Ground everything in the sources. No markdown.

Module: "${opts.moduleTitle}"

--- SOURCES ---
${formatFiles(opts.files)}
--- END SOURCES ---`;
}

export function flashCardsSystem(opts: { moduleTitle: string; files: FileAsset[] }) {
  return `Generate 8 high-quality study flash cards grounded in the sources. Respond with ONLY valid JSON:
{"cards":[{"term":"string","definition":"string"}]}

Module: "${opts.moduleTitle}"

--- SOURCES ---
${formatFiles(opts.files)}
--- END SOURCES ---`;
}

export function studyGuideSystem(opts: { moduleTitle: string; files: FileAsset[] }) {
  return `Write a practical, compact study guide in markdown. Use these exact sections:
## Overview, ## Key Concepts, ## Worked Examples to Review, ## Exam-Style Practice Prompts, ## Common Pitfalls. Under 400 words.

Module: "${opts.moduleTitle}"

--- SOURCES ---
${formatFiles(opts.files)}
--- END SOURCES ---`;
}

export function quizSystem(opts: { moduleTitle: string; topic: Topic; files: FileAsset[] }) {
  return `Generate a 5-question multiple-choice quiz. Each question has 4 options, exactly one correct (correctIndex 0-3), and a 1-sentence explanation. Respond with ONLY valid JSON:
{"questions":[{"id":"q1","prompt":"string","options":["A","B","C","D"],"correctIndex":0,"explanation":"string"}]}

Module: "${opts.moduleTitle}", Topic: "${opts.topic.title}" — ${opts.topic.summary}

--- SOURCES ---
${formatFiles(opts.files)}
--- END SOURCES ---`;
}
