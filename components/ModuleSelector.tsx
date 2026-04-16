"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useStore, masteryPct } from "@/lib/store";
import type { Module } from "@/lib/types";

const COLOUR_DOT: Record<string, string> = {
  purple: "bg-primary bloom-primary",
  cyan: "bg-secondary-fixed bloom-cyan",
  green: "bg-tertiary bloom-green",
};

type Props = {
  currentModuleId: string;
};

export function ModuleSelector({ currentModuleId }: Props) {
  const router = useRouter();
  const modules = useStore((s) => s.modules);
  const [open, setOpen] = useState(false);
  const current = modules.find((m) => m.id === currentModuleId) ?? modules[0];

  function select(m: Module) {
    setOpen(false);
    router.push(`/modules/${m.id}`);
  }

  return (
    <div className="relative">
      <button
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-2.5 px-3 py-2 rounded-lg bg-surface-container-high hover:bg-surface-container-highest ghost-border transition group"
      >
        <span
          className={`w-2.5 h-2.5 rounded-full shrink-0 ${COLOUR_DOT[current.colour]}`}
        />
        <div className="text-left">
          <div className="text-xs text-on-surface-variant">{current.code}</div>
          <div className="text-sm font-semibold text-on-surface leading-tight">
            {current.title}
          </div>
        </div>
        <span
          className={`material-symbols-outlined text-[18px] text-on-surface-variant ml-1 transition-transform ${open ? "rotate-180" : ""}`}
        >
          expand_more
        </span>
      </button>

      {open && (
        <div className="absolute top-full left-0 mt-2 w-80 glass-strong rounded-xl py-1 z-50 animate-rise shadow-ambient">
          {modules.map((m) => {
            const mp = masteryPct(m);
            const active = m.id === currentModuleId;
            return (
              <button
                key={m.id}
                onClick={() => select(m)}
                className={`w-full flex items-center gap-3 px-4 py-3 text-left transition ${
                  active
                    ? "bg-primary-container/20"
                    : "hover:bg-surface-container-high"
                }`}
              >
                <span
                  className={`w-2.5 h-2.5 rounded-full shrink-0 ${COLOUR_DOT[m.colour]}`}
                />
                <div className="flex-1 min-w-0">
                  <div className="text-xs text-on-surface-variant">{m.code}</div>
                  <div className="text-sm font-semibold text-on-surface truncate">
                    {m.title}
                  </div>
                  <div className="mt-1.5 h-1 bg-surface-container-highest rounded-full overflow-hidden">
                    <div
                      className={`h-full ${
                        m.colour === "purple"
                          ? "bg-primary"
                          : m.colour === "cyan"
                          ? "bg-secondary-fixed"
                          : "bg-tertiary"
                      }`}
                      style={{ width: `${mp}%` }}
                    />
                  </div>
                  <div className="text-[10px] text-on-surface-variant/70 mt-0.5">
                    {mp}% mastery
                  </div>
                </div>
                {active && (
                  <span className="material-symbols-outlined text-primary text-[18px]">
                    check
                  </span>
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
