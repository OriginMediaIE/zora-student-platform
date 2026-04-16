"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useStore } from "@/lib/store";
import { levelFromXp, levelLabel, nextThreshold, progressPct } from "@/lib/level";
import { Avatar } from "@/components/Avatar";

const LINKS = [
  { href: "/", icon: "dashboard", label: "Dashboard" },
  { href: "/academic", icon: "school", label: "Academic Hub" },
  { href: "/avatar", icon: "person_pin", label: "Your Avatar" },
  { href: "/life", icon: "diversity_3", label: "Student Life" },
];

export function SideNav() {
  const pathname = usePathname();
  const user = useStore((s) => s.user);
  const level = levelFromXp(user.xp);
  const pct = progressPct(user.xp);
  const nextAt = nextThreshold(user.xp);

  return (
    <aside className="hidden lg:flex flex-col fixed top-0 left-0 bottom-0 w-72 bg-[#0e0e10]/60 backdrop-blur-xl border-r border-white/5 z-30">
      <div className="px-6 pt-6 pb-4 flex items-center gap-2.5">
        <div className="w-8 h-8 rounded-md gradient-primary grid place-items-center font-headline font-bold text-sm">Z</div>
        <div className="font-headline text-xl font-semibold tracking-tight">zora</div>
      </div>

      <div className="mx-4 mt-2 p-4 rounded-xl glass-card flex items-center gap-3">
        <div className="shrink-0 rounded-lg bg-[#2a2a2c] p-1.5 bloom-primary">
          <Avatar config={user.avatar} size={40} />
        </div>
        <div className="min-w-0 flex-1">
          <div className="text-sm font-semibold truncate">{user.name}</div>
          <div className="flex items-center gap-1.5 mt-0.5">
            <span className="label-mono text-primary">{levelLabel(level)}</span>
            <span className="text-[10px] text-[#d7c0d0]/70">· {user.xp} XP</span>
          </div>
          <div className="mt-2 h-1 bg-[#353437] rounded-full overflow-hidden">
            <div className="h-full gradient-primary transition-all duration-700" style={{ width: `${pct}%` }} />
          </div>
          <div className="text-[10px] text-[#d7c0d0]/60 mt-1">
            {user.xp >= 500 ? "Mastery unlocked" : `${nextAt - user.xp} XP to ${user.xp < 200 ? "Advanced" : "Master"}`}
          </div>
        </div>
      </div>

      <nav className="mt-4 px-3 flex flex-col gap-0.5">
        {LINKS.map((l) => {
          const active = l.href === "/" ? pathname === "/" : pathname === l.href || pathname.startsWith(l.href + "/");
          return (
            <Link key={l.href} href={l.href}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg transition group ${active ? "bg-[#dd5cdb]/25 text-primary" : "text-[#d7c0d0] hover:bg-[#1b1b1d] hover:text-[#e5e1e4]"}`}>
              <span className={`material-symbols-outlined text-[20px] ${active ? "text-primary" : ""}`}>{l.icon}</span>
              <span className="text-sm font-medium">{l.label}</span>
              {active && <span className="ml-auto w-1.5 h-1.5 rounded-full bg-primary bloom-primary" />}
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto p-4">
        <Link href="/?checkin=1" className="block w-full text-center rounded-lg gradient-primary py-3 text-sm font-semibold tracking-wide uppercase bloom-primary hover:scale-[1.02] transition-transform">
          Quick Check-in
        </Link>
        <p className="text-[10px] text-[#d7c0d0]/50 mt-3 text-center">Demo — data simulated. NotebookLM mocked.</p>
      </div>
    </aside>
  );
}
