import { tv } from "../../lib/tv";

export const scrubber = tv({
  slots: {
    root: ["relative flex w-full min-w-0 touch-none flex-col select-none"],
    markers: ["relative z-raised h-2.5 w-full"],
    marker: [
      "absolute top-0 size-2 -translate-x-1/2 rounded-[1px] outline-none",
      "bg-(--scrubber-marker,var(--foreground-muted)) inset-ring-1 inset-ring-sticker-ink",
      "aria-current:bg-info",
      "after:absolute after:-inset-2 after:content-[''] pointer-coarse:after:-inset-3",
      "cursor-pointer focus-visible:shadow-focus",
    ],
    draftMarker: [
      "absolute top-0 size-2 -translate-x-1/2 rounded-[1px] outline-none",
      "bg-transparent inset-ring-[1.5px] inset-ring-foreground-muted",
      "aria-current:inset-ring-info",
      "after:absolute after:-inset-2 after:content-[''] pointer-coarse:after:-inset-3",
      "cursor-pointer focus-visible:shadow-focus",
    ],
    control: [
      "relative flex h-4 w-full items-center",
      "cursor-pointer data-disabled:cursor-not-allowed",
      "after:absolute after:inset-x-0 after:-inset-y-1 after:content-[''] pointer-coarse:after:-inset-y-3.5",
    ],
    track: ["relative h-1.5 w-full rounded-sticker", "bg-(--scrubber-track,var(--fill-medium))"],
    buffered: [
      "pointer-events-none absolute inset-y-0 left-0 rounded-sticker",
      "bg-(--scrubber-buffered,var(--ink-16))",
    ],
    indicator: ["rounded-sticker bg-info inset-ring-[1.5px] inset-ring-sticker-ink"],
    thumb: [
      "z-raised size-3.5 rounded-full outline-none",
      "bg-sticker-paper inset-ring-[1.5px] inset-ring-sticker-ink",
      "has-focus-visible:shadow-focus",
      "data-disabled:hidden",
    ],
  },
});
