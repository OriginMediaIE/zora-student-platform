"use client";

import { useState } from "react";
import { useStore } from "@/lib/store";
import type { FlashCard, Module } from "@/lib/types";

type ToolKey = "summary" | "audio" | "flashcards" | "studyguide";

const TOOLS: {
  key: ToolKey;
  icon: string;
  label: string;
  desc: string;
  colour: string;
  glow: string;
}[] = [
  {
    key: "summary",
    icon: "auto_awesome",
    label: "Module Summary",
    desc: "AI-generated overview grounded in your sources",
    colour: "text-primary",
    glow: "hover:bloom-primary",
  },
  {
    key: "audio",
    icon: "headphones",
    label: "Audio Briefing",
    desc: "Two-host podcast script on your module (simulated)",
    colour: "text-secondary-fixed",
    glow: "hover:bloom-cyan",
  },
  {
    key: "flashcards",
    icon: "style",
    label: "Flash Recall",
    desc: "8 study cards on the most testable concepts",
    colour: "text-tertiary",
    glow: "hover:bloom-green",
  },
  {
    key: "studyguide",
    icon: "menu_book",
    label: "Study Guide",
    desc: "Structured markdown guide with exam prompts",
    colour: "text-primary",
    glow: "hover:bloom-primary",
  },
];

type Props = { module: Module };

export function NotebookTools({ module: mod }: Props) {
  const store = useStore();
  const [activeKey, setActiveKey] = useState<ToolKey | null>(null);
  const [loading, setLoading] = useState<ToolKey | null>(null);
  const [audioPlaying, setAudioPlaying] = useState(false);

  const cache = mod.notebookTools;

  async function runTool(key: ToolKey) {
    // Check cache
    if (key === "summary" && cache.summary) return setActiveKey("summary");
    if (key === "audio" && cache.audioBriefingScript) return setActiveKey("audio");
    if (key === "flashcards" && cache.flashCards) return setActiveKey("flashcards");
    if (key === "studyguide" && cache.studyGuide) return setActiveKey("studyguide");

    setLoading(key);
    try {
      const fileTexts = mod.files.map((f) => ({
        name: f.name,
        text: f.extractedText,
      }));
      const body = { moduleId: mod.id, moduleTitle: mod.title, files: fileTexts };

      if (key === "summary") {
        const res = await fetch("/api/notebook/summary", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify(body),
        });
        const data = await res.json();
        store.setNotebookSummary(mod.id, data.summary ?? "Could not generate summary.");
      } else if (key === "audio") {
        const res = await fetch("/api/notebook/audio-briefing", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify(body),
        });
        const data = await res.json();
        store.setNotebookAudio(mod.id, data.script ?? "", data.estMinutes ?? 4);
      } else if (key === "flashcards") {
        const res = await fetch("/api/notebook/flash-cards", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify(body),
        });
        const data = await res.json();
        store.setNotebookFlashCards(mod.id, data.cards ?? []);
      } else if (key === "studyguide") {
        const res = await fetch("/api/notebook/study-guide", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify(body),
        });
        const data = await res.json();
        store.setNotebookStudyGuide(mod.id, data.markdown ?? "");
      }
    } catch {
      // silently fail — cache stays empty
    }
    setLoading(null);
    setActiveKey(key);
  }

  function close() {
    setActiveKey(null);
    setAudioPlaying(false);
  }

  return (
    <div className="glass-card p-5">
      <div className="flex items-center justify-between mb-4">
        <div>
          <div className="label-mono text-on-surface-variant">AI Notebook Tools</div>
          <div className="font-headline text-lg font-semibold mt-0.5">
            Generate Insights
          </div>
        </div>
        <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-surface-container-high text-[11px] text-on-surface-variant/70">
          <span className="material-symbols-outlined text-[13px] text-primary">
            info
          </span>
          Simulated — NotebookLM coming soon
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
        {TOOLS.map((t) => {
          const isLoading = loading === t.key;
          return (
            <button
              key={t.key}
              onClick={() => runTool(t.key)}
              disabled={!!loading}
              className={`glass-card p-3 text-left flex flex-col gap-2 hover:-translate-y-0.5 transition-all duration-150 ${t.glow} ${
                activeKey === t.key ? "border-white/10" : ""
              }`}
            >
              <span className={`material-symbols-outlined text-[22px] ${t.colour}`}>
                {t.icon}
              </span>
              <div>
                <div className="text-sm font-semibold text-on-surface leading-tight">
                  {t.label}
                </div>
                <div className="text-[11px] text-on-surface-variant mt-0.5 leading-snug">
                  {t.desc}
                </div>
              </div>
              {isLoading && (
                <div className="h-0.5 w-full bg-surface-container-highest rounded-full overflow-hidden">
                  <div className="h-full w-1/2 shimmer" />
                </div>
              )}
            </button>
          );
        })}
      </div>

      {/* Output drawer */}
      {activeKey && (
        <div className="mt-2 bg-surface-container-low rounded-xl p-5 animate-rise">
          <div className="flex items-center justify-between mb-4">
            <div className="font-headline font-semibold">
              {TOOLS.find((t) => t.key === activeKey)?.label}
            </div>
            <button
              onClick={close}
              className="text-on-surface-variant hover:text-on-surface"
            >
              <span className="material-symbols-outlined text-[20px]">close</span>
            </button>
          </div>

          {activeKey === "summary" && (
            <p className="text-sm text-on-surface leading-relaxed whitespace-pre-line">
              {cache.summary ?? "…"}
            </p>
          )}

          {activeKey === "audio" && (
            <div className="space-y-4">
              {/* Simulated player */}
              <div className="flex items-center gap-4 p-4 bg-surface-container rounded-lg ghost-border">
                <button
                  onClick={() => setAudioPlaying((v) => !v)}
                  className="w-10 h-10 rounded-full gradient-primary grid place-items-center bloom-primary shrink-0"
                >
                  <span className="material-symbols-outlined text-[20px]">
                    {audioPlaying ? "pause" : "play_arrow"}
                  </span>
                </button>
                <div className="flex-1">
                  <div className="text-xs text-on-surface-variant mb-1">
                    Audio Briefing · ~{cache.audioBriefingMinutes ?? 4} min · Simulated
                  </div>
                  <div className="h-1.5 bg-surface-container-highest rounded-full overflow-hidden">
                    <div
                      className={`h-full gradient-primary ${audioPlaying ? "w-1/3" : "w-0"} transition-all duration-[8000ms]`}
                    />
                  </div>
                </div>
              </div>
              <div className="text-xs text-on-surface-variant/60 italic">
                Script preview (NotebookLM will generate real audio in production):
              </div>
              <div className="max-h-64 overflow-y-auto space-y-1 text-sm font-body">
                {(cache.audioBriefingScript ?? "")
                  .split("\n")
                  .filter(Boolean)
                  .slice(0, 20)
                  .map((line, i) => (
                    <p
                      key={i}
                      className={
                        line.startsWith("Host A:")
                          ? "text-primary"
                          : "text-secondary-fixed"
                      }
                    >
                      {line}
                    </p>
                  ))}
              </div>
            </div>
          )}

          {activeKey === "flashcards" && (
            <div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {(cache.flashCards ?? []).map((c: FlashCard, i: number) => (
                  <FlipCard key={i} term={c.term} definition={c.definition} />
                ))}
              </div>
              {(cache.flashCards ?? []).length === 0 && (
                <p className="text-on-surface-variant text-sm">No cards generated.</p>
              )}
            </div>
          )}

          {activeKey === "studyguide" && (
            <MarkdownBody md={cache.studyGuide ?? ""} />
          )}
        </div>
      )}
    </div>
  );
}

