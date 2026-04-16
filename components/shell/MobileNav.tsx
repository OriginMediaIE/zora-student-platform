"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const LINKS = [
  { href: "/", icon: "dashboard", label: "Home" },
  { href: "/academic", icon: "school", label: "Academic" },
  { href: "/life", icon: "diversity_3", label: "Life" },
  { href: "/avatar", icon: "person_pin", label: "Avatar" },
];

export function MobileNav() {
  const pathname = usePathname();
  return (
    <>
      <Link href="/?checkin=1" aria-label="Quick check-in"
        className="lg:hidden fixed bottom-6 left-1/2 -translate-x-1/2 z-40 w-14 h-14 rounded-full gradient-primary grid place-items-center bloom-primary">
        <span className="material-symbols-outlined text-[22px]">favorite</span>
      </Link>
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 h-16 glass-strong z-30 grid grid-cols-4 items-center px-2">
        {LINKS.map((l, idx) => {
          const active = l.href === "/" ? pathname === "/" : pathname.startsWith(l.href);
          const extra = idx === 1 ? "mr-8" : idx === 2 ? "ml-8" : "";
          return (
            <Link key={l.href} href={l.href}
              className={`flex flex-col items-center gap-0.5 py-2 text-[10px] uppercase tracking-wide ${extra} ${active ? "text-primary" : "text-[#d7c0d0]/70"}`}>
              <span className="material-symbols-outlined text-[22px]">{l.icon}</span>
              {l.label}
            </Link>
          );
        })}
      </nav>
    </>
  );
}
