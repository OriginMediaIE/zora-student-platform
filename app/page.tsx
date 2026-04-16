"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import { useStore, isOverwhelmed, masteryPct } from "@/lib/store";
import { levelFromXp, progressPct } from "@/lib/level";
import { OverwhelmCheckIn } from "@/components/OverwhelmCheckIn";
import { WellbeingCheckIn } from "@/components/WellbeingCheckIn";
import { Suspense } from "react";

const DAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const KIND_ICONS: Record<string, string> = {
  lecture: "school",
  tutorial: "groups",
  lab: "science",
  deadline: "event_busy",
};
const KIND_COLOURS: Record<string, string> = {
  lecture: "text-primary",
  tutorial: "text-secondary-fixed",
  lab: "text-tertiary",
  deadline: "text-error",
};

function DashboardContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const user = useStore((s) => s.user);
  const wellbeing = useStore((s) => s.wellbeing);
  const timetable = useStore((s) => s.timetable);
  const modules = useStore((s) => s.modules);
  const focusHistory = useStore((s) => s.focusHistory);

  const [showCheckin, setShowCheckin] = useState(false);
  const [showDetailedCheckin, setShowDetailedCheckin] = useState(false);

  useEffect(() => {
    if (searchParams.get("checkin") === "1") {
      setShowCheckin(true);
    }
  }, [searchParams]);

  const closeCheckin = () => {
    setShowCheckin(false);
    router.replace("/");
  };

  const level = levelFromXp(user.xp);
  const pct = progressPct(user.xp);
  const overwhelmed = isOverwhelmed(wellbeing);

  const today = new Date();
  const dayName = DAY_NAMES[today.getDay()];
  const dateStr = today.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
  });

  const todayEvents = timetable.filter((e) => e.dayOffset === 0).slice(0, 3);
  const tomorrowEvents = timetable.filter((e) => e.dayOffset === 1).slice(0, 2);
  const upcomingEvents = [...todayEvents, ...tomorrowEvents];

  const maxFocus = Math.max(...focusHistory.map((h) => h.minutes), 1);

  const activeModule = modules.find((m) =>
    m.topics.some((t) => t.status === "active"),
  ) ?? modules[0];

  return (
    <div className="py-6 space-y-8">
      {/* Hero */}
      <section className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="label-mono text-on-surface-variant mb-2">
            {dayName}, {dateStr}
          </p>
          <h1 className="font-headline text-display-sm font-bold text-on-surface leading-tight">
            Good{" "}
            {today.getHours() < 12
              ? "morning"
              : today.getHours() < 17
              ? "afternoon"
              : "evening"},{" "}
            <span className="text-primary">{user.name}</span>.
          </h1>
          <p className="text-on-surface-variant mt-2 max-w-lg">
            {overwhelmed
              ? "Take it one step at a time. Your plan has been lightened to match your energy."
              : "You're on a " +
                user.streakDays +
                "-day streak. Keep the momentum going."}
          </p>
        </div>
        {/* Weekly ring */}
        <div className="glass-card p-4 flex items-center gap-4 shrink-0">
          <div className="relative w-16 h-16">
            <svg viewBox="0 0 64 64" className="w-full h-full -rotate-90">
              <circle cx="32" cy="32" r="26" fill="none" stroke="#353437" strokeWidth="6" />
              <circle
                cx="32"
                cy="32"
                r="26"
                fill="none"
                stroke="#ffaaf7"
                strokeWidth="6"
                strokeDasharray={`${2 * Math.PI * 26}`}
                strokeDashoffset={`${2 * Math.PI * 26 * (1 - pct / 100)}`}
                strokeLinecap="round"
                className="transition-all duration-700 bloom-primary"
              />
            </svg>
            <span className="absolute inset-0 grid place-items-center font-headline text-xs font-bold text-primary">
              {Math.round(pct)}%
            </span>
          </div>
          <div>
            <div className="label-mono text-on-surface-variant">Weekly Momentum</div>
            <div className="font-headline text-xl font-bold mt-0.5">
              {user.xp} <span className="text-on-surface-variant text-sm font-normal">XP</span>
            </div>
            <div className="text-xs text-on-surface-variant/70 mt-0.5 capitalize">
              {level} level
            </div>
          </div>
        </div>
      </section>

      {/* Check-in panel (shown when ?checkin=1 or user clicks) */}
      {showCheckin && !showDetailedCheckin && (
        <OverwhelmCheckIn onClose={closeCheckin} />
      )}
      {showDetailedCheckin && (
        <WellbeingCheckIn onClose={() => setShowDetailedCheckin(false)} />
      )}

      {/* Bento grid */}
      <section className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {/* Focus Momentum chart */}
        <div className="glass-card p-5 md:col-span-2 xl:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <div>
              <div className="label-mono text-on-surface-variant">Academic Momentum</div>
              <div className="font-headline text-lg font-semibold mt-0.5">
                Focus this week
              </div>
            </div>
            <div className="text-right">
              <div className="text-2xl font-headline font-bold text-secondary-fixed">
                {focusHistory.reduce((s, h) => s + h.minutes, 0)}
              </div>
              <div className="text-xs text-on-surface-variant">total min</div>
            </div>
          </div>
          <div className="flex items-end gap-2 h-28">
            {focusHistory.map((h, i) => {
              const ht = Math.max(8, (h.minutes / maxFocus) * 100);
              const isToday = i === focusHistory.length - 1;
              return (
                <div key={h.day} className="flex-1 flex flex-col items-center gap-1">
                  <div
                    className={`w-full rounded-t-md transition-all duration-500 ${
                      isToday
                        ? "gradient-primary neon-glow-purple"
                        : "bg-surface-container-high"
                    }`}
                    style={{ height: `${ht}%` }}
                  />
                  <span className="text-[10px] text-on-surface-variant">{h.day}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Wellbeing status */}
        <div className="glass-card p-5 flex flex-col">
          <div className="label-mono text-on-surface-variant mb-3">Wellbeing</div>
          {(
            [
              { label: "Workload", value: wellbeing.workload, colour: "bg-primary" },
              { label: "Confidence", value: wellbeing.confidence, colour: "bg-secondary-fixed" },
              { label: "Stress", value: wellbeing.stress, colour: "bg-error" },
            ] as const
          ).map((row) => (
            <div key={row.label} className="mb-3">
              <div className="flex justify-between text-xs text-on-surface-variant mb-1">
                <span>{row.label}</span>
                <span className="font-mono">{row.value}/5</span>
              </div>
              <div className="h-1.5 bg-surface-container-highest rounded-full overflow-hidden">
                <div
                  className={`h-full ${row.colour} transition-all duration-500`}
                  style={{ width: `${(row.value / 5) * 100}%` }}
                />
              </div>
            </div>
          ))}
          <div className="mt-auto pt-3 flex gap-2">
            <button
              onClick={() => {
                setShowDetailedCheckin(false);
                setShowCheckin((v) => !v);
              }}
              className="flex-1 text-xs py-2 rounded-lg bg-primary-container/20 text-primary hover:bg-primary-container/35 transition"
            >
              Quick check-in
            </button>
            <button
              onClick={() => {
                setShowCheckin(false);
                setShowDetailedCheckin((v) => !v);
              }}
              className="flex-1 text-xs py-2 rounded-lg ghost-border text-on-surface-variant hover:text-on-surface transition"
            >
              Detailed
            </button>
          </div>
        </div>

        {/* Today's focus — active module milestones */}
        <div className="glass-card p-5">
          <div className="label-mono text-on-surface-variant mb-1">Today&apos;s Focus</div>
          <div className="font-headline text-sm font-semibold text-primary mb-3">
            {activeModule.code} · {activeModule.title.split("—")[0].trim()}
          </div>
          <div className="space-y-2">
            {activeModule.plan.milestones.slice(0, 3).map((m) => (
              <div key={m.id} className="flex items-start gap-2">
                <span
                  className={`material-symbols-outlined text-[18px] mt-0.5 ${
                    m.done ? "text-tertiary" : "text-on-surface-variant/50"
                  }`}
                >
                  {m.done ? "check_circle" : "radio_button_unchecked"}
                </span>
                <div>
                  <div
                    className={`text-sm ${m.done ? "line-through text-on-surface-variant/50" : "text-on-surface"}`}
                  >
                    {m.title}
                  </div>
                  <div className="text-[11px] text-on-surface-variant/70 flex items-center gap-1 mt-0.5">
                    <span className="material-symbols-outlined text-[12px]">schedule</span>
                    {m.estMinutes} min
                    <span className="ml-1 px-1.5 rounded-full bg-surface-container-highest text-[10px] uppercase tracking-wide">
                      {m.priority}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
          <Link
            href={`/modules/${activeModule.id}`}
            className="mt-4 flex items-center gap-1 text-xs text-primary hover:text-primary/80 transition"
          >
            Open workspace
            <span className="material-symbols-outlined text-[14px]">arrow_forward</span>
          </Link>
        </div>

        {/* Module mastery overview */}
        <div className="glass-card p-5">
          <div className="label-mono text-on-surface-variant mb-3">Modules</div>
          <div className="space-y-3">
            {modules.map((m) => {
              const mp = masteryPct(m);
              const colourClass =
                m.colour === "purple"
                  ? "bg-primary"
                  : m.colour === "cyan"
                  ? "bg-secondary-fixed"
                  : "bg-tertiary";
              return (
                <Link key={m.id} href={`/modules/${m.id}`} className="block group">
                  <div className="flex justify-between text-xs mb-1">
                    <span className="font-medium text-on-surface group-hover:text-primary transition">
                      {m.code}
                    </span>
                    <span className="text-on-surface-variant">{mp}%</span>
                  </div>
                  <div className="h-1.5 bg-surface-container-highest rounded-full overflow-hidden">
                    <div
                      className={`h-full ${colourClass} transition-all duration-700`}
                      style={{ width: `${mp}%` }}
                    />
                  </div>
                </Link>
              );
            })}
          </div>
          <Link
            href="/academic"
            className="mt-4 flex items-center gap-1 text-xs text-on-surface-variant hover:text-on-surface transition"
          >
            All modules
            <span className="material-symbols-outlined text-[14px]">arrow_forward</span>
          </Link>
        </div>

        {/* Upcoming schedule */}
        <div className="glass-card p-5">
          <div className="label-mono text-on-surface-variant mb-3">Schedule</div>
          {upcomingEvents.length === 0 ? (
            <p className="text-sm text-on-surface-variant">Nothing upcoming.</p>
          ) : (
            <div className="space-y-3">
              {upcomingEvents.map((e) => (
                <div key={e.id} className="flex items-start gap-2.5">
                  <span
                    className={`material-symbols-outlined text-[18px] mt-0.5 ${KIND_COLOURS[e.kind] ?? "text-on-surface-variant"}`}
                  >
                    {KIND_ICONS[e.kind] ?? "event"}
                  </span>
                  <div className="min-w-0">
                    <div className="text-sm text-on-surface truncate">{e.title}</div>
                    <div className="text-[11px] text-on-surface-variant/70 mt-0.5">
                      {e.dayOffset === 0 ? "Today" : "Tomorrow"} · {e.start}
                      {e.location ? ` · ${e.location}` : ""}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
          <Link
            href="/life"
            className="mt-4 flex items-center gap-1 text-xs text-on-surface-variant hover:text-on-surface transition"
          >
            Student Life
            <span className="material-symbols-outlined text-[14px]">arrow_forward</span>
          </Link>
        </div>
      </section>
    </div>
  );
}

export default function DashboardPage() {
  return (
    <Suspense>
      <DashboardContent />
    </Suspense>
  );
}
