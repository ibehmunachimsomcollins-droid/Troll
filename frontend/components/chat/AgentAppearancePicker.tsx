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

function candidates(seed: string) {
  return Array.from({ length: 8 }, (_, i) => `${seed}:variant:${i + 1}`);
}

export function AgentAppearancePicker({ agent, onChanged }: { agent: Agent; onChanged: () => void }) {
  const toast = useToast();
  const [seed, setSeed] = useState(agent.avatar_key || `agent:${agent.id}`);
  const [hue, setHue] = useState<number | null>(agent.avatar_hue ?? null);
  const [busy, setBusy] = useState(false);
  const [batch, setBatch] = useState(0);
  const choices = useMemo(() => [seed, ...candidates(`${agent.id}:${batch}`).filter((candidate) => candidate !== seed)], [agent.id, batch, seed]);
  const save = async (nextSeed = seed, nextHue = hue) => {
    setBusy(true);
    try {
      await api.updateAgent(agent.id, { name: agent.name, avatar_key: nextSeed, avatar_hue: nextHue });
      setSeed(nextSeed); setHue(nextHue); onChanged();
      toast("Avatar appearance saved", "success");
    } catch (error) {
      toast(error instanceof Error ? error.message : "Could not save avatar appearance.", "danger");
    } finally { setBusy(false); }
  };
  return (
    <section aria-labelledby="generated-avatar-heading" className="space-y-3 border-t border-line/70 pt-3">
      <div className="flex items-center justify-between gap-2">
        <div><h4 id="generated-avatar-heading" className="text-sm font-semibold text-ink">Generated character</h4>
          <p className="text-xs text-muted">Choose a face and colour. Your selection is saved to this agent.</p></div>
        <Button size="sm" variant="ghost" onClick={() => setBatch((n) => n + 1)} disabled={busy}><Shuffle size={14}/> Shuffle</Button>
      </div>
      <div className="grid grid-cols-4 gap-2 sm:grid-cols-8">
        {choices.map((choice) => <button key={choice} type="button" disabled={busy} aria-label={`Choose avatar face ${choices.indexOf(choice) + 1}`}
          aria-pressed={seed === choice} onClick={() => void save(choice, hue)}
          className={`relative flex aspect-square items-center justify-center rounded-xl border transition-colors ${seed === choice ? "border-accent bg-accent/10 ring-1 ring-accent" : "border-line bg-raised hover:border-accent/50"}`}>
          <GeneratedAgentAvatar seed={choice} hue={hue} size="lg"/>
          {seed === choice && <Check size={12} className="absolute text-accent"/>}
        </button>)}
      </div>
      <div className="flex flex-wrap items-center gap-2" role="radiogroup" aria-label="Avatar colour">
        {HUES.map((option) => <button key={option.label} type="button" disabled={busy} role="radio"
          aria-checked={hue === option.value} aria-label={option.label} title={option.label}
          onClick={() => void save(seed, option.value)}
          className={`size-7 rounded-full border-2 ${hue === option.value ? "border-ink ring-2 ring-accent/40" : "border-line"}`}
          style={{ background: option.color }}/>)}
      </div>
      <p className="flex items-center gap-1 text-[11px] text-muted"><Sparkles size={12}/> Custom generated artwork can also be created below.</p>
    </section>
  );
}

 
export function AgentAppearanceDraftPicker({ seed, hue, disabled, onSeedChange, onHueChange }: {
  seed: string;
  hue: number | null;
  disabled: boolean;
  onSeedChange: (seed: string) => void;
  onHueChange: (hue: number | null) => void;
}) {
  const [batch, setBatch] = useState(0);
  const choices = useMemo(() => [seed, ...candidates(`draft:${batch}`).filter((candidate) => candidate !== seed)], [seed, batch]);
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs font-medium text-ink">Character</p>
        <Button size="sm" variant="ghost" disabled={disabled} onClick={() => setBatch((n) => n + 1)}><Shuffle size={14}/> Shuffle</Button>
      </div>
      <div className="grid grid-cols-4 gap-2 sm:grid-cols-8">
        {choices.map((choice, index) => (
          <button key={choice} type="button" disabled={disabled} aria-label={`Choose character ${index + 1}`}
            aria-pressed={seed === choice} onClick={() => onSeedChange(choice)}
            className={`relative flex aspect-square items-center justify-center rounded-xl border transition-colors ${seed === choice ? "border-accent bg-accent/10 ring-1 ring-accent" : "border-line bg-raised hover:border-accent/50"}`}>
            <GeneratedAgentAvatar seed={choice} hue={hue} size="lg"/>
            {seed === choice && <Check size={12} className="absolute text-accent"/>}
          </button>
        ))}
      </div>
      <p className="text-xs font-medium text-ink">Colour</p>
      <div className="flex flex-wrap items-center gap-2" role="radiogroup" aria-label="Avatar colour">
        {HUES.map((option) => (
          <button key={option.label} type="button" disabled={disabled} role="radio" aria-checked={hue === option.value}
            aria-label={option.label} title={option.label} onClick={() => onHueChange(option.value)}
            className={`size-7 rounded-full border-2 ${hue === option.value ? "border-ink ring-2 ring-accent/40" : "border-line"}`}
            style={{ background: option.color }}/>
        ))}
      </div>
    </div>
  );
}
