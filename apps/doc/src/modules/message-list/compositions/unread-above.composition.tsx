import { useCallback, useState } from "react";
import { ArrowDown, ArrowUp, X } from "lucide-react";
import {
  MessageListJumpControls,
  MessageListJumpPill,
  MessageListJumpPillDismiss,
  MessageListJumpPillGroup,
} from "@botiverse/raft-ui/wip";
import { UnreadConversation } from "../unread-conversation.fixtures.tsx";

export function UnreadAboveContent() {
  const [at, setAt] = useState<"end" | "divider">("end");
  const [dismissed, setDismissed] = useState(false);
  const handleUnread = useCallback(() => setAt("divider"), []);
  const handleBottom = useCallback(() => setAt("end"), []);
  const handleDismiss = useCallback(() => setDismissed(true), []);

  return (
    <UnreadConversation key={at} scrollTo={at}>
      <MessageListJumpControls side="top" hidden={at !== "end" || dismissed}>
        <MessageListJumpPillGroup>
          <MessageListJumpPill onClick={handleUnread}>
            <ArrowUp />
            14 unread messages
          </MessageListJumpPill>
          <MessageListJumpPillDismiss aria-label="Dismiss" onClick={handleDismiss}>
            <X />
          </MessageListJumpPillDismiss>
        </MessageListJumpPillGroup>
      </MessageListJumpControls>
      <MessageListJumpControls hidden={at === "end"}>
        <MessageListJumpPill onClick={handleBottom}>
          <ArrowDown />
          Back to bottom
        </MessageListJumpPill>
      </MessageListJumpControls>
    </UnreadConversation>
  );
}
