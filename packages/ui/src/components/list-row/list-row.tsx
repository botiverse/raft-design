import { Accordion } from "@base-ui/react/accordion";
import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import { ChevronDown, ChevronRight } from "lucide-react";
import type { SlotElementProps } from "../../lib/data-attributes";
import type { RiskTone, RowTone } from "../../lib/row-tone";
import { useTouchPress } from "../../lib/touch-press";
import type { VariantProps } from "../../lib/tv";
import { listRow } from "./list-row.recipe";

export type ListRowGroupProps = useRender.ComponentProps<"div">;

/** An inset group: rows wrapped in a card (surface, hairline, radius-lg). */
export function ListRowGroup({ className, render, ...props }: ListRowGroupProps) {
  const { group } = listRow();
  const defaultProps: SlotElementProps<"div"> = {
    "data-slot": "list-row-group",
    className: group({ className }),
  };

  return useRender({
    defaultTagName: "div",
    render,
    props: mergeProps<"div">(defaultProps, props),
  });
}

export type ListRowGroupHeadingProps = useRender.ComponentProps<"h3">;

/**
 * The heading over a `ListRowGroup`, such as Runs on or About: an `h3` in the
 * group-heading type (`text-footnote` 700, `foreground-hint`), 8px from its
 * words to the group under it. Put it right before the group; pass `render`
 * for another level (`<h2 />`) and `id` to name a `section` by it.
 */
export function ListRowGroupHeading({ className, render, ...props }: ListRowGroupHeadingProps) {
  const { groupHeading } = listRow();
  const defaultProps: SlotElementProps<"h3"> = {
    "data-slot": "list-row-group-heading",
    className: groupHeading({ className }),
  };

  return useRender({
    defaultTagName: "h3",
    render,
    props: mergeProps<"h3">(defaultProps, props),
  });
}

export type ListRowProps = useRender.ComponentProps<"button"> &
  Pick<VariantProps<typeof listRow>, "variant"> & {
    /** For a place: something waits for you here (bold title, ink preview),
     *  the place is muted (ink-2 title), or you are not in it yet (ink-3 title
     *  and preview). For an action row in a details page or panel, what the
     *  action risks: `warning` (it interrupts but can be undone) or `danger`
     *  (it cannot be undone) colours the title and the leading `ListRowIcon`
     *  `warning-strong` or `danger-strong`, and nothing else. A risk tone
     *  needs an interactive row: a display-only row ignores it, since only an
     *  action has a risk. A disabled row ignores every tone: everything is
     *  ink-disabled. */
    tone?: RowTone | RiskTone;
    /** The row is one action, not a place: Copy link, Stop agent, Leave
     *  channel, Delete channel at the end of a details page or panel. Its
     *  leading `ListRowIcon` is 18px, a labelled `lg` button's icon, whatever
     *  its tone. A risk tone implies it. Carries `data-action`. */
    action?: boolean;
    /** The item open beside the list: the row takes the cyan wash and stops
     *  reacting to hover. Say why it is selected with `aria-current` or
     *  `aria-selected` yourself. */
    selected?: boolean;
    /** `false` renders a display-only row: a `div` with no hover or press,
     *  for a row whose controls (a switch, a button) are its only targets. */
    interactive?: boolean;
    /** Draw the row as a list cell (design/patterns/lists.md): no line between
     *  rows, and hover, press, selection and focus on one shape inset 8px at
     *  the sides. For a list of places or people on a phone; put the rows in a
     *  `flex flex-col gap-0.5 py-2` column. A settings card keeps the default
     *  look, with its lines. */
    cell?: boolean;
    /** The row belongs to the setting in the row above it, in the same
     *  `ListRowGroup`: quiet hours' start and end times under Quiet hours, a
     *  server's channel overrides under its notification level. It draws no
     *  hairline above it (a hairline says "another setting"), and a `plain`
     *  row has no top padding, so it follows the row it belongs to. The row
     *  above keeps its own height and its switch, centred on its own title
     *  and description, doesn't move. The row after it draws its hairline as
     *  usual. An interactive one keeps the control height as its least, so
     *  it stays a 44px target on a phone and a touch screen. Carries
     *  `data-attached`. Tie it to its setting for assistive technology: a
     *  display-only one takes `role="group"` and `aria-labelledby` the
     *  setting's title id; an interactive one, `aria-describedby` that id. */
    attached?: boolean;
    /** Hold the press fill after the finger lifts: the row's action has been
     *  chosen and the surface it sits in closes a moment later, so the tap
     *  shows on the row it landed on (the message action sheet holds it 75ms
     *  before it closes). Carries `data-pressing`, as a finger's press does
     *  from touch-down (design/patterns/lists.md). */
    pressed?: boolean;
  };

