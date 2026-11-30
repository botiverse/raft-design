import { Collapsible } from "@base-ui/react/collapsible";
import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import { ChevronDown, Info, Zap } from "lucide-react";
import { useCallback, useState } from "react";
import type { ComponentProps, ReactNode } from "react";
import { Badge } from "../badge";
import type { BadgeProps } from "../badge";
import { MessageEmbed, MessageEmbedContent, MessageEmbedHeader } from "../message-embed";
import { messageCard } from "../message-embed/message-embed.recipe";
import { useLabelValueFit } from "../../lib/label-value-fit";
import { ScrollArea } from "../scroll-area/scroll-area";
import type { ScrollAreaProps } from "../scroll-area/types";
import { messageActionCard } from "./message-action-card.recipe";
import type { MessageActionCardStatusTone } from "./message-action-card.recipe";
import { messageActionCardContent } from "./message-action-card-content.recipe";
import { helperTextSlot } from "../../lib/helper-text";
import type { HelperTextSlotProps } from "../../lib/helper-text";
/**
 * The card is a disclosure: open by default, and a consumer can fold a
 * resolved or view-only card to its header with `defaultOpen={false}` (or
 * control it with `open` / `onOpenChange`). The fold is offered by placing a
 * MessageActionCardCollapseTrigger in the header; without one the card simply
 * stays open.
 */
export function MessageActionCard({
  className,
  render,
  open,
  defaultOpen = true,
  onOpenChange,
  ...props
}: MessageActionCardProps) {
  const { root } = messageActionCard();

  return (
    <Collapsible.Root
      open={open}
      defaultOpen={defaultOpen}
      onOpenChange={onOpenChange}
      render={
        <MessageEmbed size="item" className={root({ className })} render={render} {...props} />
      }
    />
  );
}

export function MessageActionCardContent({
  className,
  render,
  ...props
}: useRender.ComponentProps<"div">) {
  const { root, panel } = messageActionCardContent();

  // Panel height animates between 0 and its measured height when the card
  // folds; the content box lives inside so its padding and frame go with it.
  return (
    <Collapsible.Panel className={panel()}>
      <MessageEmbedContent
        className={messageCard().inset({ className: root({ className }) })}
        render={render}
        {...props}
      />
    </Collapsible.Panel>
  );
}

/** The card type's icon. Without children it shows a generic action icon. */
export function MessageActionCardHeaderIcon({
  className,
  render,
  children,
  ...props
}: useRender.ComponentProps<"span">) {
  const { headerIcon } = messageActionCard();

  return useRender({
    defaultTagName: "span",
    render,
    props: mergeProps<"span">(
      { className: headerIcon({ className }), "aria-hidden": true, children: children ?? <Zap /> },
      props,
    ),
    state: { slot: "message-action-card-header-icon" },
  });
}

export function MessageActionCardHeaderTitle({
  className,
  render,
  ...props
}: useRender.ComponentProps<"span">) {
  const { headerTitle } = messageActionCard();

  return useRender({
    defaultTagName: "span",
    render,
    props: mergeProps<"span">({ className: headerTitle({ className }) }, props),
    state: { slot: "message-action-card-header-title" },
  });
}

/**
 * A line under the title: what happened on a resolved card ("Installed by Ada
 * → Lens"), or why you cannot act on a view-only one. Place it inside
 * MessageActionCardHeaderTitle; it stays visible while the card is folded.
 */
export function MessageActionCardHeaderDescription({
  className,
  render,
  children,
  ...props
}: HelperTextSlotProps<useRender.ComponentProps<"span">>) {
  const { headerDescription } = messageActionCard();

  return useRender({
    defaultTagName: "span",
    render,
    props: mergeProps<"span">(
      { className: headerDescription({ className }) },
      props,
      helperTextSlot("MessageActionCardHeaderDescription", children),
    ),
    state: { slot: "message-action-card-header-description" },
  });
}

/**
 * The time on a resolved card, in Space Mono at the hint tier. Place it
 * inside MessageActionCardHeaderTitle for a line of its own under the title,
 * or at the end of MessageActionCardHeaderDescription to close its line:
 * "Approved by Martin · 10:51". It stays visible while the card is folded.
 */
