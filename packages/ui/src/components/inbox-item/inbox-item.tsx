import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import {
  cloneElement,
  createContext,
  isValidElement,
  useContext,
  useLayoutEffect,
  useState,
} from "react";
import type { ReactNode, MouseEvent as ReactMouseEvent } from "react";

import { cn } from "../../lib/cn";
import type { SlotElementProps } from "../../lib/data-attributes";
import { TaskStatusBadge } from "../tasks/task-status-badge";
import type { TaskStatusBadgeProps } from "../tasks/task-status-badge";
import { TaskStatusIcon } from "../tasks/task-status-icon";
import type { TaskStatusId } from "../tasks/task-status.recipe";
import { Tooltip, TooltipContent, TooltipTrigger } from "../tooltip/tooltip";
import { inboxItem } from "./inbox-item.recipe";
import { useInboxItemStatusRoom } from "./inbox-item-status-room";

const InboxItemDisabledContext = createContext(false);
const InboxItemDensityContext = createContext<InboxItemDensity | undefined>(undefined);
const InboxItemHeadingContext = createContext(false);
const InboxItemLineContext = createContext(false);

/** The content lets the pointer through to the trigger; a part that takes it hands its click on. */
function openItemFrom(event: ReactMouseEvent<HTMLElement>) {
  if (event.defaultPrevented) return;
  const trigger = event.currentTarget
    .closest("[data-slot=inbox-item]")
    ?.querySelector<HTMLElement>("[data-slot=inbox-item-open]");
  if (!trigger) return;
  trigger.dispatchEvent(
    new MouseEvent("click", {
      bubbles: true,
      cancelable: true,
      detail: event.detail,
      altKey: event.altKey,
      ctrlKey: event.ctrlKey,
      metaKey: event.metaKey,
      shiftKey: event.shiftKey,
    }),
  );
}

/**
 * `compact`: one line for the title and one for the excerpt, the leading
 * visual's top on the title's line, and the trailing column set on the same
 * two 20px lines (a conversation list). With `InboxItemLine` in place of the
 * column both lines run the full width: the time at the end of the heading,
 * the marks at the end of the line; on a phone, and from md up in a list
 * narrower than 380px, the excerpt takes up to two lines, the second running
 * the full width. Leave it unset for the default two-line rows.
 */
export type InboxItemDensity = "compact";

export type InboxItemProps = useRender.ComponentProps<"div"> & {
  active?: boolean;
  density?: InboxItemDensity;
  disabled?: boolean;
};
export function InboxItem({
  active = false,
  className,
  density,
  disabled = false,
  render,
  ...props
}: InboxItemProps) {
  const { item } = inboxItem({ density });
  const defaultProps: SlotElementProps<"div"> = {
    "aria-disabled": disabled || undefined,
    "data-active": active ? "true" : undefined,
    "data-density": density,
    "data-disabled": disabled ? "true" : undefined,
    "data-slot": "inbox-item",
    className: item({ className: `group/inbox-item ${className ?? ""}`.trim() }),
  };
  const element = useRender({
    defaultTagName: "div",
    render,
    props: mergeProps<"div">(defaultProps, props),
  });
  return (
    <InboxItemDisabledContext.Provider value={disabled}>
      <InboxItemDensityContext.Provider value={density}>{element}</InboxItemDensityContext.Provider>
    </InboxItemDisabledContext.Provider>
  );
}

export type InboxItemTriggerProps = Omit<useRender.ComponentProps<"button">, "type">;

export function InboxItemTrigger({ className, onClick, render, ...props }: InboxItemTriggerProps) {
  const disabled = useContext(InboxItemDisabledContext);
  const { itemTrigger } = inboxItem();
  const defaultProps: SlotElementProps<"button"> = {
    type: render ? undefined : "button",
    "aria-disabled": disabled || undefined,
    "data-disabled": disabled ? "true" : undefined,
    "data-slot": "inbox-item-open",
    disabled: render ? undefined : disabled,
    tabIndex: disabled && render ? -1 : undefined,
    className: itemTrigger({ className }),
    onClick: (event) => {
      if (disabled) {
        event.preventDefault();
        event.stopPropagation();
        return;
      }
      onClick?.(event);
    },
  };
  return useRender({
    defaultTagName: "button",
    render,
    props: mergeProps<"button">(defaultProps, props),
  });
}

/**
 * A leading visual before the content: a 36px avatar, a channel tile. The
 * divider between rows starts after it.
 */
