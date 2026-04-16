"use client";

import { useState } from "react";
import { useStore } from "@/lib/store";

type Mood = {
  id: string;
  label: string;
  emoji: string;
  desc: string;
  workload: number;
  confidence: number;
  stress: number;
};

const MOODS: Mood[] = [
  {
    id: "balanced",
    label: "Balanced",
    emoji: "⚖️",
    desc: "Feeling steady and on track.",
    workload: 2,
    confidence: 4,
    stress: 2,
  },
  {
    id: "flowing",
    label: "Flowing",
    emoji: "🌊",
    desc: "In a good rhythm, making progress.",
    workload: 3,
    confidence: 4,
    stress: 2,
  },
  {
    id: "high-energy",
    label: "High Energy",
    emoji: "⚡",
    desc: "Amped up — lots to do, ready for it.",
    workload: 4,
    confidence: 3,
    stress: 3,
  },
  {
    id: "hectic",
    label: "Hectic",
    emoji: "🌀",
    desc: "Stretched thin — need a lighter plan.",
    workload: 5,
    confidence: 2,
    stress: 5,
  },
];

type Props = {
  onClose?: () => void;
};

export function OverwhelmCheckIn({ onClose }: Props) {
  const setWellbeing = useStore((s) => s.setWellbeing);
  const [selected, setSelected] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  async function pick(mood: Mood) {
    if (loading) return;
    setSelected(mood.id);
    setLoading(true);
    setWellbeing({
      workload: mood.workload,
      confidence: mood.confidence,
      stress: mood.stress,
    });
    await new Promise((r) => setTimeout(r, 600));
    setLoading(false);
    setDone(true);
    setTimeout(() => onClose?.(), 1200);
  }

  if (done) {
    return (
      <div className="glass-card p-6 text-center animate-rise">
        <div className="text-3xl mb-2">✓</div>
        <p className="font-headline text-on-surface font-semibold">
          Got it — plan updated.
        </p>
        <p className="text-sm text-on-surface-variant mt-1">
          Your study plan now reflects how you&apos;re feeling.
        </p>
      </div>
    );
  }

  return (
    <div className="glass-card p-5 animate-rise">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="font-headline font-semibold text-on-surface">
            How are you feeling today?
          </h3>
          <p className="text-xs text-on-surface-variant mt-0.5">
            Zora adapts your study plan to match your energy.
          </p>
        </div>
        {onClose && (
          <button
            onClick={onClose}
            className="text-on-surface-variant hover:text-on-surface"
          >
            <span className="material-symbols-outlined text-[20px]">close</span>
          </button>
        )}
      </div>
      <div className="grid grid-cols-2 gap-2">
        {MOODS.map((m) => (
          <button
            key={m.id}
            onClick={() => pick(m)}
            disabled={loading}
            className={`text-left p-3 rounded-xl transition border ${
              selected === m.id
                ? "bg-primary-container/25 border-primary/50 bloom-primary"
                : "bg-surface-container-low hover:bg-surface-container-high border-white/5"
            }`}
          >
            <div className="text-2xl mb-1">{m.emoji}</div>
            <div className="text-sm font-semibold font-headline text-on-surface">
              {m.label}
            </div>
            <div className="text-[11px] text-on-surface-variant mt-0.5 leading-tight">
              {m.desc}
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
