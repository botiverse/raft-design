import { Hash } from "lucide-react";
import {
  helperText,
  Avatar,
  AvatarFallback,
  MessageActionCard,
  MessageActionCardActions,
  MessageActionCardActionsNote,
  MessageActionCardContent,
  MessageActionCardHeader,
  MessageActionCardHeaderIcon,
  MessageActionCardHeaderTitle,
  MessageActionCardProperties,
  MessageActionCardProperty,
  MessageActionCardPropertyLabel,
  MessageActionCardPropertyValue,
  MessageActionCardStatus,
  MessageItem,
  MessageItemAvatarSlot,
  MessageItemBody,
  MessageItemContent,
  MessageItemHeader,
  MessageItemMeta,
  MessageItemSender,
  MessageItemTime,
  MessageReferenceText,
  Popover,
  PopoverContent,
  PopoverTitle,
  PopoverTrigger,
  Text,
} from "@botiverse/raft-ui";
import { PopoverBody } from "@botiverse/raft-ui/wip";

/**
 * The card as seen by someone who can't act on it: one neutral word in the
 * header, and whom it waits on in the action row, where this reader has no
 * buttons. The name opens the person, as names do everywhere else.
 */
export function MessageActionCardWaitingOnSomeoneContent() {
  return (
    <MessageItem className="w-full max-w-3xl">
      <MessageItemAvatarSlot>
        <Avatar size="md" type="agent">
          <AvatarFallback>BU</AvatarFallback>
        </Avatar>
      </MessageItemAvatarSlot>
      <MessageItemContent>
        <MessageItemHeader>
          <MessageItemSender>Bugen</MessageItemSender>
          <MessageItemMeta>agent</MessageItemMeta>
          <MessageItemTime>10:58</MessageItemTime>
        </MessageItemHeader>
        <MessageItemBody className="grid gap-2">
          The launch review needs its own channel. I've filled it in; it needs Martin to create it.
          <MessageActionCard>
            <MessageActionCardHeader>
              <MessageActionCardHeaderIcon>
                <Hash />
              </MessageActionCardHeaderIcon>
              <MessageActionCardHeaderTitle>
                Create private channel #launch-review
              </MessageActionCardHeaderTitle>
              <MessageActionCardStatus variant="muted">Waiting</MessageActionCardStatus>
            </MessageActionCardHeader>
            <MessageActionCardContent>
              <MessageActionCardProperties>
                <MessageActionCardProperty>
                  <MessageActionCardPropertyLabel>Description</MessageActionCardPropertyLabel>
                  <MessageActionCardPropertyValue>
                    Final review before launch week
                  </MessageActionCardPropertyValue>
                </MessageActionCardProperty>
                <MessageActionCardProperty>
                  <MessageActionCardPropertyLabel>Humans</MessageActionCardPropertyLabel>
                  <MessageActionCardPropertyValue>Martin, Ada</MessageActionCardPropertyValue>
                </MessageActionCardProperty>
              </MessageActionCardProperties>
              <MessageActionCardActions>
                <MessageActionCardActionsNote>
                  {helperText(
                    <>
                      Waiting on{" "}
                      <Popover>
                        <PopoverTrigger
                          render={
                            <MessageReferenceText
                              variant="secondary"
                              render={<button type="button" />}
                            />
                          }
                        >
                          Martin
                        </PopoverTrigger>
                        <PopoverContent className="w-70">
                          <PopoverBody>
                            <PopoverTitle>Martin</PopoverTitle>
                            <Text.Sans size="small">Owner of #launch-week</Text.Sans>
                          </PopoverBody>
                        </PopoverContent>
                      </Popover>{" "}
                      to answer
                    </>,
                    { why: "audience", about: "request" },
                  )}
                </MessageActionCardActionsNote>
              </MessageActionCardActions>
            </MessageActionCardContent>
          </MessageActionCard>
        </MessageItemBody>
      </MessageItemContent>
    </MessageItem>
  );
}