export type InboxItemLeadingProps = useRender.ComponentProps<"div">;
export function InboxItemLeading({ className, render, ...props }: InboxItemLeadingProps) {
  const { itemLeading } = inboxItem();
  const defaultProps: SlotElementProps<"div"> = {
    "data-slot": "inbox-item-leading",
    className: itemLeading({ className }),
  };
  return useRender({
    defaultTagName: "div",
    render,
    props: mergeProps<"div">(defaultProps, props),
  });
}

export type InboxItemSelectionProps = useRender.ComponentProps<"div">;
export function InboxItemSelection({ className, render, ...props }: InboxItemSelectionProps) {
  const { itemSelection } = inboxItem();
  const defaultProps: SlotElementProps<"div"> = {
    "data-slot": "inbox-item-selection",
    className: itemSelection({ className }),
  };
  return useRender({
    defaultTagName: "div",
    render,
    props: mergeProps<"div">(defaultProps, props),
  });
}

export type InboxItemContentProps = useRender.ComponentProps<"div">;
export function InboxItemContent({ className, render, ...props }: InboxItemContentProps) {
  const density = useContext(InboxItemDensityContext);
  const { itemContent } = inboxItem({ density });
  const defaultProps: SlotElementProps<"div"> = {
    "data-slot": "inbox-item-content",
    className: itemContent({ className }),
  };
  return useRender({
    defaultTagName: "div",
    render,
    props: mergeProps<"div">(defaultProps, props),
  });
}

export type InboxItemContextProps = useRender.ComponentProps<"div">;
export function InboxItemContext({ className, render, ...props }: InboxItemContextProps) {
  const { itemContext } = inboxItem();
  const defaultProps: SlotElementProps<"div"> = {
    "data-slot": "inbox-item-context",
    className: itemContext({ className }),
  };
  return useRender({
    defaultTagName: "div",
    render,
    props: mergeProps<"div">(defaultProps, props),
  });
}

export type InboxItemSubtitleProps = useRender.ComponentProps<"div">;
export function InboxItemSubtitle({ className, render, ...props }: InboxItemSubtitleProps) {
  const { itemSubtitle } = inboxItem();
  const defaultProps: SlotElementProps<"div"> = {
    "data-slot": "inbox-item-subtitle",
    className: itemSubtitle({ className }),
  };
  return useRender({
    defaultTagName: "div",
    render,
    props: mergeProps<"div">(defaultProps, props),
  });
}

export type InboxItemHeadingProps = useRender.ComponentProps<"div">;
export function InboxItemHeading({ className, render, ...props }: InboxItemHeadingProps) {
  const density = useContext(InboxItemDensityContext);
  const { itemHeading } = inboxItem({ density });
  const defaultProps: SlotElementProps<"div"> = {
    "data-slot": "inbox-item-heading",
    className: itemHeading({ className }),
  };
  const element = useRender({
    defaultTagName: "div",
    render,
    props: mergeProps<"div">(defaultProps, props),
  });
  return (
    <InboxItemHeadingContext.Provider value={density === "compact"}>
      {element}
    </InboxItemHeadingContext.Provider>
  );
}

export type InboxItemTitleProps = useRender.ComponentProps<"div">;
export function InboxItemTitle({ className, render, ...props }: InboxItemTitleProps) {
  const density = useContext(InboxItemDensityContext);
  const { itemTitle } = inboxItem({ density });
  const defaultProps: SlotElementProps<"div"> = {
    "data-slot": "inbox-item-title",
    className: itemTitle({ className }),
  };
  return useRender({
    defaultTagName: "div",
    render,
    props: mergeProps<"div">(defaultProps, props),
  });
}

export type InboxItemTrailingProps = useRender.ComponentProps<"div">;
export function InboxItemTrailing({ className, render, ...props }: InboxItemTrailingProps) {
  const density = useContext(InboxItemDensityContext);
  const { itemTrailing } = inboxItem({ density });
  const defaultProps: SlotElementProps<"div"> = {
    "data-slot": "inbox-item-trailing",
    className: itemTrailing({ className }),
  };
  return useRender({
    defaultTagName: "div",
    render,
    props: mergeProps<"div">(defaultProps, props),
  });
}

/**
 * The time. In the heading of a compact row it takes the pointer, so it can
 * carry a tooltip, and a click on it still opens the item. A tooltip's trigger
 * replaces `data-slot`, so the heading finds the time by `data-inbox-item-time`.
 * In `InboxItemTrailing` it does neither and lets the pointer through.
 */
