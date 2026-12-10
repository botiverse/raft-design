import { tv } from "../../lib/tv";

export const paneDropOverlay = tv({
  slots: {
    root: [
      "pointer-events-none",
      "transition-[left,top,width,height] duration-120 ease-(--motion-drag-settle-easing,ease-out)",
    ],
    place: ["absolute inset-1 size-auto rounded-control bg-fill-strong"],
    words: ["absolute inset-0 flex items-center justify-center p-2"],
    chip: [
      "rounded-control px-2.5 py-1",
      "text-callout font-medium",
      "bg-layer-hud text-foreground-on-hud shadow-float selection-on-dark",
    ],
  },
  variants: {
    portal: {
      true: { root: "fixed z-drag" },
      false: { root: "absolute" },
    },
  },
});
