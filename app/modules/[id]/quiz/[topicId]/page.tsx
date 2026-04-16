"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useStore } from "@/lib/store";
import type { QuizQuestion } from "@/lib/types";

type Props = { params: { id: string; topicId: string } };

type Phase = "loading" | "question" | "result" | "complete";

export default function QuizPage({ params }: Props) {
  const router = useRouter();
  const store = useStore();
  const mod = store.getModule(params.id);
  const topic = mod?.topics.find((t) => t.id === params.topicId);

  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [phase, setPhase] = useState<Phase>("loading");
  const [qIdx, setQIdx] = useState(0);
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [answers, setAnswers] = useState<boolean[]>([]);
  const [shake, setShake] = useState(false);
  const [xpAwarded, setXpAwarded] = useState(0);

  useEffect(() => {
    if (!mod || !topic) return;
    async function load() {
      const body = {
        moduleTitle: mod!.title,
        topic,
        files: mod!.files
          .filter((f) =>
            topic!.relatedFileIds.length === 0 || topic!.relatedFileIds.includes(f.id),
          )
          .map((f) => ({ name: f.name, text: f.extractedText })),
      };
      try {
        const res = await fetch("/api/quiz/generate", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify(body),
        });
        const data = await res.json();
        setQuestions(data.questions ?? []);
      } catch {
        setQuestions([]);
      }
      setPhase("question");
    }
    load();
  }, []);

  if (!mod || !topic) {
    return (
      <div className="py-12 text-center">
        <p className="text-on-surface-variant">Topic not found.</p>
        <Link href={`/modules/${params.id}`} className="text-primary text-sm mt-2 inline-block">
          Back to workspace
        </Link>
      </div>
    );
  }

  const currentQ = questions[qIdx];
  const correctIdx = currentQ?.correctIndex ?? 0;
  const isAnswered = selectedIdx !== null;
  const total = questions.length;

  function handleSelect(idx: number) {
    if (isAnswered || phase !== "question") return;
    setSelectedIdx(idx);
    const correct = idx === correctIdx;
    if (!correct) {
      setShake(true);
      setTimeout(() => setShake(false), 500);
    }
    setAnswers((prev) => [...prev, correct]);
  }

  function next() {
    if (qIdx + 1 < total) {
      setQIdx(qIdx + 1);
      setSelectedIdx(null);
    } else {
      // Finish
      const correctCount = [...answers, selectedIdx === correctIdx ? true : false].filter(Boolean).length;
      const xp = topic ? Math.round(topic.xpReward * (correctCount / total)) : 0;
      store.awardXp(xp);
      if (topic) store.completeTopic(params.id, topic.id);
      setXpAwarded(xp);
      setPhase("complete");
    }
  }

  const accentText =
    mod.colour === "purple"
      ? "text-primary"
      : mod.colour === "cyan"
      ? "text-secondary-fixed"
      : "text-tertiary";

  if (phase === "loading") {
    return (
      <div className="min-h-[60vh] grid place-items-center">
        <div className="text-center space-y-4 animate-pulse">
          <div className="w-14 h-14 rounded-full gradient-primary mx-auto grid place-items-center bloom-primary">
            <span className="material-symbols-outlined text-[28px]">auto_awesome</span>
          </div>
          <p className="font-headline text-lg font-semibold">Generating quiz…</p>
          <p className="text-sm text-on-surface-variant">
            Claude is crafting questions from your sources.
          </p>
        </div>
      </div>
    );
  }

  if (phase === "complete") {
    const totalCorrect = answers.filter(Boolean).length;
    const pct = total > 0 ? Math.round((totalCorrect / total) * 100) : 0;
    const isPerfect = pct === 100;

    return (
      <div className="min-h-[60vh] grid place-items-center py-8">
        <div className="glass-card p-8 max-w-md w-full text-center space-y-4 animate-rise">
          <div className="text-5xl">{isPerfect ? "🏆" : pct >= 60 ? "⚡" : "💪"}</div>
          <h2 className="font-headline text-2xl font-bold">
            {isPerfect ? "Perfect score!" : pct >= 60 ? "Nice work!" : "Keep going!"}
          </h2>
          <div className="flex justify-center gap-6 text-sm">
            <div className="text-center">
              <div className="font-headline text-3xl font-bold text-tertiary">
                {totalCorrect}/{total}
              </div>
              <div className="text-on-surface-variant mt-0.5">Correct</div>
            </div>
            <div className="text-center">
              <div className="font-headline text-3xl font-bold text-primary">
                +{xpAwarded}
              </div>
              <div className="text-on-surface-variant mt-0.5">XP Earned</div>
            </div>
          </div>
          <div className="h-2 bg-surface-container-highest rounded-full overflow-hidden">
            <div
              className="h-full gradient-primary transition-all duration-1000"
              style={{ width: `${pct}%` }}
            />
          </div>
          <p className="text-sm text-on-surface-variant">
            Topic <strong className="text-on-surface">{topic.title}</strong>{" "}
            {pct >= 60 ? "marked complete. Next topic unlocked!" : "— revisit your sources and try again."}
          </p>
          <div className="flex gap-3 justify-center pt-2">
            <Link
              href={`/modules/${params.id}`}
              className="px-5 py-2.5 gradient-primary rounded-lg font-semibold text-sm bloom-primary"
            >
              Back to Workspace
            </Link>
            <Link
              href={`/modules/${params.id}/study/${topic.id}`}
              className="px-5 py-2.5 ghost-border rounded-lg text-sm text-on-surface-variant hover:text-on-surface transition"
            >
              Review topic
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (!currentQ) {
    return (
      <div className="py-12 text-center text-on-surface-variant">
        No questions available. <Link href={`/modules/${params.id}`} className="text-primary">Go back</Link>
      </div>
    );
  }

  return (
    <div className="py-6 max-w-2xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Link href={`/modules/${params.id}`} className="text-on-surface-variant hover:text-on-surface">
          <span className="material-symbols-outlined text-[20px]">arrow_back</span>
        </Link>
        <div>
          <div className="label-mono text-on-surface-variant">{mod.code}</div>
          <div className={`font-headline font-semibold ${accentText}`}>{topic.title}</div>
        </div>
        <div className="ml-auto label-mono text-on-surface-variant">
          {qIdx + 1} / {total}
        </div>
      </div>

      {/* Progress dots */}
      <div className="flex gap-2">
        {Array.from({ length: total }).map((_, i) => (
          <div
            key={i}
            className={`flex-1 h-1 rounded-full transition-all duration-300 ${
              i < answers.length
                ? answers[i]
                  ? "bg-tertiary"
                  : "bg-error"
                : i === qIdx
                ? "bg-primary animate-pulse"
                : "bg-surface-container-highest"
            }`}
          />
        ))}
      </div>

      {/* Question card */}
      <div className={`glass-card p-6 ${shake ? "animate-shake" : ""}`}>
        <p className="font-headline text-xl font-semibold leading-snug mb-6">
          {currentQ.prompt}
        </p>
        <div className="space-y-3">
          {currentQ.options.map((opt, i) => {
            let style = "bg-surface-container-low hover:bg-surface-container-high";
            if (isAnswered) {
              if (i === correctIdx) {
                style = "bg-tertiary/20 border border-tertiary/50";
              } else if (i === selectedIdx) {
                style = "bg-error/20 border border-error/50";
              }
            }
            return (
              <button
                key={i}
                onClick={() => handleSelect(i)}
                disabled={isAnswered}
                className={`w-full text-left px-4 py-3 rounded-xl transition-all duration-150 flex items-center gap-3 ${style}`}
              >
                <span
                  className={`w-6 h-6 rounded-full border-2 grid place-items-center text-xs font-bold shrink-0 ${
                    isAnswered && i === correctIdx
                      ? "border-tertiary text-tertiary"
                      : isAnswered && i === selectedIdx
                      ? "border-error text-error"
                      : "border-surface-container-highest text-on-surface-variant"
                  }`}
                >
                  {isAnswered && i === correctIdx ? "✓" : isAnswered && i === selectedIdx ? "✗" : String.fromCharCode(65 + i)}
                </span>
                <span className="text-sm text-on-surface">{opt}</span>
                {isAnswered && i === correctIdx && (
                  <span className="material-symbols-outlined text-tertiary text-[18px] ml-auto">
                    check_circle
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Explanation */}
        {isAnswered && (
          <div className="mt-4 p-3 rounded-lg bg-surface-container-lowest animate-rise">
            <div className="text-xs label-mono text-on-surface-variant mb-1">Explanation</div>
            <p className="text-sm text-on-surface">{currentQ.explanation}</p>
          </div>
        )}
      </div>

      {/* Next button */}
      {isAnswered && (
        <button
          onClick={next}
          className="w-full gradient-primary rounded-xl py-3 font-semibold text-sm bloom-primary animate-rise"
        >
          {qIdx + 1 < total ? "Next Question →" : "Finish Quiz"}
        </button>
      )}
    </div>
  );
}