export function MessageActionCardHeaderMeta({
  className,
  render,
  ...props
}: MessageActionCardHeaderMetaProps) {
  const { headerMeta } = messageActionCard();

  return useRender({
    defaultTagName: "span",
    render,
    props: mergeProps<"span">({ className: headerMeta({ className }) }, props),
    state: { slot: "message-action-card-header-meta" },
  });
}

const STATUS_TONES: Record<NonNullable<BadgeProps["variant"]>, MessageActionCardStatusTone> = {
  default: "neutral",
  muted: "neutral",
  primary: "primary",
  you: "primary",
  busy: "primary",
  information: "information",
  accent: "accent",
  success: "success",
  warning: "warning",
  danger: "danger",
};

/**
 * The card's state label in the header: plain text led by a square pixel in
 * the variant's colour, so a column of "Done" cards does not shout.
 */
/**
 * The card's state, at the header's end. It takes at most half the header and
 * ends in an ellipsis past that ("Waiting on AppFather card t…"), the whole
 * text in a tooltip; the title keeps the rest and wraps. Given all it asked,
 * a long state squeezed the title to one letter a line (Lagoon, 360dp).
 */
export function MessageActionCardStatus({
  className,
  appearance,
  children,
  title,
  ...props
}: BadgeProps) {
  const { headerStatus, status } = messageActionCard({
    tone: STATUS_TONES[props.variant ?? "default"],
  });

  return (
    <Badge
      appearance={appearance ?? "soft"}
      className={headerStatus({ className: status({ className }) })}
      title={title ?? (typeof children === "string" ? children : undefined)}
      {...props}
    >
      <span className="min-w-0 truncate">{children}</span>
    </Badge>
  );
}

/** Folds the card to its header and back. Needs an accessible `aria-label`. */
export function MessageActionCardCollapseTrigger({
  className,
  ...props
}: MessageActionCardCollapseTriggerProps) {
  const { collapseTrigger } = messageActionCard();

  return (
    <Collapsible.Trigger className={collapseTrigger({ className })} {...props}>
      <ChevronDown aria-hidden />
    </Collapsible.Trigger>
  );
}

export function MessageActionCardHeader({
  className,
  render,
  ...props
}: useRender.ComponentProps<"div">) {
  const { header } = messageActionCard();
  const { inset, heading } = messageCard();

  return (
    <MessageEmbedHeader
      className={inset({ className: heading({ className: header({ className }) }) })}
      render={render}
      {...props}
    />
  );
}

export function MessageActionCardHeaderStatus({
  className,
  render,
  ...props
}: useRender.ComponentProps<"span">) {
  const { headerStatus } = messageActionCard();

  return useRender({
    defaultTagName: "span",
    render,
    props: mergeProps<"span">({ className: headerStatus({ className }) }, props),
    state: { slot: "message-action-card-header-status" },
  });
}

const propertyParts = {
  label:
    ":scope > [data-slot=message-action-card-property] > [data-slot=message-action-card-property-label]",
  value:
    ":scope > [data-slot=message-action-card-property] > [data-slot=message-action-card-property-value]",
};

export function MessageActionCardProperties({
  className,
  render,
  ref,
  ...props
}: useRender.ComponentProps<"dl">) {
  const [list, setList] = useState<HTMLDListElement | null>(null);
  const listRef = useCallback((element: HTMLDListElement | null) => setList(element), []);
  useLabelValueFit(list, true, propertyParts);
  const { properties } = messageActionCardContent();

  return useRender({
    defaultTagName: "dl",
    render,
    ref: ref ? [listRef, ref] : listRef,
    props: mergeProps<"dl">({ className: properties({ className }) }, props),
    state: { slot: "message-action-card-properties" },
  });
}

export function MessageActionCardProperty({
  className,
  render,
  ...props
}: useRender.ComponentProps<"div">) {
  const { property } = messageActionCardContent();

  return useRender({
    defaultTagName: "div",
    render,
    props: mergeProps<"div">({ className: property({ className }) }, props),
    state: { slot: "message-action-card-property" },
  });
}

export function MessageActionCardPropertyLabel({
  className,
  render,
  ...props
}: useRender.ComponentProps<"dt">) {
  const { propertyLabel } = messageActionCardContent();

  return useRender({
    defaultTagName: "dt",
    render,
    props: mergeProps<"dt">({ className: propertyLabel({ className }) }, props),
    state: { slot: "message-action-card-property-label" },
  });
}

