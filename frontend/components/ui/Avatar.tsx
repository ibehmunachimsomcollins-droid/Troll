import { MessageSquare } from "lucide-react";
import { cn } from "@/lib/cn";
import { GeneratedAgentAvatar } from "@/components/chat/GeneratedAgentAvatar";

const SIZES = { sm: "size-6", md: "size-8", lg: "size-11" } as const;
const ICONS = { sm: 12, md: 16, lg: 22 } as const;

// Agent avatars use a stable generated character; plain chats keep the neutral glyph.
export function Avatar({
  agentId,
  name,
  size = "md",
  className,
  seed,
  hue,
  mood = "idle",
}: {
  agentId: number | null;
  name?: string | null;
  size?: keyof typeof SIZES;
  className?: string;
  seed?: string;
  hue?: number | null;
  mood?: "idle" | "working" | "waiting" | "failed" | "responded";
}) {
  if (agentId === null) {
    return (
      <span aria-hidden="true" className={cn("inline-flex shrink-0 items-center justify-center rounded-full bg-inset text-muted", SIZES[size], className)}>
        <MessageSquare size={ICONS[size]} />
      </span>
    );
  }
  return (
    <GeneratedAgentAvatar
      seed={seed || `agent:${agentId}`}
      hue={hue ?? null}
      size={size}
      label={name ?? "Agent"}
      className={className}
      mood={mood}
    />
  );
}
