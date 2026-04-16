"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import {
  FOCUS_HISTORY,
  INITIAL_MODULES,
  INITIAL_SOCIETIES,
  INITIAL_TIMETABLE,
  INITIAL_USER,
  INITIAL_WELLBEING,
  STUDENT_NAME,
} from "./seed";
import type {
  AvatarConfig,
  FileAsset,
  FlashCard,
  Module,
  NotebookTools,
  SocietyEvent,
  StudyPlan,
  TimetableEvent,
  Topic,
  User,
  WellbeingState,
} from "./types";

type PersistedSubscription = { id: string; subscribed: boolean };

type State = {
  studentName: string;
  user: User;
  modules: Module[];
  wellbeing: WellbeingState;
  timetable: TimetableEvent[];
  societies: SocietyEvent[];
  focusHistory: { day: string; minutes: number }[];
  focusMinutesToday: number;

  getModule: (id: string) => Module | undefined;
  addFile: (moduleId: string, file: FileAsset) => void;
  setPlan: (moduleId: string, plan: StudyPlan) => void;
  toggleMilestone: (moduleId: string, milestoneId: string) => void;
  setWellbeing: (w: Omit<WellbeingState, "updatedAt">) => void;
  toggleSubscription: (eventId: string) => void;
  awardXp: (n: number) => void;
  completeTopic: (moduleId: string, topicId: string) => void;
  setNotebookSummary: (moduleId: string, summary: string) => void;
  setNotebookAudio: (moduleId: string, script: string, minutes: number) => void;
  setNotebookFlashCards: (moduleId: string, cards: FlashCard[]) => void;
  setNotebookStudyGuide: (moduleId: string, guide: string) => void;
  setAvatar: (a: AvatarConfig) => void;
  tickFocusMinute: () => void;
  resetFocusTimer: () => void;
};

function unlockAfter(topics: Topic[], completedId: string): Topic[] {
  return topics.map((t) => {
    if (t.id === completedId) return { ...t, status: "complete" as const };
    if (t.status === "locked") {
      const allDone = t.prereqIds.every(
        (pid) =>
          topics.find((p) => p.id === pid)?.status === "complete" ||
          pid === completedId,
      );
      if (allDone && t.prereqIds.length > 0)
        return { ...t, status: "active" as const };
    }
    return t;
  });
}

export const useStore = create<State>()(
  persist(
    (set, get) => ({
      studentName: STUDENT_NAME,
      user: INITIAL_USER,
      modules: INITIAL_MODULES,
      wellbeing: INITIAL_WELLBEING,
      timetable: INITIAL_TIMETABLE,
      societies: INITIAL_SOCIETIES,
      focusHistory: FOCUS_HISTORY,
      focusMinutesToday: 0,

      getModule: (id) => get().modules.find((m) => m.id === id),

      addFile: (moduleId, file) =>
        set((s) => ({
          modules: s.modules.map((m) =>
            m.id === moduleId ? { ...m, files: [...m.files, file] } : m,
          ),
        })),

      setPlan: (moduleId, plan) =>
        set((s) => ({
          modules: s.modules.map((m) =>
            m.id === moduleId ? { ...m, plan } : m,
          ),
        })),

      toggleMilestone: (moduleId, milestoneId) =>
        set((s) => ({
          modules: s.modules.map((m) =>
            m.id === moduleId
              ? {
                  ...m,
                  plan: {
                    ...m.plan,
                    milestones: m.plan.milestones.map((mi) =>
                      mi.id === milestoneId ? { ...mi, done: !mi.done } : mi,
                    ),
                  },
                }
              : m,
          ),
        })),

      setWellbeing: (w) =>
        set(() => ({
          wellbeing: { ...w, updatedAt: new Date().toISOString() },
        })),

      toggleSubscription: (eventId) =>
        set((s) => ({
          societies: s.societies.map((e) =>
            e.id === eventId ? { ...e, subscribed: !e.subscribed } : e,
          ),
        })),

      awardXp: (n) =>
        set((s) => ({ user: { ...s.user, xp: s.user.xp + n } })),

      completeTopic: (moduleId, topicId) =>
        set((s) => ({
          modules: s.modules.map((m) =>
            m.id === moduleId
              ? { ...m, topics: unlockAfter(m.topics, topicId) }
              : m,
          ),
        })),

      setNotebookSummary: (moduleId, summary) =>
        set((s) => ({
          modules: s.modules.map((m) =>
            m.id === moduleId
              ? { ...m, notebookTools: { ...m.notebookTools, summary } }
              : m,
          ),
        })),

      setNotebookAudio: (moduleId, script, minutes) =>
        set((s) => ({
          modules: s.modules.map((m) =>
            m.id === moduleId
              ? {
                  ...m,
                  notebookTools: {
                    ...m.notebookTools,
                    audioBriefingScript: script,
                    audioBriefingMinutes: minutes,
                  },
                }
              : m,
          ),
        })),

      setNotebookFlashCards: (moduleId, cards) =>
        set((s) => ({
          modules: s.modules.map((m) =>
            m.id === moduleId
              ? { ...m, notebookTools: { ...m.notebookTools, flashCards: cards } }
              : m,
          ),
        })),

      setNotebookStudyGuide: (moduleId, guide) =>
        set((s) => ({
          modules: s.modules.map((m) =>
            m.id === moduleId
              ? { ...m, notebookTools: { ...m.notebookTools, studyGuide: guide } }
              : m,
          ),
        })),

      setAvatar: (a) =>
        set((s) => ({ user: { ...s.user, avatar: a } })),

      tickFocusMinute: () =>
        set((s) => ({ focusMinutesToday: s.focusMinutesToday + 1 })),

      resetFocusTimer: () => set(() => ({ focusMinutesToday: 0 })),
    }),
    {
      name: "zora-student-platform-v1",
      storage: createJSONStorage(() => localStorage),
      partialize: (s) => ({
        user: s.user,
        societies: s.societies.map((e) => ({
          id: e.id,
          subscribed: e.subscribed,
        })),
      }),
      merge: (persisted, current) => {
        const p = persisted as { user?: User; societies?: PersistedSubscription[] } | undefined;
        if (!p) return current;
        const mergedSocieties = p.societies
          ? current.societies.map((e) => {
              const saved = p.societies!.find((x) => x.id === e.id);
              return saved ? { ...e, subscribed: saved.subscribed } : e;
            })
          : current.societies;
        return {
          ...current,
          ...(p.user ? { user: p.user } : {}),
          societies: mergedSocieties,
        } as State;
      },
    },
  ),
);

export function isOverwhelmed(w: WellbeingState) {
  return w.stress >= 4 || w.workload >= 4 || w.confidence <= 2;
}

export function masteryPct(m: Module) {
  if (m.topics.length === 0) return 0;
  const done = m.topics.filter((t) => t.status === "complete").length;
  return Math.round((done / m.topics.length) * 100);
}
