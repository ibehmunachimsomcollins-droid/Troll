"use client";

import { useId, useMemo } from "react";

const AUTO = [0, 30, 55, 100, 150, 185, 215, 245, 280, 320];
function customColorFromSeed(seed: string): string | null {
  return seed.match(/^(?:flat|plush):(#(?:[0-9a-fA-F]{6}):)/)?.[1]?.slice(0, 7).toLowerCase() ?? null;
}
function mixHex(hex: string, target: string, amount: number) {
  const from = hex.match(/[0-9a-f]{2}/gi)?.map((part) => parseInt(part, 16)) ?? [139, 92, 246];
  const to = target.match(/[0-9a-f]{2}/gi)?.map((part) => parseInt(part, 16)) ?? [255, 255, 255];
  return "#" + from.map((value, index) => Math.round(value * (1 - amount) + to[index] * amount).toString(16).padStart(2, "0")).join("");
}
function hash(value: string) {
  let n = 0x811c9dc5;
  for (let i = 0; i < value.length; i++) { n ^= value.charCodeAt(i); n = Math.imul(n, 0x01000193); }
  return n >>> 0;
}

export function GeneratedAgentAvatar({ seed, hue, color, size = "md", label, mood = "idle", className, style }: {
  seed: string; hue: number | null; color?: string | null; size?: "sm" | "md" | "lg"; label?: string; className?: string;
  mood?: "idle" | "working" | "waiting" | "failed" | "responded"; style?: "plush" | "flat";
}) {
  const exactColor = color !== undefined ? color : customColorFromSeed(seed);
  const profile = useMemo(() => {
    const cleanSeed = seed.replace(/^(plush|flat):/, "").replace(/^#[0-9a-fA-F]{6}:/, "") || "agent";
    const h = hash(cleanSeed);
    const resolvedHue = hue === null ? AUTO[h % AUTO.length] : ((hue % 360) + 360) % 360;
    const baseColor = exactColor ?? `hsl(${resolvedHue} 82% 57%)`;
    return {
      color: baseColor,
      shade: exactColor ? mixHex(exactColor, "#111827", .28) : `hsl(${resolvedHue} 76% 42%)`,
      highlight: exactColor ? mixHex(exactColor, "#ffffff", .38) : `hsl(${resolvedHue} 96% 76%)`,
      accent: `hsl(${(resolvedHue + 34) % 360} 82% 60%)`,
      shape: h % 7,
      eyes: (h >>> 4) % 4,
      mouth: (h >>> 8) % 4,
    };
  }, [seed, hue, exactColor]);
  const inferredStyle = style ?? (seed.startsWith("flat:") ? "flat" : "plush");
  const gradientId = `agent-avatar-${useId().replace(/:/g, "")}`;
  const filterId = `${gradientId}-shadow`;
  const px = size === "lg" ? 44 : size === "sm" ? 24 : 32;
  const shape = [
    <circle key="shape" cx="50" cy="50" r="42" />,
    <rect key="shape" x="9" y="9" width="82" height="82" rx="30" />,
    <path key="shape" d="M50 7 C74 7 94 28 91 55 C88 80 70 94 49 93 C25 92 8 74 9 49 C10 25 27 7 50 7Z" />,
    <path key="shape" d="M50 6 C73 6 94 27 94 50 C94 73 73 94 50 94 C27 94 6 73 6 50 C6 27 27 6 50 6Z" />,
    <path key="shape" d="M50 7 C67 7 78 16 85 31 L94 55 C98 72 82 93 60 94 L36 94 C15 91 3 73 7 53 L15 28 C22 14 34 7 50 7Z" />,
    <path key="shape" d="M50 5 C61 5 68 15 73 25 C87 25 96 39 92 53 C101 69 88 91 70 91 C60 101 40 101 30 91 C12 91 -1 73 8 56 C3 39 15 25 29 25 C34 15 40 5 50 5Z" />,
    <path key="shape" d="M50 6 L60 17 L78 13 L82 31 L96 43 L87 59 L91 78 L71 82 L58 96 L43 86 L24 91 L18 72 L4 58 L14 42 L10 23 L30 19Z" />,
  ][profile.shape];
  const eyes = mood === "waiting"
    ? <><circle cx="36" cy="43" r="5" fill="#172033"/><circle cx="64" cy="43" r="5" fill="#172033"/></>
    : mood === "failed"
      ? <><path d="M29 46 L43 42" stroke="#172033" strokeWidth="4" strokeLinecap="round"/><path d="M57 42 L71 46" stroke="#172033" strokeWidth="4" strokeLinecap="round"/></>
      : mood === "working"
        ? <><circle cx="36" cy="45" r="4.5" fill="#172033"/><circle cx="64" cy="45" r="4.5" fill="#172033"/><circle cx="38" cy="43" r="1.5" fill="white"/><circle cx="66" cy="43" r="1.5" fill="white"/></>
        : profile.eyes === 0
          ? <><ellipse cx="36" cy="45" rx="4.5" ry="6" fill="#172033"/><ellipse cx="64" cy="45" rx="4.5" ry="6" fill="#172033"/></>
          : profile.eyes === 1
            ? <><path d="M29 45 Q36 38 43 45" stroke="#172033" strokeWidth="4" strokeLinecap="round" fill="none"/><circle cx="64" cy="45" r="4.5" fill="#172033"/></>
            : profile.eyes === 2
              ? <><circle cx="36" cy="45" r="5.5" fill="#172033"/><circle cx="64" cy="45" r="5.5" fill="#172033"/><circle cx="38" cy="43" r="1.8" fill="white"/><circle cx="66" cy="43" r="1.8" fill="white"/></>
              : <><path d="M29 44 Q36 51 43 44" stroke="#172033" strokeWidth="4" strokeLinecap="round" fill="none"/><path d="M57 44 Q64 51 71 44" stroke="#172033" strokeWidth="4" strokeLinecap="round" fill="none"/></>;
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
            : profile.mouth === 2
              ? <ellipse cx="50" cy="66" rx="5" ry="6" fill="#172033"/>
              : <path d="M40 64 Q50 76 60 64" stroke="#172033" strokeWidth="4" strokeLinecap="round" fill="none"/>;
  return (
    <span role="img" aria-label={label ? `${label} avatar` : "Generated agent avatar"}
      className={`agent-avatar-generated inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full ${className ?? ""}`}
      data-mood={mood} data-style={inferredStyle}
      style={{ width: px, height: px, background: "var(--bg-raised)" }}>
      <svg viewBox="0 0 100 100" width="100%" height="100%" aria-hidden="true">
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="0.85" y2="1">
            <stop offset="0" stopColor={profile.highlight}/><stop offset=".42" stopColor={profile.color}/><stop offset="1" stopColor={profile.shade}/>
          </linearGradient>
          <radialGradient id={`${gradientId}-glow`} cx="30%" cy="20%" r="80%">
            <stop offset="0" stopColor="white" stopOpacity=".58"/><stop offset=".48" stopColor="white" stopOpacity=".08"/><stop offset="1" stopColor="#111827" stopOpacity=".18"/>
          </radialGradient>
          <filter id={filterId} x="-30%" y="-30%" width="160%" height="170%">
            <feDropShadow dx="0" dy="4" stdDeviation="4" floodColor="#000" floodOpacity=".22"/>
          </filter>
        </defs>
        <g className="agent-avatar-body" filter={inferredStyle === "plush" ? `url(#${filterId})` : undefined}>
          <g fill={inferredStyle === "plush" ? `url(#${gradientId})` : profile.color}>{shape}</g>
          {inferredStyle === "plush" && <g>
            <path d="M20 66 Q50 91 80 66" fill="white" opacity=".12"/>
            <path d="M22 30 Q36 10 55 15" stroke="white" strokeWidth="4" strokeLinecap="round" opacity=".25" fill="none"/>
            <path d="M19 52 Q16 66 28 77" stroke="white" strokeWidth="2" strokeLinecap="round" opacity=".13" fill="none"/>
            <path d="M75 35 Q88 49 79 65" stroke={profile.shade} strokeWidth="3" strokeLinecap="round" opacity=".22" fill="none"/>
            <ellipse cx="50" cy="51" rx="39" ry="39" fill={`url(#${gradientId}-glow)`}/>
          </g>}
        </g>
        <g className="agent-avatar-eyes">{eyes}</g>
        {mouth}
        {inferredStyle === "plush" && <g fill="#fff" opacity=".18"><circle cx="25" cy="59" r="5"/><circle cx="75" cy="59" r="5"/></g>}
      </svg>
    </span>
  );
}
