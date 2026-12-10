import { tv } from "../../lib/tv";

// Two densities. On a phone and on a touch screen (everything not
// `md:pointer-fine:`) the bar is as tall as a head and holds a head's
// buttons: bar buttons (`bar-button-size`, 44px, 36 by touch from 768px,
// `bar-button-radius`) side by side, each its own tap, showing their icons
// alone with no chevrons, at a head's icon size (`bar-icon-size`, 22px, 20 by
// touch from 768px). With a mouse on a desktop
// they are `md` ghost buttons (34px) 4px apart with their labels and 16px
// icons, kept when a label gives way; × keeps `icon-md`'s 18px. 44px tall in
// all. What doesn't fit gives way in the steps SelectionToolbar measures
// (fit-toolbar): `data-fit-label` turns an action into an icon square (and
// the hint into screen-reader text), `data-fit-more` moves it into More.
// Disabled, an action showing its icon alone is a frameless icon button: only
// its icon greys, with no sunken box, which would read as pressed; with its
// label it keeps a disabled button's fill (design/foundations/states.md).
// The first and last direct children's hit areas reach the frame's edge.
// A toolbar that starts with a checkbox (SelectionToolbarItem) insets it
// so the checkbox sits as far from the frame as ×'s icon does at the end:
// the air plus half of what a button holds around its icon (13px with a
// mouse, 17px on a phone, 14px by touch from 768px; stdrc,
// #proj-raft-ui:d3e24e8d).
export const selectionToolbar = tv({
  slots: {
    dock: [
      "pointer-events-none absolute inset-x-0 bottom-0 z-float flex justify-center",
      "px-5 pb-[calc(--spacing(3)+env(safe-area-inset-bottom))]",
      "*:pointer-events-auto",
    ],
    root: [
      "w-fit gap-0 md:pointer-fine:gap-1",
      "h-(--header-height) px-(--header-air) py-0",
      "*:data-selection-toolbar-item:first:ml-[calc((var(--bar-button-size)-var(--bar-icon-size))/2)]",
      "md:pointer-fine:*:data-selection-toolbar-item:first:ml-[calc((var(--control-height)-var(--control-icon-size))/2)]",
      "rounded-container bg-layer-popover ring-1 ring-line-seam shadow-float",
      "select-none",
      "**:data-[slot=button]:after:inset-x-[-1.5px] md:pointer-fine:**:data-[slot=button]:after:inset-x-[-3px]",
      "*:data-[slot=button]:first:after:-left-[(var(--header-air)+1.5px)] *:data-[slot=button]:last:after:-right-[(var(--header-air)+1.5px)]",
    ],
    count: [
      "shrink-0 pr-0 pl-2 md:pointer-fine:px-2",
      "whitespace-nowrap text-callout font-bold text-foreground tabular-nums",
    ],
    countValue: ["font-mono"],
    hint: [
      "shrink-0 pr-1 whitespace-nowrap text-caption text-foreground-hint",
      "data-fit-label:sr-only",
    ],
    actions: ["gap-0 md:pointer-fine:gap-1"],
    action: [
      "[&_svg:not([class*='size-'])]:size-(--bar-icon-size) md:pointer-fine:[&_svg:not([class*='size-'])]:size-4",
      "size-(--bar-button-size) justify-center px-0 after:inset-y-[-1.5px]",
      "rounded-(--bar-button-radius) md:pointer-fine:rounded-control",
      "md:pointer-fine:w-auto md:pointer-fine:pr-3 md:pointer-fine:pl-2.5",
      "md:pointer-fine:data-fit-label:w-(--control-height) md:pointer-fine:data-fit-label:px-0",
      "data-fit-more:hidden",
      "disabled:border-transparent disabled:bg-transparent aria-disabled:not-data-[loading=true]:border-transparent aria-disabled:not-data-[loading=true]:bg-transparent",
      "md:pointer-fine:not-data-fit-label:disabled:border-line-hairline md:pointer-fine:not-data-fit-label:disabled:bg-fill-muted",
      "md:pointer-fine:not-data-fit-label:aria-disabled:not-data-[loading=true]:border-line-hairline md:pointer-fine:not-data-fit-label:aria-disabled:not-data-[loading=true]:bg-fill-muted",
    ],
    actionLabel: ["sr-only md:pointer-fine:not-sr-only md:pointer-fine:in-data-fit-label:sr-only"],
    actionChevron: [
      "-ml-1 hidden size-3 md:pointer-fine:block md:pointer-fine:in-data-fit-label:hidden",
    ],
    more: [
      "hidden data-fit-shown:inline-flex",
      "[&_svg:not([class*='size-'])]:size-(--bar-icon-size) md:pointer-fine:[&_svg:not([class*='size-'])]:size-4",
      "size-(--bar-button-size) px-0 after:inset-y-[-1.5px]",
      "rounded-(--bar-button-radius) md:pointer-fine:rounded-control",
      "md:pointer-fine:w-(--control-height)",
    ],
    close: [
      "[&_svg:not([class*='size-'])]:size-(--bar-icon-size)",
      "size-(--bar-button-size) after:inset-y-[-1.5px]",
      "rounded-(--bar-button-radius) md:pointer-fine:rounded-control",
    ],
  },
  variants: {
    menu: {
      true: { action: "md:pointer-fine:pr-2.5" },
    },
  },
});
