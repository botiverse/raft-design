import { useCallback, useState } from "react";
import { ArrowDown, AtSign, X } from "lucide-react";
import {
  MessageListJumpControls,
  MessageListJumpPill,
  MessageListJumpPillDismiss,
  MessageListJumpPillGroup,
} from "@botiverse/raft-ui/wip";
import { UnreadConversation } from "../unread-conversation.fixtures.tsx";

export function MentionAboveContent() {
  const [at, setAt] = useState<"end" | "mention">("end");
  const [dismissed, setDismissed] = useState(false);
  const handleMention = useCallback(() => setAt("mention"), []);
  const handleBottom = useCallback(() => setAt("end"), []);
  const handleDismiss = useCallback(() => setDismissed(true), []);

  return (
    <UnreadConversation key={at} scrollTo={at} located={at === "mention" ? "u3" : undefined}>
      <MessageListJumpControls side="top" hidden={at !== "end" || dismissed}>
        <MessageListJumpPillGroup>
          <MessageListJumpPill onClick={handleMention}>
            <AtSign />
            Mentioned you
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
