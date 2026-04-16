import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "#131315",
        surface: "#0e0e10",
        "surface-container-lowest": "#0e0e10",
        "surface-container-low": "#1b1b1d",
        "surface-container": "#201f21",
        "surface-container-high": "#2a2a2c",
        "surface-container-highest": "#353437",
        "outline-variant": "#39393b",
        primary: "#ffaaf7",
        "primary-container": "#dd5cdb",
        "on-primary": "#5e005a",
        "on-primary-container": "#ffd6f9",
        secondary: "#ffffff",
        "secondary-fixed": "#00fbfb",
        "secondary-fixed-dim": "#00dddd",
        tertiary: "#abd600",
        "tertiary-container": "#7da100",
        error: "#ffb4ab",
        "on-surface": "#e5e1e4",
        "on-surface-variant": "#d7c0d0",
      },
      fontFamily: {
        headline: ["Space Grotesk", "ui-sans-serif", "system-ui"],
        label: ["Space Grotesk", "ui-sans-serif", "system-ui"],
        body: ["Manrope", "ui-sans-serif", "system-ui"],
        mono: ["ui-monospace", "SFMono-Regular", "Menlo"],
      },
      fontSize: {
        "display-lg": ["3.5rem", { lineHeight: "1.02", letterSpacing: "-0.02em" }],
        "display-md": ["2.5rem", { lineHeight: "1.05", letterSpacing: "-0.01em" }],
        "display-sm": ["2rem", { lineHeight: "1.1", letterSpacing: "-0.01em" }],
      },
      keyframes: {
        floaty: { "0%, 100%": { transform: "translateY(0px)" }, "50%": { transform: "translateY(-4px)" } },
        shake: { "0%, 100%": { transform: "translateX(0)" }, "20%, 60%": { transform: "translateX(-6px)" }, "40%, 80%": { transform: "translateX(6px)" } },
        "pulse-ring": { "0%": { boxShadow: "0 0 0 0 rgba(255,170,247,0.55)" }, "100%": { boxShadow: "0 0 0 18px rgba(255,170,247,0)" } },
        rise: { "0%": { opacity: "0", transform: "translateY(8px)" }, "100%": { opacity: "1", transform: "translateY(0)" } },
      },
      animation: {
        floaty: "floaty 3.5s ease-in-out infinite",
        shake: "shake 0.45s ease-in-out",
        "pulse-ring": "pulse-ring 1.6s cubic-bezier(0.4,0,0.6,1) infinite",
        rise: "rise 0.4s ease-out",
      },
    },
  },
  plugins: [],
};
export default config;