/**
 * One row of a list. It renders a `button` by default; pass `render={<a />}`
 * (or a router link) for a row that goes somewhere. Children are the leading
 * block (an avatar, a channel or icon tile, `ListRowIcon`), `ListRowBody`, and
 * anything trailing (a value, a badge, a switch, `ListRowChevron`).
 */
export function ListRow({
  variant = "default",
  tone = "default",
  action = false,
  selected = false,
  interactive = true,
  cell = false,
  attached = false,
  pressed = false,
  className,
  render,
  ...props
}: ListRowProps) {
  const { root } = listRow({ variant, interactive, cell, attached });
  const touch = useTouchPress(interactive);
  const defaultProps: SlotElementProps<"button"> = {
    "data-slot": "list-row",
    "data-variant": variant,
    "data-tone": tone === "default" ? undefined : tone,
    "data-action": action ? "" : undefined,
    "data-selected": selected ? "" : undefined,
    "data-attached": attached ? "" : undefined,
    "data-interactive": interactive ? "" : undefined,
    "data-pressing": interactive && (pressed || touch.pressed) ? "" : undefined,
    className: root({ className }),
    ...(interactive ? { onPointerDown: touch.onPointerDown } : {}),
    ...(interactive && !render ? { type: "button" } : {}),
  };

  return useRender({
    defaultTagName: interactive ? "button" : "div",
    render,
    props: mergeProps<"button">(defaultProps, props),
  });
}

export type ListRowIconProps = useRender.ComponentProps<"span">;

/** A 20px leading icon in ink-3: entry rows and settings. On an action row
 *  (`action`, or a risk tone) it is 18px, a labelled `lg` button's icon; with
 *  a risk tone it takes the title's color. */
export function ListRowIcon({ className, render, ...props }: ListRowIconProps) {
  const { icon } = listRow();
  const defaultProps: SlotElementProps<"span"> = {
    "data-slot": "list-row-icon",
    "aria-hidden": true,
    className: icon({ className }),
  };

  return useRender({
    defaultTagName: "span",
    render,
    props: mergeProps<"span">(defaultProps, props),
  });
}

export type ListRowBodyProps = useRender.ComponentProps<"span">;

/** The text column: the title and the preview, or a `ListRowTop` and a `ListRowBottom`. */
export function ListRowBody({ className, render, ...props }: ListRowBodyProps) {
  const { body } = listRow();
  const defaultProps: SlotElementProps<"span"> = {
    "data-slot": "list-row-body",
    className: body({ className }),
  };

  return useRender({
    defaultTagName: "span",
    render,
    props: mergeProps<"span">(defaultProps, props),
  });
}

export type ListRowTopProps = useRender.ComponentProps<"span">;

/** The first line: the title, then the time. */
export function ListRowTop({ className, render, ...props }: ListRowTopProps) {
  const { line } = listRow();
  const defaultProps: SlotElementProps<"span"> = {
    "data-slot": "list-row-top",
    className: line({ className }),
  };

  return useRender({
    defaultTagName: "span",
    render,
    props: mergeProps<"span">(defaultProps, props),
  });
}

