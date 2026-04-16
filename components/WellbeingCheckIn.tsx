"use client";

import { useState } from "react";
import { useStore } from "@/lib/store";

type Props = { onClose: () => void };

export function WellbeingCheckIn({ onClose }: Props) {
  const setWellbeing = useStore((s) => s.setWellbeing);
  const current = useStore((s) => s.wellbeing);
  const [workload, setWorkload] = useState(current.workload);
  const [confidence, setConfidence] = useState(current.confidence);
  const [stress, setStress] = useState(current.stress);

  function save() {
    setWellbeing({ workload, confidence, stress });
    onClose();
  }

  const sliders: {
    label: string;
    value: number;
    set: (n: number) => void;
    lo: string;
    hi: string;
  }[] = [
    { label: "Workload", value: workload, set: setWorkload, lo: "Light", hi: "Heavy" },
    { label: "Confidence", value: confidence, set: setConfidence, lo: "Low", hi: "High" },
    { label: "Stress", value: stress, set: setStress, lo: "Calm", hi: "Overwhelmed" },
  ];

  return (
    <div className="glass-card p-5 animate-rise">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-headline font-semibold">Detailed check-in</h3>
        <button onClick={onClose} className="text-on-surface-variant hover:text-on-surface">
          <span className="material-symbols-outlined text-[20px]">close</span>
        </button>
      </div>
      <div className="space-y-4">
        {sliders.map((s) => (
          <div key={s.label}>
            <div className="flex justify-between text-xs text-on-surface-variant mb-1">
              <span className="font-headline font-medium text-on-surface">{s.label}</span>
              <span className="label-mono text-primary">{s.value}/5</span>
            </div>
            <input
              type="range"
              min={1}
              max={5}
              value={s.value}
              onChange={(e) => s.set(Number(e.target.value))}
              className="w-full accent-primary"
            />
            <div className="flex justify-between text-[10px] text-on-surface-variant/60 mt-0.5">
              <span>{s.lo}</span>
              <span>{s.hi}</span>
            </div>
          </div>
        ))}
      </div>
      <button
        onClick={save}
        className="mt-5 w-full gradient-primary rounded-lg py-2.5 text-sm font-semibold uppercase tracking-wide"
      >
        Save
      </button>
    </div>
  );
}
