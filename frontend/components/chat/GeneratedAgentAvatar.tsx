"use client";

import { useId, useMemo } from "react";

const COLORS: Record<number, string> = {
  0: "#ef4444", 30: "#f97316", 55: "#eab308", 100: "#8ece34", 150: "#22c55e",
  185: "#06b6d4", 215: "#3b82f6", 245: "#5d67ee", 280: "#8b5cf6", 320: "#ec4899",
};
const AUTO = ["#ef4444", "#f97316", "#eab308", "#8ece34", "#22c55e", "#06b6d4", "#3b82f6", "#5d67ee", "#8b5cf6", "#ec4899"];

function hash(value: string) {
  let n = 0x811c9dc5;
  for (let i = 0; i < value.length; i++) { n ^= value.charCodeAt(i); n = Math.imul(n, 0x01000193); }
  return n >>> 0;
}

export function GeneratedAgentAvatar({ seed, hue, size = "md", label, mood = "idle", className }: {
  seed: string; hue: number | null; size?: "sm" | "md" | "lg"; label?: string; className?: string; mood?: "idle" | "working" | "waiting" | "failed" | "responded";
}) {
  const profile = useMemo(() => {
    const h = hash(seed || "agent");
    return {
      color: hue === null ? AUTO[h % AUTO.length] : (COLORS[hue] ?? AUTO[h % AUTO.length]),
      shape: h % 5,
      eyes: (h >>> 4) % 3,
      mouth: (h >>> 8) % 3,
      accent: AUTO[(h >>> 12) % AUTO.length],
    };
  }, [seed, hue]);
  const gradientId = `agent-avatar-${useId().replace(/:/g, "")}`;
  const px = size === "lg" ? 44 : size === "sm" ? 24 : 32;
  const shape = [
    <circle key="shape" cx="50" cy="50" r="42" />,
    <rect key="shape" x="9" y="9" width="82" height="82" rx="30" />,
    <path key="shape" d="M50 7 C74 7 94 28 91 55 C88 80 70 94 49 93 C25 92 8 74 9 49 C10 25 27 7 50 7Z" />,
    <path key="shape" d="M50 6 C73 6 94 27 94 50 C94 73 73 94 50 94 C27 94 6 73 6 50 C6 27 27 6 50 6Z" />,
    <path key="shape" d="M50 7 C67 7 78 16 85 31 L94 55 C98 72 82 93 60 94 L36 94 C15 91 3 73 7 53 L15 28 C22 14 34 7 50 7Z" />,
  ][profile.shape];
  const eyeY = 45;
  const eyes = mood === "waiting"
    ? <><circle cx="36" cy="43" r="5" fill="#172033"/><circle cx="64" cy="43" r="5" fill="#172033"/></>
    : mood === "failed"
      ? <><path d="M29 46 L43 42" stroke="#172033" strokeWidth="4" strokeLinecap="round"/><path d="M57 42 L71 46" stroke="#172033" strokeWidth="4" strokeLinecap="round"/></>
      : mood === "working"
        ? <><circle cx="36" cy="45" r="4.5" fill="#172033"/><circle cx="64" cy="45" r="4.5" fill="#172033"/><circle cx="38" cy="43" r="1.5" fill="white"/><circle cx="66" cy="43" r="1.5" fill="white"/></>
        : profile.eyes === 0
          ? <><circle cx="36" cy={eyeY} r="4.5" fill="#172033"/><circle cx="64" cy={eyeY} r="4.5" fill="#172033"/></>
          : profile.eyes === 1
            ? <><path d="M29 45 Q36 38 43 45" stroke="#172033" strokeWidth="4" strokeLinecap="round" fill="none"/><circle cx="64" cy={eyeY} r="4.5" fill="#172033"/></>
            : <><circle cx="36" cy={eyeY} r="5.5" fill="#172033"/><circle cx="64" cy={eyeY} r="5.5" fill="#172033"/><circle cx="38" cy="43" r="1.8" fill="white"/><circle cx="66" cy="43" r="1.8" fill="white"/></>;
  const mouth = mood === "failed"
    ? <path d="M39 70 Q50 58 61 70" stroke="#172033" strokeWidth="3.5" strokeLinecap="round" fill="none"/>
    : mood === "responded"
      ? <path d="M36 62 Q50 78 64 62" stroke="#172033" strokeWidth="3.5" strokeLinecap="round" fill="none"/>
      : mood === "waiting"
        ? <ellipse cx="50" cy="66" rx="4.5" ry="6" fill="#172033"/>
        : profile.mouth === 0
          ? <path d="M39 64 Q50 72 61 64" stroke="#172033" strokeWidth="3.5" strokeLinecap="round" fill="none"/>
          : profile.mouth === 1
            ? <path d="M40 65 Q50 61 60 65" stroke="#172033" strokeWidth="3.5" strokeLinecap="round" fill="none"/>
            : <ellipse cx="50" cy="66" rx="5" ry="6" fill="#172033"/>;
  return (
    <span role="img" aria-label={label ? `${label} avatar` : "Generated agent avatar"}
      className={`agent-avatar-generated inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full ${className ?? ""}`}
      data-mood={mood}
      style={{ width: px, height: px, background: "var(--bg-raised)" }}>
      <svg viewBox="0 0 100 100" width="100%" height="100%" aria-hidden="true">
        <defs><linearGradient id={gradientId} x1="0" y1="0" x2="1" y2="1"><stop stopColor={profile.color}/><stop offset="1" stopColor={profile.accent}/></linearGradient></defs>
        <g fill={`url(#${gradientId})`}>{shape}</g>
        <path d="M20 66 Q50 91 80 66" fill="white" opacity=".12"/>
        {eyes}
        {mouth}
        <circle cx="25" cy="59" r="5" fill="#fff" opacity=".18"/><circle cx="75" cy="59" r="5" fill="#fff" opacity=".18"/>
      </svg>
    </span>
  );
}