export function MessageActionCardPropertyValue({
  className,
  render,
  ...props
}: useRender.ComponentProps<"dd">) {
  const { propertyValue } = messageActionCardContent();

  return useRender({
    defaultTagName: "dd",
    render,
    props: mergeProps<"dd">({ className: propertyValue({ className }) }, props),
    state: { slot: "message-action-card-property-value" },
  });
}

export function MessageActionCardScopeList({
  className,
  render,
  ...props
}: useRender.ComponentProps<"div">) {
  const { scopeList } = messageActionCardContent();

  return useRender({
    defaultTagName: "div",
    render,
    props: mergeProps<"div">({ className: scopeList({ className }) }, props),
    state: { slot: "message-action-card-scope-list" },
  });
}

export function MessageActionCardScopeListLabel({
  className,
  render,
  ...props
}: useRender.ComponentProps<"div">) {
  const { scopeListLabel } = messageActionCardContent();

  return useRender({
    defaultTagName: "div",
    render,
    props: mergeProps<"div">({ className: scopeListLabel({ className }) }, props),
    state: { slot: "message-action-card-scope-list-label" },
  });
}

/**
 * Scrolls a long permission list: a ScrollArea, so it is a Tab stop only while
 * it overflows (keyboard users can scroll it; a short list adds no empty stop),
 * and its overlay scrollbar takes no room from the rows.
 */
export function MessageActionCardScopeListViewport({
  className,
  ...props
}: MessageActionCardScopeListViewportProps) {
  const { scopeListViewport, scopeListViewportContent } = messageActionCardContent();
  return (
    <ScrollArea
      data-slot="message-action-card-scope-list-viewport"
      overscroll="contain"
      {...props}
      className={scopeListViewport({ className })}
      contentClassName={scopeListViewportContent()}
    />
  );
}

export function MessageActionCardScope({
  className,
  render,
  ...props
}: useRender.ComponentProps<"div">) {
  const { scope } = messageActionCardContent();

  return useRender({
    defaultTagName: "div",
    render,
    props: mergeProps<"div">({ className: scope({ className }) }, props),
    state: { slot: "message-action-card-scope" },
  });
}

export function MessageActionCardScopeName({
  className,
  render,
  ...props
}: useRender.ComponentProps<"div">) {
  const { scopeName } = messageActionCardContent();

  return useRender({
    defaultTagName: "div",
    render,
    props: mergeProps<"div">({ className: scopeName({ className }) }, props),
    state: { slot: "message-action-card-scope-name" },
  });
}

export function MessageActionCardScopeDescription({
  className,
  render,
  children,
  ...props
}: HelperTextSlotProps<useRender.ComponentProps<"div">>) {
  const { scopeDescription } = messageActionCardContent();

  return useRender({
    defaultTagName: "div",
    render,
    props: mergeProps<"div">(
      { className: scopeDescription({ className }) },
      props,
      helperTextSlot("MessageActionCardScopeDescription", children),
    ),
    state: { slot: "message-action-card-scope-description" },
  });
}

export function MessageActionCardHintLabel({
  className,
  render,
  ...props
}: useRender.ComponentProps<"div">) {
  const { hintLabel } = messageActionCardContent();

  return useRender({
    defaultTagName: "div",
    render,
    props: mergeProps<"div">({ className: hintLabel({ className }) }, props),
    state: { slot: "message-action-card-hint-label" },
  });
}

export function MessageActionCardHint({
  className,
  render,
  children,
  ...props
}: HelperTextSlotProps<useRender.ComponentProps<"div">>) {
  const { hint } = messageActionCardContent();

  return useRender({
    defaultTagName: "div",
    render,
    props: mergeProps<"div">(
      { className: hint({ className }) },
      props,
      helperTextSlot("MessageActionCardHint", children),
    ),
    state: { slot: "message-action-card-hint" },
  });
}

/** Raft's standing note. Leads with an info icon unless `icon` replaces it. */
export function MessageActionCardNotice({
  className,
  render,
  icon,
  children,
  ...props
}: MessageActionCardNoticeProps) {
  const { notice } = messageActionCardContent();

  return useRender({
    defaultTagName: "div",
    render,
    props: mergeProps<"div">(
      {
        className: notice({ className }),
        children: (
          <>
            {icon ?? <Info aria-hidden />}
            <span>{children}</span>
          </>
        ),
      },
      props,
    ),
    state: { slot: "message-action-card-notice" },
  });
}

