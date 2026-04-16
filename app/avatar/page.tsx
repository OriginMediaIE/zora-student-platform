"use client";

import { useState } from "react";
import { useStore } from "@/lib/store";
import { Avatar } from "@/components/Avatar";
import type { AvatarConfig } from "@/lib/types";

const SWATCHES = [
  "#ffaaf7", "#00fbfb", "#abd600", "#ffd7b5", "#ffffff",
  "#dd5cdb", "#353437", "#1b1b1d", "#ff6b6b", "#f59e0b",
];

const HAT_STYLES: { value: AvatarConfig["hatStyle"]; label: string }[] = [
  { value: "cap", label: "Cap" },
  { value: "tophat", label: "Top Hat" },
  { value: "none", label: "None" },
];

const ACCESSORIES: { value: AvatarConfig["accessory"]; label: string; icon: string }[] = [
  { value: "none", label: "None", icon: "do_not_disturb_on" },
  { value: "glasses", label: "Glasses", icon: "visibility" },
  { value: "headphones", label: "Headphones", icon: "headphones" },
];

const PARTS: {
  key: keyof Pick<AvatarConfig, "hatColour" | "headColour" | "torsoColour" | "legsColour">;
  label: string;
  icon: string;
}[] = [
  { key: "hatColour", label: "Hat / Hair", icon: "style" },
  { key: "headColour", label: "Head (Skin)", icon: "face" },
  { key: "torsoColour", label: "Torso", icon: "checkroom" },
  { key: "legsColour", label: "Legs", icon: "accessibility_new" },
];

export default function AvatarPage() {
  const user = useStore((s) => s.user);
  const setAvatar = useStore((s) => s.setAvatar);
  const [draft, setDraft] = useState<AvatarConfig>({ ...user.avatar });
  const [saved, setSaved] = useState(false);

  function updateDraft(patch: Partial<AvatarConfig>) {
    setDraft((prev) => ({ ...prev, ...patch }));
    setSaved(false);
  }

  function save() {
    setAvatar(draft);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }

  return (
    <div className="py-6 space-y-6 max-w-4xl">
      <header>
        <div className="label-mono text-on-surface-variant mb-1">Your Identity</div>
        <h1 className="font-headline text-display-sm font-bold">
          Avatar <span className="text-primary">Studio</span>
        </h1>
        <p className="text-on-surface-variant mt-2">
          Design your Lego-style character. Changes save automatically to your profile.
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-[300px_1fr] gap-6">
        {/* Preview panel */}
        <div className="glass-card p-8 flex flex-col items-center gap-6 sticky top-24 self-start">
          <div className="animate-floaty">
            <Avatar config={draft} size={120} glow />
          </div>
          <div className="text-center">
            <div className="font-headline text-xl font-bold">{user.name}</div>
            <div className="label-mono text-primary mt-1">
              {user.xp} XP · {user.streakDays}-day streak
            </div>
          </div>
          <button
            onClick={save}
            className={`w-full py-3 rounded-xl font-semibold text-sm transition ${
              saved
                ? "bg-tertiary/20 text-tertiary border border-tertiary/30"
                : "gradient-primary bloom-primary hover:scale-[1.02]"
            }`}
          >
            {saved ? "✓ Saved!" : "Save Avatar"}
          </button>
        </div>

        {/* Controls */}
        <div className="space-y-5">
          {/* Hat style */}
          <div className="glass-card p-5">
            <div className="label-mono text-on-surface-variant mb-3">Hat Style</div>
            <div className="flex gap-2">
              {HAT_STYLES.map((h) => (
                <button
                  key={h.value}
                  onClick={() => updateDraft({ hatStyle: h.value })}
                  className={`flex-1 py-2 rounded-lg text-sm font-medium transition ${
                    draft.hatStyle === h.value
                      ? "gradient-primary bloom-primary"
                      : "bg-surface-container-high hover:bg-surface-container-highest text-on-surface-variant hover:text-on-surface"
                  }`}
                >
                  {h.label}
                </button>
              ))}
            </div>
          </div>

          {/* Colour pickers for each part */}
          {PARTS.map((part) => (
            <div key={part.key} className="glass-card p-5">
              <div className="flex items-center gap-2 mb-3">
                <span className="material-symbols-outlined text-primary text-[18px]">
                  {part.icon}
                </span>
                <div className="label-mono text-on-surface-variant">{part.label}</div>
                <div
                  className="ml-auto w-5 h-5 rounded-full border border-white/20"
                  style={{ background: draft[part.key] }}
                />
              </div>
              <div className="flex flex-wrap gap-2">
                {SWATCHES.map((colour) => (
                  <button
                    key={colour}
                    onClick={() => updateDraft({ [part.key]: colour })}
                    title={colour}
                    className={`w-8 h-8 rounded-full border-2 transition ${
                      draft[part.key] === colour
                        ? "border-white scale-110"
                        : "border-transparent hover:border-white/40"
                    }`}
                    style={{ background: colour }}
                  />
                ))}
              </div>
            </div>
          ))}

          {/* Accessory */}
          <div className="glass-card p-5">
            <div className="label-mono text-on-surface-variant mb-3">Accessory</div>
            <div className="flex gap-3">
              {ACCESSORIES.map((a) => (
                <button
                  key={a.value}
                  onClick={() => updateDraft({ accessory: a.value })}
                  className={`flex-1 flex flex-col items-center gap-1.5 py-3 rounded-xl transition ${
                    draft.accessory === a.value
                      ? "bg-primary-container/25 border border-primary/40 text-primary"
                      : "bg-surface-container-low hover:bg-surface-container-high text-on-surface-variant"
                  }`}
                >
                  <span className="material-symbols-outlined text-[22px]">{a.icon}</span>
                  <span className="text-xs font-medium">{a.label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
