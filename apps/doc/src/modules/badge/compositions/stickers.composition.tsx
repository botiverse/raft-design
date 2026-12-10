import { AtSign, MessageSquare } from "lucide-react";
import { Badge } from "@botiverse/raft-ui";

export function BadgeStickersComposition() {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Badge variant="accent" role="img" aria-label="3 unread">
        3
      </Badge>
      <Badge variant="accent" role="img" aria-label="99+ unread">
        99+
      </Badge>
      <Badge variant="you" role="img" aria-label="Mentions you">
        <AtSign aria-hidden />
      </Badge>
      <Badge variant="accent">Updated</Badge>
      <Badge variant="accent">Mentions you</Badge>
      <Badge variant="accent">
        <MessageSquare aria-hidden />5 · 2 new
      </Badge>
      <Badge.Experimental />
    </div>
  );
}