export type InboxItemTimestampProps = useRender.ComponentProps<"span"> & {
  /**
   * `hover`, for an older row in a list with `InboxItemLine`: with a mouse,
   * hidden at rest, so the title takes its room. It shows in the same place,
   * without animation, while the row is hovered or it or a control in it holds
   * keyboard focus. A touch screen never hovers, so there it shows at rest.
   * While hidden it isn't read out: say the time in the trigger's name.
   */
  reveal?: "hover";
};
export function InboxItemTimestamp({
  className,
  onClick,
  render,
  reveal,
  ...props
}: InboxItemTimestampProps) {
  const density = useContext(InboxItemDensityContext);
  const inHeading = useContext(InboxItemHeadingContext);
  const { itemTimestamp } = inboxItem({ density, reveal });
  const defaultProps: SlotElementProps<"span"> = {
    "data-inbox-item-time": inHeading ? "" : undefined,
    "data-slot": "inbox-item-timestamp",
    className: itemTimestamp({ className }),
    onClick: inHeading
      ? (event) => {
          onClick?.(event);
          openItemFrom(event);
        }
      : onClick,
  };
  return useRender({
    defaultTagName: "span",
    render,
    props: mergeProps<"span">(defaultProps, props),
  });
}

/**
 * The excerpt's line in a compact row with no trailing column: `InboxItemBody`
 * or `InboxItemMessage`, taking the room, then `InboxItemMarks`. Marks with
 * nothing in them take no room. Its presence is what puts the row in this
 * layout: both lines run the full width, and `InboxItemActions` with
 * `reveal="hover"`, last in `InboxItemContent`, centres on the row while both
 * lines end short of it. On a phone (below md), and from md up in a list
 * narrower than 380px (the row narrower than 340px inside its padding), the
 * excerpt takes up to two lines: the marks end the first and the second runs
 * the full width. A row without it stays as it is.
 */
export type InboxItemLineProps = useRender.ComponentProps<"div">;
export function InboxItemLine({ className, render, ...props }: InboxItemLineProps) {
  const { itemLine } = inboxItem();
  const [line, setLine] = useState<HTMLElement | null>(null);
  useInboxItemMarksRoom(line);
  const defaultProps: SlotElementProps<"div"> = {
    "data-slot": "inbox-item-line",
    className: itemLine({ className }),
  };
  const element = useRender<Record<string, unknown>, HTMLElement>({
    defaultTagName: "div",
    render,
    ref: setLine,
    props: mergeProps<"div">(defaultProps, props),
  });
  return <InboxItemLineContext.Provider value>{element}</InboxItemLineContext.Provider>;
}

/**
 * Writes the room the line's marks take, their width and the line's gap, as
 * `--inbox-item-marks-room` on the line, and 0px while they are empty: where
 * the excerpt takes two lines (a phone, a narrow list), its text floats a spacer as
 * wide as that on its first line, so the marks end that line and the second
 * runs the full width. Written only when it changes.
 */
function useInboxItemMarksRoom(line: HTMLElement | null) {
  useLayoutEffect(() => {
    if (!line) return;
    const view = line.ownerDocument.defaultView;
    if (!view || typeof view.ResizeObserver === "undefined") return;
    let marks: HTMLElement | null = null;
    let written: string | undefined;
    const write = (width: number) => {
      const gap = Number.parseFloat(view.getComputedStyle(line).columnGap) || 0;
      const room = width > 0 ? `${width + gap}px` : "0px";
      if (room === written) return;
      written = room;
      line.style.setProperty("--inbox-item-marks-room", room);
    };
    const resizes = new view.ResizeObserver((entries) => {
      const entry = entries[entries.length - 1];
      write(entry.borderBoxSize?.[0]?.inlineSize ?? entry.contentRect.width);
    });
    const find = () => {
      const next = line.querySelector<HTMLElement>(":scope > [data-slot=inbox-item-marks]");
      if (next === marks) return;
      if (marks) resizes.unobserve(marks);
      marks = next;
      if (marks) resizes.observe(marks);
      else write(0);
    };
    find();
    const children = new view.MutationObserver(find);
    children.observe(line, { childList: true });
    return () => {
      children.disconnect();
      resizes.disconnect();
      line.style.removeProperty("--inbox-item-marks-room");
    };
  }, [line]);
}