function FlipCard({ term, definition }: { term: string; definition: string }) {
  const [flipped, setFlipped] = useState(false);
  return (
    <button
      onClick={() => setFlipped((v) => !v)}
      className={`text-left p-4 rounded-lg transition-all duration-200 ${
        flipped
          ? "bg-tertiary/15 border border-tertiary/30"
          : "bg-surface-container-high hover:bg-surface-container-highest"
      }`}
    >
      {flipped ? (
        <p className="text-sm text-on-surface leading-relaxed">{definition}</p>
      ) : (
        <div>
          <div className="text-[10px] label-mono text-on-surface-variant mb-1">
            TERM
          </div>
          <div className="font-headline font-semibold text-on-surface">{term}</div>
          <div className="text-[10px] text-on-surface-variant/60 mt-2">
            Click to reveal
          </div>
        </div>
      )}
    </button>
  );
}

function MarkdownBody({ md }: { md: string }) {
  // Simple markdown renderer (headings, bullets, numbered)
  const lines = md.split("\n");
  return (
    <div className="text-sm font-body leading-relaxed space-y-1.5 max-h-80 overflow-y-auto pr-1">
      {lines.map((line, i) => {
        if (line.startsWith("## ")) {
          return (
            <h3 key={i} className="font-headline font-semibold text-primary mt-4 first:mt-0">
              {line.replace("## ", "")}
            </h3>
          );
        }
        if (line.startsWith("- ")) {
          return (
            <div key={i} className="flex gap-2 text-on-surface-variant">
              <span className="text-on-surface-variant/50 mt-1">·</span>
              <span>{line.replace("- ", "")}</span>
            </div>
          );
        }
        if (/^\d+\./.test(line)) {
          return (
            <div key={i} className="flex gap-2 text-on-surface-variant">
              <span className="text-primary shrink-0 w-4">{line.match(/^\d+/)?.[0]}.</span>
              <span>{line.replace(/^\d+\.\s*/, "")}</span>
            </div>
          );
        }
        if (line.trim() === "") return <div key={i} className="h-2" />;
        return (
          <p key={i} className="text-on-surface-variant">
            {line}
          </p>
        );
      })}
    </div>
  );
}
