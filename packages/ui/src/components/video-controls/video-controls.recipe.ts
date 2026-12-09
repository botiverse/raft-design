import { headEdgePull } from "../../lib/head-edges";
import { tv } from "../../lib/tv";

export const videoControls = tv({
  slots: {
    root: [
      "@container/video-controls flex w-full min-w-0 flex-col gap-1",
      "text-foreground",
      "@max-[40rem]/video-controls:**:data-[slot=timecode-duration]:hidden",
    ],
    row: ["flex min-w-0 items-center", ...headEdgePull],
    spacer: ["min-w-0 flex-1"],
    button: ["shrink-0 text-current", "[&_svg:not([class*='size-'])]:size-4.5"],
  },
  variants: {
    placement: {
      docked: {
        root: ["border-t border-line-seam bg-layer-canvas", "px-3 pt-1 pb-2"],
      },
      overlay: {
        root: [
          "absolute inset-x-0 bottom-0 z-raised",
          "bg-linear-to-t from-[oklch(0_0_0/0.72)] to-transparent",
          "px-2 pt-6 pb-1",
          "text-foreground-on-hud",
          "[--scrubber-track:oklch(1_0_0/0.28)] [--scrubber-buffered:oklch(1_0_0/0.45)]",
          "[--scrubber-marker:var(--foreground-on-hud)]",
          "**:data-[slot=timecode-duration]:text-foreground-on-hud-muted",
        ],
        button: [
          "hover:bg-[oklch(1_0_0/0.16)] active:bg-[oklch(1_0_0/0.24)] open-popup:bg-[oklch(1_0_0/0.24)]",
        ],
      },
    },
    size: {
      icon: {},
      text: { button: ["px-2 font-mono text-mono-meta tabular-nums"] },
    },
  },
  defaultVariants: { placement: "docked", size: "icon" },
});
