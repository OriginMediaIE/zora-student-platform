"use client";

import { useRouter } from "next/navigation";
import type { Module, Topic } from "@/lib/types";

type Props = {
  module: Module;
};

const STATUS_RING: Record<string, string> = {
  complete: "stroke-tertiary",
  active: "stroke-primary",
  locked: "stroke-surface-container-highest",
};

function TopicNode({
  topic,
  moduleId,
  onClick,
}: {
  topic: Topic;
  moduleId: string;
  onClick: () => void;
}) {
  const isLocked = topic.status === "locked";
  const isActive = topic.status === "active";
  const isComplete = topic.status === "complete";

  return (
    <button
      onClick={onClick}
      disabled={isLocked}
      title={topic.title}
      className={`group relative flex flex-col items-center gap-2 transition-all duration-200
        ${isLocked ? "opacity-40 cursor-not-allowed" : "cursor-pointer"}
        ${isActive ? "scale-110" : ""}
      `}
    >
      {/* Circle */}
      <div
        className={`
          relative w-14 h-14 rounded-full grid place-items-center transition-all duration-200
          ${
            isComplete
              ? "bg-tertiary/20 border-2 border-tertiary bloom-green"
              : isActive
              ? "bg-primary/20 border-2 border-primary bloom-primary animate-pulse-ring"
              : "bg-surface-container-highest border-2 border-surface-container-highest"
          }
        `}
      >
        {isComplete && (
          <span className="material-symbols-outlined text-tertiary text-[22px]">
            check_circle
          </span>
        )}
        {isActive && (
          <span className="material-symbols-outlined text-primary text-[22px]">
            play_arrow
          </span>
        )}
        {isLocked && (
          <span className="material-symbols-outlined text-on-surface-variant text-[22px]">
            lock
          </span>
        )}

        {/* XP badge */}
        {!isLocked && (
          <div
            className={`absolute -top-1.5 -right-1.5 text-[9px] font-bold px-1.5 py-0.5 rounded-full font-headline
              ${isComplete ? "bg-tertiary text-white/90" : "bg-primary text-[#5e005a]"}
            `}
          >
            +{topic.xpReward}
          </div>
        )}
      </div>

      {/* Label */}
      <div className="text-center">
        <div
          className={`text-xs font-semibold leading-tight max-w-[80px]
            ${isComplete ? "text-tertiary" : isActive ? "text-primary" : "text-on-surface-variant"}
          `}
        >
          {topic.title}
        </div>
        {isComplete && (
          <div className="text-[10px] text-tertiary/70 mt-0.5">Complete</div>
        )}
        {isActive && (
          <div className="text-[10px] text-primary/70 mt-0.5 animate-pulse">
            Active
          </div>
        )}
      </div>

      {/* Tooltip on hover */}
      <div className="pointer-events-none absolute bottom-full mb-2 w-48 glass-card p-2 text-xs text-on-surface-variant opacity-0 group-hover:opacity-100 transition-opacity z-10 leading-relaxed">
        <div className="font-semibold text-on-surface mb-0.5">{topic.title}</div>
        {topic.summary}
      </div>
    </button>
  );
}

export function KnowledgeMap({ module: mod }: Props) {
  const router = useRouter();
  const topics = [...mod.topics].sort((a, b) => a.order - b.order);

  function handleClick(topic: Topic) {
    if (topic.status === "locked") return;
    if (topic.status === "complete") {
      router.push(`/modules/${mod.id}/study/${topic.id}`);
    } else {
      router.push(`/modules/${mod.id}/quiz/${topic.id}`);
    }
  }

  return (
    <div className="glass-card p-6">
      <div className="flex items-center justify-between mb-5">
        <div>
          <div className="label-mono text-on-surface-variant">Knowledge Map</div>
          <div className="font-headline text-lg font-semibold mt-0.5">
            Learning Pathway
          </div>
        </div>
        <div className="text-xs text-on-surface-variant flex items-center gap-3">
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-tertiary inline-block" />
            Done
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-primary inline-block" />
            Active
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-surface-container-highest inline-block" />
            Locked
          </span>
        </div>
      </div>

      <div className="overflow-x-auto pb-2">
        <div className="flex items-start gap-0 min-w-max">
          {topics.map((topic, idx) => (
            <div key={topic.id} className="flex items-center">
              <TopicNode
                topic={topic}
                moduleId={mod.id}
                onClick={() => handleClick(topic)}
              />
              {idx < topics.length - 1 && (
                <div className="flex items-center mx-1 mt-[-28px]">
                  {/* Connector */}
                  <svg width="40" height="2" className="overflow-visible">
                    <line
                      x1="0"
                      y1="1"
                      x2="40"
                      y2="1"
                      stroke={
                        topics[idx + 1].status === "locked"
                          ? "#353437"
                          : "#00fbfb"
                      }
                      strokeWidth="2"
                      strokeDasharray={
                        topics[idx + 1].status === "locked" ? "4 4" : "none"
                      }
                      opacity={topics[idx + 1].status === "locked" ? 0.3 : 0.7}
                    />
                  </svg>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      <p className="text-xs text-on-surface-variant/60 mt-4">
        Click an active node to start a quiz · Complete nodes for review
      </p>
    </div>
  );
}
