"use client";

import { useMemo, useState } from "react";
import { Check, Shuffle, Sparkles } from "lucide-react";
import { api, type Agent } from "@/lib/api";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";
import { GeneratedAgentAvatar } from "./GeneratedAgentAvatar";

const HUES = [
  { value: null, label: "Auto", color: "conic-gradient(#ef4444,#f97316,#eab308,#8ece34,#22c55e,#06b6d4,#3b82f6,#5d67ee,#8b5cf6,#ec4899,#ef4444)" },
  { value: 0, label: "Red", color: "#ef4444" }, { value: 30, label: "Orange", color: "#f97316" },
  { value: 55, label: "Yellow", color: "#eab308" }, { value: 100, label: "Lime", color: "#8ece34" }, { value: 150, label: "Green", color: "#22c55e" },
  { value: 185, label: "Cyan", color: "#06b6d4" }, { value: 215, label: "Blue", color: "#3b82f6" },
  { value: 245, label: "Indigo", color: "#5d67ee" }, { value: 280, label: "Violet", color: "#8b5cf6" }, { value: 320, label: "Magenta", color: "#ec4899" },
] as const;

type AvatarStyle = "plush" | "flat";
function unpackAvatarKey(value: string | undefined, fallback: string): { seed: string; style: AvatarStyle; color: string | null } {
  let style: AvatarStyle = "plush";
  let rest = value || fallback;
  if (rest.startsWith("flat:")) { style = "flat"; rest = rest.slice(5); }
  else if (rest.startsWith("plush:")) { style = "plush"; rest = rest.slice(6); }
  const match = rest.match(/^(#[0-9a-fA-F]{6}):([\\s\\S]+)$/);
  const color = match ? match[1].toLowerCase() : null;
  const seed = match ? match[2] : rest;
  return { seed: seed || fallback, style, color };
}
function packAvatarKey(seed: string, style: AvatarStyle, color: string | null) {
  const prefix = style === "flat" ? "flat:" : color ? "plush:" : "";
  return color ? `${prefix}${color}:${seed}` : `${prefix}${seed}`;
}
function candidates(seed: string) {
  return Array.from({ length: 8 }, (_, i) => `${seed}:variant:${i + 1}`);
}
function hueHex(hue: number | null, seed: string) {
  if (hue === null) {
    let hash = 0; for (const char of seed) hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
    return `hsl(${[0, 30, 55, 100, 150, 185, 215, 245, 280, 320][hash % 10]} 82% 57%)`;
  }
  return `hsl(${hue} 82% 57%)`;
}
function hueFromHex(hex: string): number {
  const raw = hex.replace("#", "");
  const r = parseInt(raw.slice(0, 2), 16) / 255;
  const g = parseInt(raw.slice(2, 4), 16) / 255;
  const b = parseInt(raw.slice(4, 6), 16) / 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b), delta = max - min;
  if (delta === 0) return 0;
  let h = max === r ? ((g - b) / delta) % 6 : max === g ? (b - r) / delta + 2 : (r - g) / delta + 4;
  return Math.round((h * 60 + 360) % 360);
}
function hueToHex(hue: number | null, seed: string): string {
  let h = hue;
  if (h === null) {
    let hash = 0; for (const char of seed) hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
    h = [0, 30, 55, 100, 150, 185, 215, 245, 280, 320][hash % 10];
  }
  const s = 0.82, l = 0.57, c = (1 - Math.abs(2 * l - 1)) * s;
  const x = c * (1 - Math.abs((h / 60) % 2 - 1)), m = l - c / 2;
  const [r, g, b] = h < 60 ? [c, x, 0] : h < 120 ? [x, c, 0] : h < 180 ? [0, c, x] : h < 240 ? [0, x, c] : h < 300 ? [x, 0, c] : [c, 0, x];
  return "#" + [r, g, b].map((v) => Math.round((v + m) * 255).toString(16).padStart(2, "0")).join("");
}

function ColourControl({ hue, color, seed, disabled, onChange }: {
  hue: number | null; color: string | null; seed: string; disabled: boolean;
  onChange: (value: number | null, color: string | null) => void;
}) {
  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs font-medium text-ink">Colour</p>
        <label className="relative inline-flex size-10 cursor-pointer items-center justify-center rounded-full border-2 border-line shadow-sm"
          style={{ background: "conic-gradient(#ef4444,#f97316,#eab308,#84cc16,#22c55e,#06b6d4,#3b82f6,#6366f1,#8b5cf6,#d946ef,#ef4444)" }}>
          <span className="size-5 rounded-full border-2 border-white shadow" style={{ background: color ?? hueHex(hue, seed) }} />
          <input aria-label="Choose any avatar colour" type="color" disabled={disabled}
            value={color ?? hueToHex(hue, seed)}
            onChange={(event) => onChange(hueFromHex(event.target.value), event.target.value.toLowerCase())}
            className="absolute inset-0 size-full cursor-pointer opacity-0" />
        </label>
      </div>
      <div className="flex flex-wrap items-center gap-2" role="radiogroup" aria-label="Avatar colour presets">
        {HUES.map((option) => <button key={option.label} type="button" disabled={disabled} role="radio"
          aria-checked={hue === option.value} aria-label={option.label} title={option.label}
          onClick={() => onChange(option.value, option.value === null ? null : option.color)}
          className={`size-7 rounded-full border-2 transition-transform ${hue === option.value ? "border-ink ring-2 ring-accent/40 scale-110" : "border-line hover:scale-105"}`}
          style={{ background: option.color }} />)}
      </div>
      <p className="text-[11px] text-muted">Pick from the colour wheel or use a preset. Every hue from 0° to 359° is supported.</p>
    </div>
  );
}

