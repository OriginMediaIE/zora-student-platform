import type { Metadata } from "next";
import "./globals.css";
import { SideNav } from "@/components/shell/SideNav";
import { TopBar } from "@/components/shell/TopBar";
import { MobileNav } from "@/components/shell/MobileNav";

export const metadata: Metadata = {
  title: "Zora — study companion, reimagined",
  description: "AI-powered student wellbeing, gamified learning, and cinematic study experience.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;600;700&family=Manrope:wght@300;400;500;600;700&display=swap" rel="stylesheet" />
        <link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@24,300,0,0" rel="stylesheet" />
      </head>
      <body className="font-body bg-background text-on-surface min-h-screen">
        <div className="grid-bg fixed inset-0 opacity-30 pointer-events-none" style={{ zIndex: -1 }} />
        <SideNav />
        <TopBar />
        {/* Sidebar spacer — pushes content permanently right of the fixed sidebar on lg+ */}
        <div className="lg:pl-72">
          <main className="min-h-screen pt-20 pb-24 lg:pb-10 px-5 sm:px-8 lg:px-10">
            <div className="max-w-5xl mx-auto">
              {children}
            </div>
          </main>
        </div>
        <MobileNav />
      </body>
    </html>
  );
}