/** The excerpt's text in an `InboxItemLine`, the inline box its marks' spacer floats in. */
function InboxItemLineText({ children }: { children: ReactNode }) {
  const inLine = useContext(InboxItemLineContext);
  const { itemLineText } = inboxItem();
  if (!inLine || children == null) return children;
  return (
    <span data-slot="inbox-item-line-text" className={itemLineText()}>
      {children}
    </span>
  );
}

/**
 * Where a thread or a task is, before its excerpt: "#launch-week ·", in hint.
 * In `InboxItemBody`, before `InboxItemSender`.
 */
export type InboxItemLocationProps = useRender.ComponentProps<"span">;
export function InboxItemLocation({ className, render, ...props }: InboxItemLocationProps) {
  const { itemLocation } = inboxItem();
  const defaultProps: SlotElementProps<"span"> = {
    "data-slot": "inbox-item-location",
    className: itemLocation({ className }),
  };
  return useRender({
    defaultTagName: "span",
    render,
    props: mergeProps<"span">(defaultProps, props),
  });
}

/**
 * Marks at the end of a line: a mention, muted, an unread count. At the end of
 * `InboxItemLine`, or a 20px line of its own in `InboxItemTrailing`, so it sits
 * beside the excerpt either way.
 */
export type InboxItemMarksProps = useRender.ComponentProps<"div">;
export function InboxItemMarks({ className, render, ...props }: InboxItemMarksProps) {
  const { itemMarks } = inboxItem();
  const defaultProps: SlotElementProps<"div"> = {
    "data-slot": "inbox-item-marks",
    className: itemMarks({ className }),
  };
  return useRender({
    defaultTagName: "div",
    render,
    props: mergeProps<"div">(defaultProps, props),
  });
}

/**
 * A part's own classes with a caller's: as the recipe merges them, unless one
 * of the caller's would replace one of the part's, which then wins instead.
 */
function withOwnClasses(slot: (props?: { className?: string }) => string, className?: string) {
  const merged = slot({ className });
  if (!className) return merged;
  const kept = new Set(merged.split(" "));
  const own = slot();
  return own.split(" ").every((name) => kept.has(name)) ? merged : cn(className, own);
}

type StatusPartRender = useRender.ComponentProps<"span">["render"];

/**
 * A status part's `className` and `render`, with its own classes and
 * attributes over a caller's: a `render` element's class joins the
 * `className` prop's (`withOwnClasses`), and `own` replaces the element's
 * attributes. The element a `render` function returns gets the same.
 */
function withOwn(
  slot: (props?: { className?: string }) => string,
  own: Record<string, string>,
  className: string | undefined,
  render: StatusPartRender,
): { className: string; render: StatusPartRender } {
  if (typeof render === "function") {
    const renderFn = render;
    return {
      className: withOwnClasses(slot, className),
      render: (props, state) => {
        const element = renderFn(props, state);
        if (!isValidElement<{ className?: unknown }>(element)) return element;
        const elementClass = element.props.className;
        return cloneElement(
          element,
          typeof elementClass === "string"
            ? { ...own, className: withOwnClasses(slot, elementClass) }
            : own,
        );
      },
    };
  }
  if (!isValidElement<{ className?: unknown }>(render)) {
    return { className: withOwnClasses(slot, className), render };
  }
  const elementClass = render.props.className;
  if (typeof elementClass !== "string") {
    return { className: withOwnClasses(slot, className), render: cloneElement(render, own) };
  }
  return {
    className: withOwnClasses(slot, cn(className, elementClass)),
    render: cloneElement(render, { ...own, className: undefined }),
  };
}

/**
 * A task's status in `InboxItemMarks`: the chip with its word, or only the
 * chip's pixel, with the word in a tooltip on it. In a row with
 * `InboxItemLine` it shows the pixel in two cases. In a row narrower than
 * 360px: a query on the container the row names, `inbox-item-row`, so it is
 * the row that is measured, not the window or any other container around it.
 * And when the word would leave the line's message less than the larger of
 * its place and sender with 4em more, and 10rem: measured on the line
 * (inbox-item-status-room.ts). Pass an `id` to name the word in the trigger's
 * `aria-labelledby`, as it isn't on screen there. In a row with a trailing
 * column it stays the chip with its word. It is `InboxItemStatusWord` and
 * `InboxItemStatusPixel`, the pixel a tooltip's trigger with the word in it.
 */