export function AgentAppearancePicker({ agent, onChanged }: { agent: Agent; onChanged: () => void }) {
  const toast = useToast();
  const initial = unpackAvatarKey(agent.avatar_key, `agent:${agent.id}`);
  const [seed, setSeed] = useState(initial.seed);
  const [style, setStyle] = useState<AvatarStyle>(initial.style);
  const [hue, setHue] = useState<number | null>(agent.avatar_hue ?? null);
  const [color, setColor] = useState<string | null>(initial.color);
  const [busy, setBusy] = useState(false);
  const [batch, setBatch] = useState(0);
  const choices = useMemo(() => [seed, ...candidates(`${agent.id}:${batch}`).filter((candidate) => candidate !== seed)], [agent.id, batch, seed]);
  const save = async (nextSeed = seed, nextHue = hue, nextStyle = style, nextColor = color) => {
    setBusy(true);
    try {
      await api.updateAgent(agent.id, { name: agent.name, avatar_key: packAvatarKey(nextSeed, nextStyle, nextColor), avatar_hue: nextHue });
      setSeed(nextSeed); setHue(nextHue); setStyle(nextStyle); setColor(nextColor); onChanged();
      toast("Avatar appearance saved", "success");
    } catch (error) {
      toast(error instanceof Error ? error.message : "Could not save avatar appearance.", "danger");
    } finally { setBusy(false); }
  };
  return (
    <section aria-labelledby="generated-avatar-heading" className="space-y-3 border-t border-line/70 pt-3">
      <div className="flex items-center justify-between gap-2">
        <div><h4 id="generated-avatar-heading" className="text-sm font-semibold text-ink">Agent appearance</h4>
          <p className="text-xs text-muted">Give each agent its own animated character and colour.</p></div>
        <Button size="sm" variant="ghost" onClick={() => setBatch((n) => n + 1)} disabled={busy}><Shuffle size={14}/> Shuffle</Button>
      </div>
      <div className="flex gap-2 rounded-xl bg-inset p-1" role="group" aria-label="Character style">
        {(["plush", "flat"] as const).map((option) => <button key={option} type="button" disabled={busy}
          aria-pressed={style === option} onClick={() => void save(seed, hue, option, color)}
          className={`flex-1 rounded-lg px-3 py-2 text-xs font-medium capitalize transition ${style === option ? "bg-raised text-ink shadow-sm" : "text-muted hover:text-ink"}`}>
          {option === "plush" ? "Plush · 3D" : "Flat · 2D"}
        </button>)}
      </div>
      <div className="grid grid-cols-4 gap-2 sm:grid-cols-8">
        {choices.map((choice, index) => <button key={choice} type="button" disabled={busy} aria-label={`Choose avatar face ${index + 1}`}
          aria-pressed={seed === choice} onClick={() => void save(choice, hue)}
          className={`relative flex aspect-square items-center justify-center rounded-xl border transition-colors ${seed === choice ? "border-accent bg-accent/10 ring-1 ring-accent" : "border-line bg-raised hover:border-accent/50"}`}>
          <GeneratedAgentAvatar seed={choice} hue={hue} color={color} size="lg" style={style}/>
          {seed === choice && <Check size={12} className="absolute text-accent"/>}
        </button>)}
      </div>
      <ColourControl hue={hue} color={color} seed={seed} disabled={busy} onChange={(value, nextColor) => void save(seed, value, style, nextColor)}/>
      <p className="flex items-center gap-1 text-[11px] text-muted"><Sparkles size={12}/> The character blinks and moves gently while idle.</p>
    </section>
  );
}

