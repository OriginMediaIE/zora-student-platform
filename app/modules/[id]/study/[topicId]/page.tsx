"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useStore } from "@/lib/store";
import type { ChatMessage } from "@/lib/types";

type Props = { params: { id: string; topicId: string } };

export default function StudyPage({ params }: Props) {
  const store = useStore();
  const mod = store.getModule(params.id);
  const topic = mod?.topics.find((t) => t.id === params.topicId);
  const wellbeing = store.wellbeing;
  const focusMinutes = store.focusMinutesToday;

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Focus timer
  useEffect(() => {
    const t = setInterval(() => store.tickFocusMinute(), 60_000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  if (!mod || !topic) {
    return (
      <div className="py-12 text-center">
        <p className="text-on-surface-variant">Topic not found.</p>
        <Link href={`/modules/${params.id}`} className="text-primary text-sm mt-2 inline-block">
          ← Back
        </Link>
      </div>
    );
  }

  const relatedFiles = (mod?.files ?? []).filter(
    (f) => topic.relatedFileIds.length === 0 || topic.relatedFileIds.includes(f.id),
  );

  async function sendMessage(e: React.FormEvent) {
    e.preventDefault();
    if (!input.trim() || loading) return;
    const userMsg: ChatMessage = { role: "user", content: input.trim() };
    const nextMessages = [...messages, userMsg];
    setMessages(nextMessages);
    setInput("");
    setLoading(true);
    try {
      const res = await fetch("/api/tutor", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          moduleTitle: mod?.title ?? "",
          files: relatedFiles,
          wellbeing,
          messages: nextMessages,
        }),
      });
      const data = await res.json();
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: data.text },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: "Just catching my breath — try again in a moment.",
        },
      ]);
    }
    setLoading(false);
  }

  const accentText =
    mod.colour === "purple"
      ? "text-primary"
      : mod.colour === "cyan"
      ? "text-secondary-fixed"
      : "text-tertiary";
  const accentBorder =
    mod.colour === "purple"
      ? "border-primary/40"
      : mod.colour === "cyan"
      ? "border-secondary-fixed/40"
      : "border-tertiary/40";

  return (
    <div className="py-6">
      {/* Back */}
      <div className="flex items-center gap-2 mb-5">
        <Link
          href={`/modules/${params.id}`}
          className="text-on-surface-variant hover:text-on-surface flex items-center gap-1 text-sm"
        >
          <span className="material-symbols-outlined text-[18px]">arrow_back</span>
          {mod.code}
        </Link>
        <span className="text-on-surface-variant/40">›</span>
        <span className={`text-sm font-semibold ${accentText}`}>{topic.title}</span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_380px] gap-6">
        {/* Main content */}
        <div className="space-y-5">
          <div className={`glass-card p-6 border-l-2 ${accentBorder}`}>
            <div className="label-mono text-on-surface-variant mb-2">Active Resonance</div>
            <h1 className={`font-headline text-display-sm font-bold ${accentText} mb-3`}>
              {topic.title}
            </h1>
            <p className="text-on-surface-variant leading-relaxed">{topic.summary}</p>
          </div>

          {/* Related sources */}
          {relatedFiles.map((f) => (
            <div key={f.id} className="glass-card p-5">
              <div className="flex items-center gap-2 mb-3">
                <span className={`material-symbols-outlined text-[18px] ${accentText}`}>
                  article
                </span>
                <span className="font-headline font-semibold text-sm">{f.name}</span>
              </div>
              <p className="text-sm text-on-surface leading-relaxed">{f.extractedText}</p>
            </div>
          ))}

          {/* Quiz CTA */}
          {topic.status === "active" && (
            <Link
              href={`/modules/${params.id}/quiz/${topic.id}`}
              className="flex items-center gap-3 p-4 rounded-xl bg-primary/10 border border-primary/25 hover:bg-primary/15 transition group"
            >
              <span className="material-symbols-outlined text-primary text-[24px]">
                quiz
              </span>
              <div>
                <div className="font-semibold text-sm text-on-surface">
                  Ready to test your knowledge?
                </div>
                <div className="text-xs text-on-surface-variant mt-0.5">
                  Complete the quiz to earn {topic.xpReward} XP and unlock the next topic
                </div>
              </div>
              <span className="material-symbols-outlined text-primary text-[18px] ml-auto group-hover:translate-x-1 transition-transform">
                arrow_forward
              </span>
            </Link>
          )}
        </div>

        {/* AI Mentor Chat */}
        <div className="glass-card flex flex-col h-[75vh] sticky top-24">
          <div className="p-4 border-b border-white/5">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full gradient-primary grid place-items-center bloom-primary text-xs font-bold font-headline">
                AI
              </div>
              <div>
                <div className="font-headline font-semibold text-sm">Claude Mentor</div>
                <div className="text-[10px] text-tertiary">Online · Grounded in your sources</div>
              </div>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {messages.length === 0 && (
              <div className="text-center pt-6 space-y-2">
                <span className="material-symbols-outlined text-[32px] text-on-surface-variant/40">
                  chat_bubble_outline
                </span>
                <p className="text-xs text-on-surface-variant/60">
                  Ask anything about{" "}
                  <strong className="text-on-surface">{topic.title}</strong>
                </p>
                {[
                  `Explain ${topic.title} in simple terms`,
                  "What should I focus on for the exam?",
                  "Give me an example",
                ].map((s) => (
                  <button
                    key={s}
                    onClick={() => setInput(s)}
                    className="block w-full text-left text-xs px-3 py-2 rounded-lg bg-surface-container-low hover:bg-surface-container-high text-on-surface-variant hover:text-on-surface transition mt-1"
                  >
                    {s}
                  </button>
                ))}
              </div>
            )}
            {messages.map((m, i) => (
              <div
                key={i}
                className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[85%] px-3 py-2 rounded-xl text-sm leading-relaxed ${
                    m.role === "user"
                      ? "gradient-primary rounded-tr-none font-medium"
                      : `bg-surface-container-high rounded-tl-none border-l-2 ${accentBorder} text-on-surface`
                  }`}
                >
                  {m.content}
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex justify-start">
                <div className="bg-surface-container-high rounded-xl rounded-tl-none px-3 py-2 text-sm text-on-surface-variant animate-pulse">
                  Claude is thinking…
                </div>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          {/* Input */}
          <form onSubmit={sendMessage} className="p-3 border-t border-white/5 flex gap-2">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask your mentor…"
              className="flex-1 bg-surface-container-high rounded-lg px-3 py-2 text-sm text-on-surface placeholder:text-on-surface-variant/50 outline-none focus:ring-1 focus:ring-primary/50"
            />
            <button
              type="submit"
              disabled={!input.trim() || loading}
              className="w-9 h-9 rounded-lg gradient-primary grid place-items-center disabled:opacity-40 bloom-primary"
            >
              <span className="material-symbols-outlined text-[18px]">send</span>
            </button>
          </form>
        </div>
      </div>

      {/* Pacing HUD — appears after 25 mins */}
      {focusMinutes >= 25 && (
        <div className="fixed bottom-24 lg:bottom-6 left-1/2 -translate-x-1/2 z-40 animate-rise">
          <div className="flex items-center gap-3 px-5 py-3 rounded-full glass-strong border border-tertiary/30 bloom-green">
            <span className="material-symbols-outlined text-tertiary text-[18px]">
              self_improvement
            </span>
            <span className="text-sm font-medium">
              {focusMinutes} min focused — time for a 5-min break!
            </span>
            <button
              onClick={() => store.resetFocusTimer()}
              className="text-tertiary hover:text-tertiary/70 text-xs underline"
            >
              Reset
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