export type ListRowBottomProps = useRender.ComponentProps<"span">;

/** The second line: the preview, then at most one badge. */
export function ListRowBottom({ className, render, ...props }: ListRowBottomProps) {
  const { line } = listRow();
  const defaultProps: SlotElementProps<"span"> = {
    "data-slot": "list-row-bottom",
    className: line({ className }),
  };

  return useRender({
    defaultTagName: "span",
    render,
    props: mergeProps<"span">(defaultProps, props),
  });
}

export type ListRowTitleProps = useRender.ComponentProps<"span">;

/** 16/24 600 on one line; the row's tone sets its weight and ink (a risk
 *  tone: `warning-strong` or `danger-strong`). */
export function ListRowTitle({ className, render, ...props }: ListRowTitleProps) {
  const { title } = listRow();
  const defaultProps: SlotElementProps<"span"> = {
    "data-slot": "list-row-title",
    className: title({ className }),
  };

  return useRender({
    defaultTagName: "span",
    render,
    props: mergeProps<"span">(defaultProps, props),
  });
}

export type ListRowSubtitleProps = useRender.ComponentProps<"span">;

/**
 * Data about the row's subject on the line under the title: an agent's or a
 * channel's description, a channel's topic, a person's role, an app's byline.
 * 400 in the row's ink, a size under the title, cut to one line. A setting's
 * consequence goes in `ListRowDescription`; a time, a date or a gray count in
 * `ListRowMeta`.
 */
export function ListRowSubtitle({ className, render, ...props }: ListRowSubtitleProps) {
  const { subtitle } = listRow();
  const defaultProps: SlotElementProps<"span"> = {
    "data-slot": "list-row-subtitle",
    className: subtitle({ className }),
  };

  return useRender({
    defaultTagName: "span",
    render,
    props: mergeProps<"span">(defaultProps, props),
  });
}

export type ListRowDescriptionProps = useRender.ComponentProps<"span"> & {
  /** Let the text run onto more lines instead of truncating: a setting's
   *  consequence. */
  wrap?: boolean;
};

/** The preview (who spoke first: "Wug: …") or a setting's consequence, 14/20 ink-2. */
export function ListRowDescription({
  className,
  render,
  wrap = false,
  ...props
}: ListRowDescriptionProps) {
  const { description } = listRow({ wrap });
  const defaultProps: SlotElementProps<"span"> = {
    "data-slot": "list-row-description",
    className: description({ className }),
  };

  return useRender({
    defaultTagName: "span",
    render,
    props: mergeProps<"span">(defaultProps, props),
  });
}

export type ListRowMetaProps = useRender.ComponentProps<"span">;

/** Machine-written facts in Space Mono 12, ink-3: the time, a gray count. */
export function ListRowMeta({ className, render, ...props }: ListRowMetaProps) {
  const { meta } = listRow();
  const defaultProps: SlotElementProps<"span"> = {
    "data-slot": "list-row-meta",
    className: meta({ className }),
  };

  return useRender({
    defaultTagName: "span",
    render,
    props: mergeProps<"span">(defaultProps, props),
  });
}

export type ListRowValueProps = useRender.ComponentProps<"span">;

/** A setting's current value on the right, 15/20 ink-3, at most 45% of the row. */
export function ListRowValue({ className, render, ...props }: ListRowValueProps) {
  const { value } = listRow();
  const defaultProps: SlotElementProps<"span"> = {
    "data-slot": "list-row-value",
    className: value({ className }),
  };

  return useRender({
    defaultTagName: "span",
    render,
    props: mergeProps<"span">(defaultProps, props),
  });
}

export type ListRowChevronProps = useRender.ComponentProps<"span">;

/** The ink-3 arrow of a row that opens another page. */
export function ListRowChevron({ className, render, ...props }: ListRowChevronProps) {
  const { chevron } = listRow();
  const defaultProps: SlotElementProps<"span"> = {
    "data-slot": "list-row-chevron",
    "aria-hidden": true,
    className: chevron({ className }),
    children: <ChevronRight />,
  };

  return useRender({
    defaultTagName: "span",
    render,
    props: mergeProps<"span">(defaultProps, props),
  });
}