export function AgentAppearanceDraftPicker({ seed, hue, disabled, onSeedChange, onHueChange }: {
  seed: string; hue: number | null; disabled: boolean;
  onSeedChange: (seed: string) => void; onHueChange: (hue: number | null) => void;
}) {
  const [batch, setBatch] = useState(0);
  const identity = unpackAvatarKey(seed, "agent:new");
  const choices = useMemo(() => [identity.seed, ...candidates(`draft:${batch}`).filter((candidate) => candidate !== identity.seed)], [identity.seed, batch]);
  const changeStyle = (next: AvatarStyle) => onSeedChange(packAvatarKey(identity.seed, next, identity.color));
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs font-medium text-ink">Character</p>
        <Button size="sm" variant="ghost" disabled={disabled} onClick={() => setBatch((n) => n + 1)}><Shuffle size={14}/> Shuffle</Button>
      </div>
      <div className="flex gap-2 rounded-xl bg-inset p-1" role="group" aria-label="Character style">
        {(["plush", "flat"] as const).map((option) => <button key={option} type="button" disabled={disabled}
          aria-pressed={identity.style === option} onClick={() => changeStyle(option)}
          className={`flex-1 rounded-lg px-3 py-2 text-xs font-medium capitalize ${identity.style === option ? "bg-raised text-ink shadow-sm" : "text-muted"}`}>
          {option === "plush" ? "Plush · 3D" : "Flat · 2D"}
        </button>)}
      </div>
      <div className="grid grid-cols-4 gap-2 sm:grid-cols-8">
        {choices.map((choice, index) => (
          <button key={choice} type="button" disabled={disabled} aria-label={`Choose character ${index + 1}`}
            aria-pressed={identity.seed === choice} onClick={() => onSeedChange(packAvatarKey(choice, identity.style, identity.color))}
            className={`relative flex aspect-square items-center justify-center rounded-xl border transition-colors ${identity.seed === choice ? "border-accent bg-accent/10 ring-1 ring-accent" : "border-line bg-raised hover:border-accent/50"}`}>
            <GeneratedAgentAvatar seed={choice} hue={hue} color={identity.color} size="lg" style={identity.style}/>
            {identity.seed === choice && <Check size={12} className="absolute text-accent"/>}
          </button>
        ))}
      </div>
      <ColourControl hue={hue} color={identity.color} seed={identity.seed} disabled={disabled} onChange={(value, nextColor) => {
        onHueChange(value);
        onSeedChange(packAvatarKey(identity.seed, identity.style, nextColor));
      }}/>
    </div>
  );
}
