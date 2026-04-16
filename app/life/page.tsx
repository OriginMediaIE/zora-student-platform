"use client";

import { useState } from "react";
import { useStore } from "@/lib/store";
import type { SocietyEvent } from "@/lib/types";

type Tag = "all" | "career" | "wellbeing" | "sport" | "social";

const TAG_COLOUR: Record<string, string> = {
  career: "text-primary bg-primary/15",
  wellbeing: "text-tertiary bg-tertiary/15",
  sport: "text-secondary-fixed bg-secondary-fixed/15",
  social: "text-on-surface-variant bg-surface-container-highest",
};

const TAG_ICON: Record<string, string> = {
  career: "work",
  wellbeing: "self_improvement",
  sport: "sports",
  social: "people",
};

const DAY_LABEL: Record<number, string> = {
  0: "Today",
  1: "Tomorrow",
  2: "In 2 days",
  3: "In 3 days",
  4: "In 4 days",
};

function EventCard({
  event,
  onToggle,
}: {
  event: SocietyEvent;
  onToggle: () => void;
}) {
  return (
    <div className="glass-card p-4 flex flex-col gap-3 hover:-translate-y-0.5 transition-all duration-150">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <span
            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] label-mono ${TAG_COLOUR[event.tag]}`}
          >
            <span className="material-symbols-outlined text-[11px]">
              {TAG_ICON[event.tag]}
            </span>
            {event.tag}
          </span>
          <h3 className="font-headline font-semibold text-sm text-on-surface mt-1.5 leading-snug">
            {event.title}
          </h3>
          <p className="text-xs text-on-surface-variant mt-0.5">{event.society}</p>
        </div>
        <button
          onClick={onToggle}
          aria-label={event.subscribed ? "Remove bookmark" : "Bookmark"}
          className="shrink-0 text-on-surface-variant hover:text-primary transition"
        >
          <span className="material-symbols-outlined text-[20px]">
            {event.subscribed ? "bookmark" : "bookmark_border"}
          </span>
        </button>
      </div>
      <div className="flex items-center gap-3 text-xs text-on-surface-variant">
        <span className="flex items-center gap-1">
          <span className="material-symbols-outlined text-[14px]">calendar_today</span>
          {DAY_LABEL[event.dayOffset] ?? `Day +${event.dayOffset}`}
        </span>
        <span className="flex items-center gap-1">
          <span className="material-symbols-outlined text-[14px]">schedule</span>
          {event.start}
        </span>
        <span className="flex items-center gap-1">
          <span className="material-symbols-outlined text-[14px]">location_on</span>
          {event.location}
        </span>
      </div>
      {event.subscribed && (
        <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-primary/15 text-primary text-[10px] label-mono self-start">
          <span className="material-symbols-outlined text-[12px]">check</span>
          Bookmarked
        </div>
      )}
    </div>
  );
}

export default function LifePage() {
  const societies = useStore((s) => s.societies);
  const timetable = useStore((s) => s.timetable);
  const wellbeing = useStore((s) => s.wellbeing);
  const toggleSubscription = useStore((s) => s.toggleSubscription);
  const [filter, setFilter] = useState<Tag>("all");

  const filtered = (filter === "all"
    ? societies
    : societies.filter((e) => e.tag === filter)
  ).sort((a, b) => a.dayOffset - b.dayOffset);

  const filters: Tag[] = ["all", "career", "wellbeing", "sport", "social"];

  // Wellbeing score 0–100
  const wellbeingScore = Math.round(
    ((wellbeing.confidence / 5) * 40 +
      ((5 - wellbeing.stress) / 5) * 40 +
      ((5 - wellbeing.workload) / 5) * 20),
  );

  const upcomingDeadlines = timetable.filter(
    (e) => e.kind === "deadline" && e.dayOffset >= 0,
  );

  return (
    <div className="py-6 space-y-8">
      {/* Hero */}
      <header className="relative rounded-2xl overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/30 via-surface-container to-background z-0" />
        <div className="relative z-10 p-8 md:p-12">
          <div className="label-mono text-primary mb-2">Student Life</div>
          <h1 className="font-headline text-display-md font-bold leading-tight max-w-lg">
            Find your vibe.<br />
            <span className="text-primary">Stay connected.</span>
          </h1>
          <p className="text-on-surface-variant mt-3 max-w-sm">
            Societies, events, and wellbeing — all in one place.
          </p>
          <div className="flex gap-3 mt-6 flex-wrap">
            <a
              href="#events"
              className="flex items-center gap-2 px-5 py-2.5 gradient-primary rounded-lg text-sm font-semibold bloom-primary"
            >
              <span className="material-symbols-outlined text-[16px]">
                explore
              </span>
              Browse Events
            </a>
            <a
              href="#wellbeing"
              className="flex items-center gap-2 px-5 py-2.5 ghost-border rounded-lg text-sm text-on-surface-variant hover:text-on-surface transition"
            >
              <span className="material-symbols-outlined text-[16px]">
                favorite
              </span>
              Wellbeing
            </a>
          </div>
        </div>
      </header>

      {/* Stats row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3" id="wellbeing">
        {[
          {
            label: "Wellbeing",
            value: `${wellbeingScore}%`,
            icon: "favorite",
            colour: "text-primary",
          },
          {
            label: "Bookmarked",
            value: societies.filter((e) => e.subscribed).length,
            icon: "bookmark",
            colour: "text-secondary-fixed",
          },
          {
            label: "Events",
            value: societies.length,
            icon: "event",
            colour: "text-tertiary",
          },
          {
            label: "Deadlines",
            value: upcomingDeadlines.length,
            icon: "event_busy",
            colour: "text-error",
          },
        ].map((s) => (
          <div key={s.label} className="glass-card p-4 text-center">
            <span className={`material-symbols-outlined text-[24px] ${s.colour}`}>
              {s.icon}
            </span>
            <div className="font-headline text-2xl font-bold mt-1">{s.value}</div>
            <div className="text-xs text-on-surface-variant">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Daily Wellbeing pulse */}
      <div className="glass-card p-5 flex items-center gap-6">
        {/* SVG circle */}
        <div className="relative w-20 h-20 shrink-0">
          <svg viewBox="0 0 80 80" className="w-full h-full -rotate-90">
            <circle cx="40" cy="40" r="34" fill="none" stroke="#353437" strokeWidth="7" />
            <circle
              cx="40"
              cy="40"
              r="34"
              fill="none"
              stroke="#ffaaf7"
              strokeWidth="7"
              strokeDasharray={`${2 * Math.PI * 34}`}
              strokeDashoffset={`${2 * Math.PI * 34 * (1 - wellbeingScore / 100)}`}
              strokeLinecap="round"
              className="bloom-primary"
            />
          </svg>
          <span className="absolute inset-0 grid place-items-center font-headline font-bold text-sm text-primary">
            {wellbeingScore}%
          </span>
        </div>
        <div>
          <div className="font-headline text-lg font-semibold">Daily Pulse</div>
          <p className="text-sm text-on-surface-variant mt-1">
            {wellbeingScore >= 70
              ? "You're in a great space today. Keep the momentum going."
              : wellbeingScore >= 45
              ? "Things are manageable. Be kind to yourself."
              : "Looking a bit stretched — consider a break or a check-in."}
          </p>
        </div>
      </div>

      {/* Events */}
      <section id="events">
        <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
          <div>
            <div className="label-mono text-on-surface-variant">Community Hub</div>
            <h2 className="font-headline text-xl font-bold mt-0.5">
              Upcoming Events
            </h2>
          </div>
          <div className="flex gap-2 flex-wrap">
            {filters.map((tag) => (
              <button
                key={tag}
                onClick={() => setFilter(tag)}
                className={`px-3 py-1.5 rounded-full text-xs font-medium transition capitalize ${
                  filter === tag
                    ? "gradient-primary bloom-primary"
                    : "bg-surface-container-high text-on-surface-variant hover:text-on-surface"
                }`}
              >
                {tag}
              </button>
            ))}
          </div>
        </div>

        {filtered.length === 0 ? (
          <p className="text-on-surface-variant text-sm py-4">
            No events in this category.
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {filtered.map((event) => (
              <EventCard
                key={event.id}
                event={event}
                onToggle={() => toggleSubscription(event.id)}
              />
            ))}
          </div>
        )}
      </section>

      {/* Upcoming schedule */}
      {upcomingDeadlines.length > 0 && (
        <section>
          <div className="label-mono text-on-surface-variant mb-3">
            Upcoming Deadlines
          </div>
          <div className="space-y-2">
            {upcomingDeadlines.map((e) => (
              <div
                key={e.id}
                className="flex items-center gap-3 p-3 rounded-lg bg-error/10 border border-error/20"
              >
                <span className="material-symbols-outlined text-error text-[20px]">
                  event_busy
                </span>
                <div>
                  <div className="text-sm font-medium text-on-surface">{e.title}</div>
                  <div className="text-xs text-on-surface-variant">
                    {DAY_LABEL[e.dayOffset] ?? `Day +${e.dayOffset}`} · {e.start}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
