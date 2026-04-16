"use client";

import Link from "next/link";
import { useStore } from "@/lib/store";
import { levelFromXp, levelLabel } from "@/lib/level";

export function TopBar() {
  const user = useStore((s) => s.user);
  const level = levelFromXp(user.xp);
  return (
    <header className="fixed top-0 left-0 right-0 lg:left-72 z-20 h-16 glass-strong px-5 lg:px-8 flex items-center justify-between">
      <div className="flex items-center gap-3">
        <div className="lg:hidden flex items-center gap-2">
          <div className="w-7 h-7 rounded-md gradient-primary grid place-items-center font-headline font-bold text-xs">Z</div>
          <div className="font-headline text-lg font-semibold">zora</div>
        </div>
        <div className="hidden lg:flex items-center gap-2 text-[#d7c0d0]/70 text-sm">
          <span className="material-symbols-outlined text-[18px]">search</span>
          <span>Search modules, topics, events…</span>
        </div>
      </div>
      <div className="flex items-center gap-3">
        <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#2a2a2c] ghost-border">
          <span className="material-symbols-outlined text-primary text-[16px]">bolt</span>
          <span className="label-mono text-[#e5e1e4]">{levelLabel(level)}</span>
          <span className="text-[11px] text-[#d7c0d0]/70">{user.xp} XP</span>
        </div>
        <button aria-label="notifications" className="w-9 h-9 grid place-items-center rounded-full bg-[#2a2a2c] hover:bg-[#353437] transition">
          <span className="material-symbols-outlined text-[18px]">notifications</span>
        </button>
        <Link href="/avatar" className="w-9 h-9 grid place-items-center rounded-full gradient-primary font-headline font-bold text-xs" title="Your avatar">
          {user.name.charAt(0)}
        </Link>
      </div>
    </header>
  );
}
