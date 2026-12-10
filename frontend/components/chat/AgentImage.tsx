"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { GeneratedAgentAvatar } from "./GeneratedAgentAvatar";

// An agent's picture: its generated image when it has one, else a generated character avatar.
// `tick` changes when the picture is set or removed, so it is fetched again.
export function AgentImage({ agentId, name, size = "md", tick = 0, seed, hue, mood = "idle" }: { agentId: number; name: string; size?: "sm" | "md" | "lg"; tick?: string | number; seed?: string; hue?: number | null; mood?: "idle" | "working" | "waiting" | "failed" | "responded" }) {
  const requestKey = `${agentId}:${String(tick)}`;
  const [image, setImage] = useState<{ key: string; src: string } | null>(null);
  useEffect(() => {
    let live = true;
    let url: string | null = null;
    api.agentAvatarUrl(agentId).then(
      (u) => {
        if (live) { url = u; setImage({ key: requestKey, src: u }); } else URL.revokeObjectURL(u);
      },
      () => { if (live) setImage(null); },
    );
    return () => {
      live = false;
      if (url) URL.revokeObjectURL(url);
    };
  }, [agentId, tick, requestKey]);
  const src = image?.key === requestKey ? image.src : null;
  if (!src) return <GeneratedAgentAvatar seed={seed || `agent:${agentId}`} hue={hue ?? null} size={size} label={name} mood={mood} />;
  const px = size === "lg" ? "size-11" : size === "sm" ? "size-6" : "size-8";
  // eslint-disable-next-line @next/next/no-img-element
  return <span className="agent-avatar-generated inline-flex shrink-0 overflow-hidden rounded-full" data-mood={mood}><img src={src} alt="" aria-hidden="true" className={`${px} shrink-0 rounded-full object-cover`} /></span>;
}
