import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import type { SlotElementProps } from "../../lib/data-attributes";
import { Badge } from "../badge/index";
import { messageList } from "./message-list.recipe";

export type MessageListDateDividerProps = useRender.ComponentProps<"div">;

export function MessageListDateDivider({
  children,
  className,
  render,
  ...props
}: MessageListDateDividerProps) {
  const { dateDividerRoot, dateDividerRule, dateDividerChip } = messageList();
  const defaultProps: SlotElementProps<"div"> = {
    "data-slot": "message-list-date-divider",
    className: dateDividerRoot({ className }),
    children: (
      <>
        <div aria-hidden className={dateDividerRule()} />
        <span className={dateDividerChip()}>{children}</span>
        <div aria-hidden className={dateDividerRule()} />
      </>
    ),
  };

  return useRender({
    defaultTagName: "div",
    render,
    props: mergeProps<"div">(defaultProps, props),
  });
}

export type MessageListNoticeProps = useRender.ComponentProps<"div"> & {
  tone?: "faint" | "muted";
};

export function MessageListNotice({
  className,
  render,
  tone = "faint",
  ...props
}: MessageListNoticeProps) {
  const { notice } = messageList({ tone });
  const defaultProps: SlotElementProps<"div"> = {
    "data-slot": "message-list-notice",
    className: notice({ className }),
  };

  return useRender({
    defaultTagName: "div",
    render,
    props: mergeProps<"div">(defaultProps, props),
  });
}

export type MessageListHistoryLimitedProps = useRender.ComponentProps<"span">;

export function MessageListHistoryLimited({
  className,
  render,
  ...props
}: MessageListHistoryLimitedProps) {
  const { historyLimited } = messageList();
  const defaultProps: SlotElementProps<"span"> = {
    "data-slot": "message-list-history-limited",
    className: historyLimited({ className }),
  };

  return useRender({
    defaultTagName: "span",
    render,
    props: mergeProps<"span">(defaultProps, props),
  });
}

export type MessageListEndFadeProps = useRender.ComponentProps<"div">;

// Raft Design System › MessageList › End fade: the list's bottom edge, where
// messages scroll under the composer, fades instead of cutting them
// (design/foundations/spacing.md#timeline-rhythm).
export function MessageListEndFade({ className, render, ...props }: MessageListEndFadeProps) {
  const { endFade } = messageList();
  const defaultProps: SlotElementProps<"div"> = {
    "data-slot": "message-list-end-fade",
    "aria-hidden": true,
    className: endFade({ className }),
  };

  return useRender({
    defaultTagName: "div",
    render,
    props: mergeProps<"div">(defaultProps, props),
  });
}

export type MessageListUnreadDividerProps = useRender.ComponentProps<"div">;

// Raft Design System › MessageList › Unread line: above the first message that
// was unread when the person came in. A pink rule and, at its end, the label as
// a pink sticker ("New"). It stays for the visit, while the conversation is
// already read, so the reader can find where they left off.
export function MessageListUnreadDivider({
  children,
  className,
  render,
  ...props
}: MessageListUnreadDividerProps) {
  const { unreadDividerRoot, unreadDividerRule } = messageList();
  const defaultProps: SlotElementProps<"div"> = {
    "data-slot": "message-list-unread-divider",
    className: unreadDividerRoot({ className }),
    children: (
      <>
        <div aria-hidden className={unreadDividerRule()} />
        <Badge variant="accent">{children}</Badge>
      </>
    ),
  };

  return useRender({
    defaultTagName: "div",
    render,
    props: mergeProps<"div">(defaultProps, props),
  });
}