export type ListRowAccordionProps<Value = unknown> = Omit<
  Accordion.Root.Props<Value>,
  "className" | "loopFocus" | "orientation"
> & {
  className?: string;
};

/**
 * A `ListRowGroup` whose rows expand in place (Base UI `Accordion.Root`): the
 * same card, with `data-slot="list-row-group"`. One item is open at a time
 * unless you pass `multiple`; `value`, `defaultValue` and `onValueChange` take
 * the open items' values. Ordinary `ListRow`s may sit between the items.
 */
export function ListRowAccordion<Value = unknown>({
  className,
  ...props
}: ListRowAccordionProps<Value>) {
  const { group } = listRow();

  return (
    <Accordion.Root<Value> data-slot="list-row-group" className={group({ className })} {...props} />
  );
}

export type ListRowAccordionItemProps = Omit<Accordion.Item.Props, "className"> & {
  className?: string;
};

/**
 * One row that expands in place: a `ListRowAccordionTrigger` and its
 * `ListRowAccordionPanel`. It draws the settings line above it, as a `plain`
 * row does, and `value` names it in the accordion's value.
 */
export function ListRowAccordionItem({ className, ...props }: ListRowAccordionItemProps) {
  const { accordionItem } = listRow();

  return (
    <Accordion.Item
      data-slot="list-row-accordion-item"
      className={accordionItem({ className })}
      {...props}
    />
  );
}

export type ListRowAccordionTriggerProps = Omit<Accordion.Trigger.Props, "className"> & {
  className?: string;
  /** The level of the heading that holds the trigger: 4 by default, one
   *  under a `ListRowGroupHeading` (an `h3`). */
  headingLevel?: 2 | 3 | 4 | 5 | 6;
};

/**
 * The row that opens its panel: a `plain` `ListRow` in a heading, a `button`
 * with `aria-expanded`. Children as in any row (`ListRowIcon`, `ListRowBody`,
 * `ListRowValue`); it draws the trailing `ListRowChevron` itself, pointing
 * down, so the row reads as one that opens in place and not one that pushes a
 * page (whose chevron points right); it turns to point up while the panel is
 * open (`data-panel-open`). Open draws no fill: the chevron is the one signal.
 */
export function ListRowAccordionTrigger({
  className,
  headingLevel = 4,
  render,
  children,
  ...props
}: ListRowAccordionTriggerProps) {
  const { accordionHeader, accordionChevron } = listRow();
  const Heading = `h${headingLevel}` as const;

  return (
    <Accordion.Header
      data-slot="list-row-accordion-header"
      className={accordionHeader()}
      render={<Heading />}
    >
      <Accordion.Trigger
        render={render ?? <ListRow variant="plain" />}
        className={className}
        {...props}
      >
        {children}
        <ListRowChevron className={accordionChevron()}>
          <ChevronDown />
        </ListRowChevron>
      </Accordion.Trigger>
    </Accordion.Header>
  );
}

export type ListRowAccordionPanelProps = Omit<Accordion.Panel.Props, "className"> & {
  className?: string;
};

/**
 * What a row opens, right under it: it opens at once, with no height
 * animation, and its content starts on the trigger's text (48px, past a 20px
 * `ListRowIcon`; set `[--list-row-panel-start:16px]` on the item when the
 * trigger has no icon), 16px from the right, with the settings inset under it
 * and none above. A `region` labelled by its trigger.
 */
export function ListRowAccordionPanel({ className, ...props }: ListRowAccordionPanelProps) {
  const { accordionPanel } = listRow();

  return (
    <Accordion.Panel
      data-slot="list-row-accordion-panel"
      className={accordionPanel({ className })}
      {...props}
    />
  );
}