export function MessageActionCardCompletion({
  className,
  render,
  ...props
}: useRender.ComponentProps<"div">) {
  const { completion } = messageActionCardContent();

  return useRender({
    defaultTagName: "div",
    render,
    props: mergeProps<"div">({ className: completion({ className }) }, props),
    state: { slot: "message-action-card-completion" },
  });
}

export function MessageActionCardActions({
  className,
  render,
  ...props
}: useRender.ComponentProps<"div">) {
  const { actions } = messageActionCardContent();
  const { actionRow } = messageCard();

  return useRender({
    defaultTagName: "div",
    render,
    props: mergeProps<"div">(
      { className: actionRow({ className: actions({ className }) }) },
      props,
    ),
    state: { slot: "message-action-card-actions" },
  });
}

export function MessageActionCardActionsNote({
  className,
  render,
  children,
  ...props
}: HelperTextSlotProps<useRender.ComponentProps<"div">>) {
  const { actionsNote } = messageActionCardContent();

  return useRender({
    defaultTagName: "div",
    render,
    props: mergeProps<"div">(
      { className: actionsNote({ className }) },
      props,
      helperTextSlot("MessageActionCardActionsNote", children),
    ),
    state: { slot: "message-action-card-actions-note" },
  });
}

export type MessageActionCardProps = useRender.ComponentProps<"div"> & {
  /** Controlled open state. Open shows the content; closed folds to the header. */
  open?: boolean;
  /** Uncontrolled initial state. Defaults to open. */
  defaultOpen?: boolean;
  onOpenChange?: ComponentProps<typeof Collapsible.Root>["onOpenChange"];
};
export type MessageActionCardHeaderIconProps = useRender.ComponentProps<"span">;
export type MessageActionCardHeaderTitleProps = useRender.ComponentProps<"span">;
export type MessageActionCardHeaderDescriptionProps = HelperTextSlotProps<
  useRender.ComponentProps<"span">
>;
export type MessageActionCardHeaderMetaProps = useRender.ComponentProps<"span">;
export type MessageActionCardStatusProps = BadgeProps;
export type MessageActionCardCollapseTriggerProps = Omit<
  ComponentProps<typeof Collapsible.Trigger>,
  "className"
> & {
  // A plain string: the recipe merges it, so a state function is not accepted.
  className?: string;
  "aria-label": string;
};
export type MessageActionCardScopeListViewportProps = Omit<
  ScrollAreaProps,
  "contentClassName" | "aria-label"
> & {
  /** Names the scroll area for screen readers, e.g. "Permissions". */
  "aria-label": string;
};
export type MessageActionCardActionsNoteProps = HelperTextSlotProps<
  useRender.ComponentProps<"div">
>;
export type MessageActionCardContentProps = useRender.ComponentProps<"div">;
export type MessageActionCardHeaderProps = useRender.ComponentProps<"div">;
export type MessageActionCardHeaderStatusProps = useRender.ComponentProps<"span">;
export type MessageActionCardPropertiesProps = useRender.ComponentProps<"dl">;
export type MessageActionCardPropertyProps = useRender.ComponentProps<"div">;
export type MessageActionCardPropertyLabelProps = useRender.ComponentProps<"dt">;
export type MessageActionCardPropertyValueProps = useRender.ComponentProps<"dd">;
export type MessageActionCardScopeListProps = useRender.ComponentProps<"div">;
export type MessageActionCardScopeListLabelProps = useRender.ComponentProps<"div">;
export type MessageActionCardScopeProps = useRender.ComponentProps<"div">;
export type MessageActionCardScopeNameProps = useRender.ComponentProps<"div">;
export type MessageActionCardScopeDescriptionProps = HelperTextSlotProps<
  useRender.ComponentProps<"div">
>;
export type MessageActionCardHintProps = HelperTextSlotProps<useRender.ComponentProps<"div">>;
export type MessageActionCardHintLabelProps = useRender.ComponentProps<"div">;
export interface MessageActionCardNoticeProps extends useRender.ComponentProps<"div"> {
  /** Replaces the default info icon. */
  icon?: ReactNode;
}
export type MessageActionCardCompletionProps = useRender.ComponentProps<"div">;
export type MessageActionCardActionsProps = useRender.ComponentProps<"div">;
