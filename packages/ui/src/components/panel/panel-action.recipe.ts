import { barButtonHit, barIconInset } from "../../lib/head-edges";
import { tv } from "../../lib/tv";

const panelActionBase = tv({
  base: [
    "relative inline-flex w-auto shrink-0 items-center justify-center",
    "overflow-visible font-sans leading-none tabular-nums select-none outline-none",
    "[&>svg]:pointer-events-none [&>svg]:shrink-0",
    "h-(--bar-button-size) min-w-(--bar-button-size) rounded-(--bar-button-radius) border-[1.5px] border-transparent bg-transparent py-0",
    // The bar button's metrics: on a desktop (from 768px with a mouse or
    // trackpad) 28 (`bar-button-size`) with an 18px glyph (`bar-icon-size`),
    // by touch from 768px 36 with a 20px glyph, as the apps draw it, each
    // keeping a 44px hit area through the overhang; on a phone the 44px
    // button, its tap target, with no overhang.
    // The ::after is placed from inside the 1.5px border, so it reaches that
    // far too. From 768px the padding is what the bar button leaves around
    // its icon inside the 1.5px border, so an icon-only action is the bar
    // button's size with either pointer.
    "px-2 md:px-[calc((var(--bar-button-size)-var(--bar-icon-size)-3px)/2)]",
    barButtonHit,
    "text-foreground",
    "hover:bg-fill-medium active:bg-fill-medium",
    "focus-visible:shadow-focus",
    "[&>svg]:size-(--bar-icon-size)",
    barIconInset,
  ],
});

export const panelAction = tv({
  extend: panelActionBase,
  base: [
    "whitespace-nowrap",
    "disabled:pointer-events-none disabled:transform-none",
    "gap-1.5 text-control font-bold",
    "disabled:bg-transparent disabled:text-foreground-disabled disabled:opacity-100",
    "select-none aria-pressed:border-sticker-ink aria-pressed:bg-selected aria-pressed:text-sticker-ink aria-pressed:ring-[1.5px] aria-pressed:ring-sticker-edge",
    "aria-pressed:active:overlay-sticker-medium",
    "open-popover:border-sticker-ink open-popover:bg-selected open-popover:text-sticker-ink open-popover:ring-[1.5px] open-popover:ring-sticker-edge",
    "open-popover:active:overlay-sticker-medium",
    "open-menu:bg-fill-medium",
  ],
});

export const panelToggleAction = tv({
  extend: panelActionBase,
  base: [
    "data-disabled:pointer-events-none data-disabled:transform-none",
    "gap-1.5 text-control font-bold",
    "data-disabled:bg-transparent data-disabled:text-foreground-disabled data-disabled:opacity-100",
    "select-none data-pressed:border-sticker-ink data-pressed:bg-selected data-pressed:text-sticker-ink data-pressed:ring-[1.5px] data-pressed:ring-sticker-edge",
    "data-pressed:active:overlay-sticker-medium",
  ],
});
