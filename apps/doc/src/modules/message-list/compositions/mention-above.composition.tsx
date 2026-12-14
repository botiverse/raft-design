import { useCallback, useState } from "react";
import { ArrowDown, ArrowUp, AtSign, X } from "lucide-react";
import {
  MessageListJumpControls,
  MessageListJumpPill,
  MessageListJumpPillDismiss,
  MessageListJumpPillGroup,
} from "@botiverse/raft-ui/wip";
import { UnreadConversation } from "../unread-conversation.fixtures.tsx";

export function MentionAboveContent() {
  const [at, setAt] = useState<"end" | "mention" | "divider">("end");
  const [dismissed, setDismissed] = useState(false);
  const handleMention = useCallback(() => setAt("mention"), []);
  const handleUnread = useCallback(() => setAt("divider"), []);
  const handleBottom = useCallback(() => setAt("end"), []);
  const handleDismiss = useCallback(() => setDismissed(true), []);

  return (
    <UnreadConversation key={at} scrollTo={at} located={at === "mention" ? "u3" : undefined}>
      {/* Once the mention is reached, the line is still above: the top pill turns into the unread messages'. */}
      <MessageListJumpControls side="top" hidden={at === "divider" || dismissed}>
        <MessageListJumpPillGroup>
          {at === "end" ? (
            <MessageListJumpPill onClick={handleMention}>
              <AtSign />
              Mentioned you
            </MessageListJumpPill>
          ) : (
            <MessageListJumpPill onClick={handleUnread}>
              <ArrowUp />
              14 unread messages
            </MessageListJumpPill>
          )}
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
