import { clsx } from "cnfast";
import type { ClassValue } from "cnfast";
import { extendTailwindMerge } from "tailwind-merge";

// `shadow-float` / `shadow-sticker` / `shadow-focus` are custom shadow
// *geometry* utilities; without this they would be classified as shadow
// colors and stop conflicting with `shadow-[...]`.
// `text-field` / `font-field` are the field metric axis utilities. Without
// registering them tailwind-merge cannot classify them: `text-field` falls into
// text *color* and `font-field` into font *family*, so neither conflicts with a
// recipe's `text-sm` / `text-[13px]` / `font-bold`. Both classes then survive the
// merge and the winner is decided by stylesheet emission order — which is why
// the axis appeared to apply to font-weight but not font-size. Same failure
// shape as the shadows above.
// `h-control`, `size-control-icon` and the other control metric utilities
// read the control axis from the theme's spacing; without registering them
// tailwind-merge does not see `h-control` and `h-8` as the same property.
// `min-h-option` and `py-option-inset` are the option metric axis, likewise,
// and `py-timeline-row`, `pt-timeline-lead` and the other timeline steps, and
// the component sizes shared with the apps (`h-control-small`, `size-row-action`, `min-h-list-row`,
// `py-list-row-inset`, `w-avatar-column`, ...).
// The hover overlays (`overlay-subtle`, `overlay-medium`, ...) paint
// background-image: registered there, a later `hover:bg-none` or another
// tier's overlay replaces them instead of both surviving.
// The content fades (`mask-fade-b`, `mask-fade-x`, ...) set mask-image and
// `opacity-dimmed` sets opacity: registered, they replace a `mask-[...]` or an
// `opacity-60` instead of both surviving.
// `max-h-popup-list` is a list popup's height cap (styles.css, lib/list-popup.ts):
// registered, an app's `max-h-80` on a menu replaces it instead of both surviving.
// The layer names (`z-raised`, `z-popup`, ..., styles.css) set z-index:
// registered, an app's `z-40` on a positioner replaces raft-ui's `z-popup`
// instead of both surviving and the stylesheet order picking one.
/** The `--z-index-*` names of styles.css, in order (design/foundations/elevation.md#layer-order). */
export const Z_INDEX_NAMES = [
  "below",
  "base",
  "raised",
  "control",
  "sticky",
  "float",
  "chrome",
  "cover",
  "app",
  "scrollbar",
  "popup",
  "dialog",
  "dialog-layer",
  "lightbox",
  "toast",
  "drag",
];

const twMerge = extendTailwindMerge({
  extend: {
    theme: {
      spacing: [
        "control",
        "control-cta",
        "control-icon",
        "control-hit",
        "control-embedded",
        "embedded-inset",
        "option",
        "option-inset",
        "icon-inset",
        "timeline-message",
        "timeline-section",
        "timeline-row",
        "timeline-turn",
        "timeline-lead",
        "timeline-end",
        "timeline-start",
        "control-small",
        "control-compact",
        "row-action",
        "list-row",
        "list-row-inset",
        "avatar-column",
        "avatar-column-gap",
        "list-toolbar",
        "list-toolbar-air",
      ],
    },
    classGroups: {
      shadow: [{ shadow: ["float", "sticker", "focus"] }],
      rounded: [{ rounded: ["sticker", "chip", "control", "container", "dialog"] }],
      "font-size": [
        {
          text: [
            "field",
            "card-title",
            "hero",
            "display",
            "title",
            "headline",
            "body",
            "subhead",
            "callout",
            "footnote",
            "caption",
            "label",
            "mono-meta",
            "mono-code",
            "control",
          ],
        },
      ],
      "font-weight": [{ font: ["field", "card-title"] }],
      "mask-image": [{ "mask-fade": ["t", "t-edge", "b", "b-edge", "x"] }],
      opacity: [{ opacity: ["dimmed"] }],
      "max-h": [{ "max-h": ["popup-list"] }],
      z: [{ z: Z_INDEX_NAMES }],
      "bg-image": [{ overlay: ["subtle", "medium", "sticker-medium", "frame-medium"] }],
    },
  },
});

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export type { ClassValue };
