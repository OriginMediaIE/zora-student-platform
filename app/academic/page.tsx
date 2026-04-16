"use client";

import Link from "next/link";
import { useStore, masteryPct } from "@/lib/store";

const COLOUR_ACCENT: Record<string, string> = {
  purple: "from-primary/20 to-primary-container/10",
  cyan: "from-secondary-fixed/20 to-secondary-fixed-dim/10",
  green: "from-tertiary/20 to-tertiary-container/10",
};
const COLOUR_TEXT: Record<string, string> = {
  purple: "text-primary",
  cyan: "text-secondary-fixed",
  green: "text-tertiary",
};
const COLOUR_BLOOM: Record<string, string> = {
  purple: "bloom-primary",
  cyan: "bloom-cyan",
  green: "bloom-green",
};

export default function AcademicPage() {
  const modules = useStore((s) => s.modules);

  return (
    <div className="py-6 space-y-8">
      <header>
        <p className="label-mono text-on-surface-variant mb-1">Academic Hub</p>
        <h1 className="font-headline text-display-sm font-bold">Your Modules</h1>
        <p className="text-on-surface-variant mt-2">
          Select a module to open its workspace, knowledge map, and AI tools.
        </p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {modules.map((m) => {
          const mp = masteryPct(m);
          const activeTopic = m.topics.find((t) => t.status === "active");
          const completedCount = m.topics.filter((t) => t.status === "complete").length;

          return (
            <Link
              key={m.id}
              href={`/modules/${m.id}`}
              className={`glass-card p-6 flex flex-col gap-4 hover:-translate-y-1 transition-all duration-200 hover:${COLOUR_BLOOM[m.colour]} group bg-gradient-to-br ${COLOUR_ACCENT[m.colour]}`}
            >
              <div className="flex items-start justify-between">
                <div>
                  <div className="label-mono text-on-surface-variant/70">
                    {m.code}
                  </div>
                  <h2
                    className={`font-headline text-xl font-bold mt-1 ${COLOUR_TEXT[m.colour]}`}
                  >
                    {m.title}
                  </h2>
                </div>
                <span
                  className={`material-symbols-outlined text-[28px] ${COLOUR_TEXT[m.colour]} opacity-60 group-hover:opacity-100 transition`}
                >
                  auto_stories
                </span>
              </div>

              {/* Progress ring */}
              <div className="flex items-center gap-4">
                <div className="relative w-14 h-14 shrink-0">
                  <svg viewBox="0 0 56 56" className="w-full h-full -rotate-90">
                    <circle cx="28" cy="28" r="22" fill="none" stroke="#353437" strokeWidth="5" />
                    <circle
                      cx="28"
                      cy="28"
                      r="22"
                      fill="none"
                      stroke={
                        m.colour === "purple"
                          ? "#ffaaf7"
                          : m.colour === "cyan"
                          ? "#00fbfb"
                          : "#abd600"
                      }
                      strokeWidth="5"
                      strokeDasharray={`${2 * Math.PI * 22}`}
                      strokeDashoffset={`${2 * Math.PI * 22 * (1 - mp / 100)}`}
                      strokeLinecap="round"
                    />
                  </svg>
                  <span
                    className={`absolute inset-0 grid place-items-center font-headline text-xs font-bold ${COLOUR_TEXT[m.colour]}`}
                  >
                    {mp}%
                  </span>
                </div>
                <div>
                  <div className="font-semibold text-on-surface">
                    {completedCount}/{m.topics.length} topics
                  </div>
                  {activeTopic && (
                    <div className="text-xs text-on-surface-variant mt-0.5">
                      Next:{" "}
                      <span className="text-on-surface">{activeTopic.title}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Files */}
              <div className="flex items-center gap-1.5 text-xs text-on-surface-variant">
                <span className="material-symbols-outlined text-[15px]">
                  folder
                </span>
                {m.files.length} source files uploaded
              </div>

              <div
                className={`flex items-center gap-1 text-xs font-semibold ${COLOUR_TEXT[m.colour]} mt-auto`}
              >
                Open workspace
                <span className="material-symbols-outlined text-[15px]">
                  arrow_forward
                </span>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