export type InboxItemStatusProps = Omit<TaskStatusBadgeProps, "children" | "render" | "size"> & {
  /** The status's word. The caller owns the copy and its localization. */
  children: string;
};
export function InboxItemStatus({ children, status, ...props }: InboxItemStatusProps) {
  return (
    <>
      <InboxItemStatusWord status={status} {...props}>
        {children}
      </InboxItemStatusWord>
      <Tooltip>
        <TooltipTrigger render={<InboxItemStatusPixel status={status} aria-label={children} />} />
        <TooltipContent>{children}</TooltipContent>
      </Tooltip>
    </>
  );
}

/**
 * `InboxItemStatus`'s chip with its word, for a status whose word needs more
 * than a string: a tooltip of its own (render it as a `TooltipTrigger`'s
 * `render`, or give it a `render` that takes the pointer, such as
 * `<InboxItemHoverTarget />`), or children with a longer name for a screen
 * reader. Always with an `InboxItemStatusPixel` beside it, in the same
 * `InboxItemMarks`: the pixel measures the line and the word only follows it.
 * Its classes and `data-inbox-item-status-word` stay whatever its props or its
 * `render` say.
 */
export type InboxItemStatusWordProps = Omit<TaskStatusBadgeProps, "size">;
export function InboxItemStatusWord({ className, render, ...props }: InboxItemStatusWordProps) {
  const { itemStatusWord } = inboxItem();
  const own = { "data-inbox-item-status-word": "" };
  const parts = withOwn(itemStatusWord, own, className, render);
  return <TaskStatusBadge size="sm" {...props} {...own} {...parts} />;
}

/**
 * `InboxItemStatus`'s pixel, the status's colour square, for a status that
 * pairs it with an `InboxItemStatusWord`. Name it with `aria-label`: the word
 * isn't on screen while it shows. By default it renders an
 * `InboxItemHoverTarget`, so it takes the pointer and can be a
 * `TooltipTrigger`'s `render`. It
 * measures its `InboxItemLine` and sets `data-status-pixel` on it while the
 * word would leave the message too little room; without it the word is never
 * measured. Its `role`, its classes and its `data-slot` stay whatever its
 * props or its `render` say.
 */
export type InboxItemStatusPixelProps = Omit<
  useRender.ComponentProps<"span">,
  "aria-label" | "role"
> & {
  status: TaskStatusId;
  /** The status's name, read in place of the pixel. */
  "aria-label": string;
};
export function InboxItemStatusPixel({
  children,
  className,
  render = <InboxItemHoverTarget />,
  status,
  ...props
}: InboxItemStatusPixelProps) {
  const { itemStatusPixel } = inboxItem();
  const [pixel, setPixel] = useState<HTMLElement | null>(null);
  useInboxItemStatusRoom(pixel);
  const own = { "data-slot": "inbox-item-status-pixel", role: "img" };
  const parts = withOwn(itemStatusPixel, own, className, render);
  const defaultProps: SlotElementProps<"span"> = {
    className: parts.className,
    children: children ?? <TaskStatusIcon status={status} />,
  };
  return useRender<Record<string, unknown>, HTMLElement>({
    defaultTagName: "span",
    render: parts.render,
    ref: setPixel,
    props: mergeProps<"span">(defaultProps, props, own),
  });
}

/**
 * One day's or one group's heading and rows, placed straight in the list's
 * column. A sticky heading stays inside its parent, so with one of these per day
 * the next day's heading pushes the last one up and out. In one shared column
 * the headings would pile up at the top instead. Rows of a virtualized list,
 * placed one by one, can't sit in one: there the list has to do this itself.
 */
export type InboxItemListGroupProps = useRender.ComponentProps<"div">;
export function InboxItemListGroup({ className, render, ...props }: InboxItemListGroupProps) {
  const { itemListGroup } = inboxItem();
  const defaultProps: SlotElementProps<"div"> = {
    "data-slot": "inbox-item-list-group",
    className: itemListGroup({ className }),
  };
  return useRender({
    defaultTagName: "div",
    render,
    props: mergeProps<"div">(defaultProps, props),
  });
}

/**
 * The heading of an `InboxItemListGroup`: it starts on the rows' content line,
 * 8px over the first row's shape with the group's gap, and the group holds it
 * further from the rows above. An `h3`: render another level if the list's title
 * isn't an `h2`. To keep it in view while its rows scroll, the list makes it
 * sticky and gives it the list's surface; its box holds the 4px above and below
 * its words, so no row shows through them. The 2px under the box is a margin.
 */
