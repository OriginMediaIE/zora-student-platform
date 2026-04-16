"use client";

import { useStore, masteryPct } from "@/lib/store";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ModuleSelector } from "@/components/ModuleSelector";
import { KnowledgeMap } from "@/components/KnowledgeMap";
import { NotebookTools } from "@/components/NotebookTools";

const COLOUR_TEXT: Record<string, string> = {
  purple: "text-primary",
  cyan: "text-secondary-fixed",
  green: "text-tertiary",
};
const KIND_ICON: Record<string, string> = {
  pdf: "picture_as_pdf",
  slides: "slideshow",
  notes: "edit_note",
  reading: "menu_book",
};

export default function ModuleWorkspacePage({
  params,
}: {
  params: { id: string };
}) {
  const mod = useStore((s) => s.getModule(params.id));

  if (!mod) return notFound();

  const mp = masteryPct(mod);
  const completedTopics = mod.topics.filter((t) => t.status === "complete");
  const activeTopic = mod.topics.find((t) => t.status === "active");
  const accentText = COLOUR_TEXT[mod.colour] ?? "text-primary";

  return (
    <div className="py-6 space-y-6">
      {/* Header */}
      <header className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
        <div className="space-y-1">
          <div className="label-mono text-on-surface-variant">Module Workspace</div>
          <h1 className={`font-headline text-display-sm font-bold ${accentText}`}>
            {mod.title}
          </h1>
          <div className="flex items-center gap-3 text-sm text-on-surface-variant">
            <span>{mod.code}</span>
            <span>·</span>
            <span>
              {completedTopics.length}/{mod.topics.length} topics complete
            </span>
            <span>·</span>
            <span>{mp}% mastery</span>
          </div>
        </div>
        <ModuleSelector currentModuleId={params.id} />
      </header>

      {/* Performance pulse */}
      <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
        {[
          {
            label: "Mastery",
            value: `${mp}%`,
            icon: "military_tech",
            colour: accentText,
          },
          {
            label: "Topics done",
            value: `${completedTopics.length}/${mod.topics.length}`,
            icon: "check_circle",
            colour: "text-tertiary",
          },
          {
            label: "Sources",
            value: `${mod.files.length}`,
            icon: "folder",
            colour: "text-secondary-fixed",
          },
          {
            label: "Next topic",
            value: activeTopic?.title ?? "—",
            icon: "play_arrow",
            colour: "text-primary",
          },
        ].map((stat) => (
          <div key={stat.label} className="glass-card p-3">
            <div className="flex items-center gap-1.5 mb-1">
              <span className={`material-symbols-outlined text-[16px] ${stat.colour}`}>
                {stat.icon}
              </span>
              <span className="label-mono text-on-surface-variant/70">{stat.label}</span>
            </div>
            <div className="font-headline font-semibold text-on-surface text-sm truncate">
              {stat.value}
            </div>
          </div>
        ))}
      </div>

      {/* Knowledge Map */}
      <KnowledgeMap module={mod} />

      {/* Notebook Tools */}
      <NotebookTools module={mod} />

      {/* Two-col: Study Plan + Resource Library */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Study Plan */}
        <div className="glass-card p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <div className="label-mono text-on-surface-variant">Study Plan</div>
              <div className="font-headline text-lg font-semibold mt-0.5">
                Your roadmap
              </div>
            </div>
          </div>
          <p className="text-sm text-on-surface-variant italic mb-4">
            &ldquo;{mod.plan.summary}&rdquo;
          </p>
          <div className="space-y-3">
            {mod.plan.milestones.map((m) => (
              <MilestoneRow key={m.id} moduleId={mod.id} milestone={m} />
            ))}
          </div>
        </div>

        {/* Resource Library */}
        <div className="glass-card p-5">
          <div className="label-mono text-on-surface-variant mb-1">
            Resource Library
          </div>
          <div className="font-headline text-lg font-semibold mt-0.5 mb-4">
            Uploaded sources
          </div>
          <div className="space-y-2">
            {mod.files.map((f) => (
              <div
                key={f.id}
                className="flex items-start gap-3 p-3 rounded-lg bg-surface-container-low hover:bg-surface-container transition"
              >
                <span
                  className={`material-symbols-outlined text-[20px] ${accentText} shrink-0 mt-0.5`}
                >
                  {KIND_ICON[f.kind] ?? "description"}
                </span>
                <div className="min-w-0">
                  <div className="text-sm font-medium text-on-surface truncate">
                    {f.name}
                  </div>
                  <div className="text-[11px] text-on-surface-variant mt-0.5 capitalize">
                    {f.kind}
                  </div>
                  <p className="text-[11px] text-on-surface-variant/60 mt-1 line-clamp-2">
                    {f.extractedText.slice(0, 120)}…
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Quick links */}
      {activeTopic && (
        <div className="flex flex-wrap gap-3">
          <Link
            href={`/modules/${mod.id}/quiz/${activeTopic.id}`}
            className="flex items-center gap-2 px-5 py-3 rounded-lg gradient-primary font-semibold text-sm bloom-primary hover:scale-[1.02] transition-transform"
          >
            <span className="material-symbols-outlined text-[18px]">play_arrow</span>
            Start: {activeTopic.title}
          </Link>
          <Link
            href={`/modules/${mod.id}/study/${activeTopic.id}`}
            className="flex items-center gap-2 px-5 py-3 rounded-lg ghost-border text-on-surface hover:bg-surface-container-low text-sm font-medium transition"
          >
            <span className="material-symbols-outlined text-[18px] text-secondary-fixed">
              auto_stories
            </span>
            Deep Study Mode
          </Link>
        </div>
      )}
    </div>
  );
}

function MilestoneRow({
  moduleId,
  milestone,
}: {
  moduleId: string;
  milestone: { id: string; title: string; estMinutes: number; priority: string; done: boolean; steps: string[] };
}) {
  const toggleMilestone = useStore((s) => s.toggleMilestone);
  return (
    <div className="flex items-start gap-3 group">
      <button
        onClick={() => toggleMilestone(moduleId, milestone.id)}
        className="mt-0.5 shrink-0"
        aria-label="Toggle milestone"
      >
        <span
          className={`material-symbols-outlined text-[20px] transition ${
            milestone.done ? "text-tertiary" : "text-on-surface-variant/40 group-hover:text-on-surface-variant"
          }`}
        >
          {milestone.done ? "check_circle" : "radio_button_unchecked"}
        </span>
      </button>
      <div className="min-w-0">
        <div
          className={`text-sm font-medium ${
            milestone.done ? "line-through text-on-surface-variant/50" : "text-on-surface"
          }`}
        >
          {milestone.title}
        </div>
        <div className="flex items-center gap-2 mt-0.5 text-[11px] text-on-surface-variant/70">
          <span className="flex items-center gap-0.5">
            <span className="material-symbols-outlined text-[12px]">schedule</span>
            {milestone.estMinutes} min
          </span>
          <span className="px-1.5 rounded-full bg-surface-container-highest uppercase tracking-wide">
            {milestone.priority}
          </span>
        </div>
      </div>
    </div>
  );
}
