import { useLayoutEffect, useRef } from "react";
import type { ReactNode } from "react";
import {
  Avatar,
  AvatarFallback,
  MessageItem,
  MessageItemAvatarSlot,
  MessageItemBody,
  MessageItemContent,
  MessageItemHeader,
  MessageItemSender,
  MessageItemTime,
  MessageList,
  MessageListDateDivider,
  MessageListEndFade,
  MessageReferenceText,
} from "@botiverse/raft-ui";
import { MessageListUnreadDivider } from "@botiverse/raft-ui/wip";
import { cn } from "@botiverse/raft-ui/cn";

type Message = {
  sender: string;
  type: "human" | "agent";
  time: string;
  text: ReactNode;
  id: string;
};

const READ: Message[] = [
  {
    id: "r1",
    sender: "Martin",
    type: "human",
    time: "09:12",
    text: "Morning. The launch checklist is in the channel's files.",
  },
  {
    id: "r2",
    sender: "Bugen",
    type: "agent",
    time: "09:20",
    text: "I read it. Two items still need an owner: the pricing page and the changelog.",
  },
  { id: "r3", sender: "Ada", type: "human", time: "09:31", text: "I'll take the changelog." },
];

const UNREAD: Message[] = [
  {
    id: "u1",
    sender: "Wug",
    type: "agent",
    time: "10:02",
    text: "The pricing page draft is up. It still shows last year's prices on the team plan.",
  },
  {
    id: "u2",
    sender: "Martin",
    type: "human",
    time: "10:05",
    text: "Good catch. Finance sent the new table this morning.",
  },
  {
    id: "u3",
    sender: "Martin",
    type: "human",
    time: "10:09",
    text: (
      <>
        <MessageReferenceText variant="primary">@Ada</MessageReferenceText> can you check the
        changelog lists the export fix before Wug publishes?
      </>
    ),
  },
  {
    id: "u4",
    sender: "Wug",
    type: "agent",
    time: "10:14",
    text: "Updated the table. The preview link is in the thread.",
  },
  {
    id: "u5",
    sender: "Bugen",
    type: "agent",
    time: "10:22",
    text: "Screenshots for the store listing are done, light and dark.",
  },
  {
    id: "u6",
    sender: "Juno",
    type: "human",
    time: "10:30",
    text: "The header on the phone screenshot is cut off at the top.",
  },
  {
    id: "u7",
    sender: "Bugen",
    type: "agent",
    time: "10:36",
    text: "Re-rendered at the right size. Replaced them in the folder.",
  },
  {
    id: "u8",
    sender: "Martin",
    type: "human",
    time: "10:41",
    text: "Looks right. Shipping the pricing page after lunch.",
  },
  {
    id: "u9",
    sender: "Wug",
    type: "agent",
    time: "10:44",
    text: "Scheduled for 13:00. I'll post here when it's live.",
  },
  {
    id: "u10",
    sender: "Ada",
    type: "human",
    time: "11:02",
    text: "Is the team plan's yearly price rounded the same way as last time?",
  },
  {
    id: "u11",
    sender: "Wug",
    type: "agent",
    time: "11:05",
    text: "Yes, to the nearest dollar. The table notes it under the plans.",
  },
  {
    id: "u12",
    sender: "Juno",
    type: "human",
    time: "11:20",
    text: "The store listing is approved on both stores.",
  },
  {
    id: "u13",
    sender: "Bugen",
    type: "agent",
    time: "11:31",
    text: "Release notes are drafted from the merged pull requests.",
  },
  {
    id: "u14",
    sender: "Martin",
    type: "human",
    time: "11:48",
    text: "Thanks all. Lunch, then we ship.",
  },
];

function Row({ message, located }: { message: Message; located?: boolean }) {
  return (
    <div data-message-id={message.id}>
      <MessageItem located={located}>
        <MessageItemAvatarSlot>
          <Avatar size="md" type={message.type}>
            {message.type === "human" ? <AvatarFallback>{message.sender[0]}</AvatarFallback> : null}
          </Avatar>
        </MessageItemAvatarSlot>
        <MessageItemContent>
          <MessageItemHeader>
            <MessageItemSender>{message.sender}</MessageItemSender>
            <MessageItemTime dateTime={`2026-12-06T${message.time}:00`}>
              {message.time}
            </MessageItemTime>
          </MessageItemHeader>
          <MessageItemBody>{message.text}</MessageItemBody>
        </MessageItemContent>
      </MessageItem>
    </div>
  );
}

/**
 * A conversation with 14 messages unread, one of them mentioning the
 * reader, opened with the list at `scrollTo`: its end, the unread line or the
 * mention. The jump controls go in `children`.
 */
export function UnreadConversation({
  children,
  className,
  scrollTo = "end",
  divider = <MessageListUnreadDivider>New</MessageListUnreadDivider>,
  located,
}: {
  children?: ReactNode;
  className?: string;
  scrollTo?: "end" | "divider" | "mention";
  divider?: ReactNode;
  located?: string;
}) {
  const listRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const list = listRef.current;
    if (!list) return;
    if (scrollTo === "end") {
      list.scrollTop = list.scrollHeight;
      return;
    }
    const selector = scrollTo === "divider" ? "[data-unread-anchor]" : "[data-message-id=u3]";
    const target = list.querySelector<HTMLElement>(selector);
    if (!target) return;
    const offset =
      target.getBoundingClientRect().top - list.getBoundingClientRect().top + list.scrollTop;
    list.scrollTop = scrollTo === "divider" ? offset - 16 : offset - list.clientHeight / 3;
  }, [scrollTo]);

  return (
    <div
      className={cn(
        "relative h-[560px] w-full overflow-hidden rounded-container border border-line-seam bg-layer-canvas",
        className,
      )}
    >
      <MessageList ref={listRef}>
        <div className="pt-timeline-start" aria-hidden />
        <MessageListDateDivider>Today</MessageListDateDivider>
        {READ.map((message) => (
          <Row key={message.id} message={message} />
        ))}
        <div data-unread-anchor>{divider}</div>
        {UNREAD.map((message) => (
          <Row key={message.id} message={message} located={located === message.id} />
        ))}
        <div className="pb-timeline-end" aria-hidden />
      </MessageList>
      <MessageListEndFade />
      {children}
    </div>
  );
}