export type InboxItemListHeadingProps = useRender.ComponentProps<"h3">;
export function InboxItemListHeading({ className, render, ...props }: InboxItemListHeadingProps) {
  const { itemListHeading } = inboxItem();
  const defaultProps: SlotElementProps<"h3"> = {
    "data-slot": "inbox-item-list-heading",
    className: itemListHeading({ className }),
  };
  return useRender({
    defaultTagName: "h3",
    render,
    props: mergeProps<"h3">(defaultProps, props),
  });
}

/**
 * Takes the pointer inside the content, which otherwise lets it through to
 * the trigger, so a badge's tooltip opens on hover. A click on it still opens
 * the item: it is passed on to `InboxItemTrigger`.
 */
export type InboxItemHoverTargetProps = useRender.ComponentProps<"span">;
export function InboxItemHoverTarget({
  className,
  onClick,
  render,
  ...props
}: InboxItemHoverTargetProps) {
  const { itemHoverTarget } = inboxItem();
  const defaultProps: SlotElementProps<"span"> = {
    "data-slot": "inbox-item-hover-target",
    className: itemHoverTarget({ className }),
    onClick: (event) => {
      onClick?.(event);
      openItemFrom(event);
    },
  };
  return useRender({
    defaultTagName: "span",
    render,
    props: mergeProps<"span">(defaultProps, props),
  });
}

export type InboxItemBodyProps = useRender.ComponentProps<"p">;
export function InboxItemBody({ children, className, render, ...props }: InboxItemBodyProps) {
  const density = useContext(InboxItemDensityContext);
  const { itemBody } = inboxItem({ density });
  const defaultProps: SlotElementProps<"p"> = {
    "data-slot": "inbox-item-body",
    className: itemBody({ className }),
    children: <InboxItemLineText>{children}</InboxItemLineText>,
  };
  return useRender({
    defaultTagName: "p",
    render,
    props: mergeProps<"p">(defaultProps, props),
  });
}

export type InboxItemMessageProps = useRender.ComponentProps<"p">;
export function InboxItemMessage({ children, className, render, ...props }: InboxItemMessageProps) {
  const density = useContext(InboxItemDensityContext);
  const { itemMessage } = inboxItem({ density });
  const defaultProps: SlotElementProps<"p"> = {
    "data-slot": "inbox-item-message",
    className: itemMessage({ className }),
    children: <InboxItemLineText>{children}</InboxItemLineText>,
  };
  return useRender({
    defaultTagName: "p",
    render,
    props: mergeProps<"p">(defaultProps, props),
  });
}

export type InboxItemSenderProps = useRender.ComponentProps<"span">;
export function InboxItemSender({ className, render, ...props }: InboxItemSenderProps) {
  const { itemSender } = inboxItem();
  const defaultProps: SlotElementProps<"span"> = {
    "data-slot": "inbox-item-sender",
    className: itemSender({ className }),
  };
  return useRender({
    defaultTagName: "span",
    render,
    props: mergeProps<"span">(defaultProps, props),
  });
}

export type InboxItemMetadataProps = useRender.ComponentProps<"div">;
export function InboxItemMetadata({ className, render, ...props }: InboxItemMetadataProps) {
  const { itemMetadata } = inboxItem();
  const defaultProps: SlotElementProps<"div"> = {
    "data-slot": "inbox-item-metadata",
    className: itemMetadata({ className }),
  };
  return useRender({
    defaultTagName: "div",
    render,
    props: mergeProps<"div">(defaultProps, props),
  });
}

export type InboxItemActionsProps = useRender.ComponentProps<"div"> & {
  /**
   * `hover`: with a mouse, the actions stay hidden until the row is hovered,
   * holds focus, is `active` or has a menu open. Give the button
   * `variant="ghost"` here. On a touch screen (`pointer: coarse`) they show at
   * rest. In a compact row without `InboxItemTrailing`, put them last in
   * `InboxItemContent`: they centre on the row and both lines end short of them,
   * the time and the marks moving over and staying visible (room for one
   * 32px button). In `InboxItemTrailing` they take the place of the timestamp,
   * the marks and the attention dot, which step aside; on a touch screen the
   * rest of the trailing column moves over to make room.
   */
  reveal?: "hover";
};
export function InboxItemActions({ className, render, reveal, ...props }: InboxItemActionsProps) {
  const density = useContext(InboxItemDensityContext);
  const { itemActions } = inboxItem({ density, reveal });
  const defaultProps: SlotElementProps<"div"> = {
    "data-reveal": reveal,
    "data-slot": "inbox-item-actions",
    className: itemActions({ className }),
  };
  return useRender({
    defaultTagName: "div",
    render,
    props: mergeProps<"div">(defaultProps, props),
  });
}
