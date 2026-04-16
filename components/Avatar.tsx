"use client";

import type { AvatarConfig } from "@/lib/types";

type Props = { config: AvatarConfig; size?: number; glow?: boolean };

export function Avatar({ config, size = 48, glow = false }: Props) {
  const { hatColour, hatStyle, headColour, torsoColour, legsColour, accessory } = config;
  return (
    <svg viewBox="0 0 64 80" width={size} height={size * 1.25}
      className={glow ? "drop-shadow-[0_0_10px_rgba(255,170,247,0.55)]" : ""}
      aria-label="avatar">
      {hatStyle === "cap" && (<g><rect x="12" y="4" width="40" height="10" rx="2" fill={hatColour} /><rect x="12" y="13" width="40" height="3" rx="1" fill={hatColour} opacity="0.75" /></g>)}
      {hatStyle === "tophat" && (<g><rect x="18" y="0" width="28" height="16" fill={hatColour} /><rect x="10" y="14" width="44" height="3" fill={hatColour} /></g>)}
      <rect x="16" y="16" width="32" height="20" rx="4" fill={headColour} />
      <circle cx="26" cy="26" r="1.8" fill="#111" />
      <circle cx="38" cy="26" r="1.8" fill="#111" />
      <rect x="28" y="31" width="8" height="1.5" rx="0.75" fill="#111" opacity="0.75" />
      {accessory === "glasses" && (<g stroke="#111" strokeWidth="1" fill="none"><rect x="22" y="23" width="8" height="6" rx="1" /><rect x="34" y="23" width="8" height="6" rx="1" /><line x1="30" y1="26" x2="34" y2="26" /></g>)}
      {accessory === "headphones" && (<g fill={hatColour}><path d="M14 26 Q14 14 32 14 Q50 14 50 26" stroke={hatColour} strokeWidth="2" fill="none" /><rect x="11" y="24" width="5" height="8" rx="1" /><rect x="48" y="24" width="5" height="8" rx="1" /></g>)}
      <rect x="26" y="36" width="12" height="3" fill={headColour} opacity="0.85" />
      <rect x="12" y="39" width="40" height="22" rx="3" fill={torsoColour} />
      <circle cx="32" cy="50" r="3" fill={torsoColour} stroke="rgba(0,0,0,0.25)" strokeWidth="1" />
      <circle cx="32" cy="50" r="1.5" fill="rgba(255,255,255,0.12)" />
      <rect x="7" y="41" width="5" height="16" rx="2" fill={torsoColour} opacity="0.9" />
      <rect x="52" y="41" width="5" height="16" rx="2" fill={torsoColour} opacity="0.9" />
      <rect x="15" y="61" width="14" height="16" rx="2" fill={legsColour} />
      <rect x="35" y="61" width="14" height="16" rx="2" fill={legsColour} />
      <rect x="13" y="76" width="17" height="3" rx="1" fill={legsColour} opacity="0.75" />
      <rect x="34" y="76" width="17" height="3" rx="1" fill={legsColour} opacity="0.75" />
    </svg>
  );
}
