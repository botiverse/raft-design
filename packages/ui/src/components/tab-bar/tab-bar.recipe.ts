import { tv } from "../../lib/tv";

export const tabBar = tv({
  slots: {
    root: [
      "group/tab-bar flex h-(--shell-header-height,var(--header-height)) [@media(max-height:600px)]:h-(--header-height-short) min-w-0 shrink-0 items-center gap-1",
      "border-b border-line-seam bg-layer-canvas pr-1.5 pl-(--column-margin,12px)",
    ],
    // The tab list reaches 4px past its start for the first tab's focus ring and
    // sticker edge: the area's own 4px padding keeps them inside its clip.
    area: ["relative -ml-1 flex min-w-0 flex-1 self-stretch overflow-hidden pl-1"],
    tabs: ["w-auto min-w-0 flex-[0_1_auto] self-center"],
    list: ["w-[calc(100%+8px)]"],
    divider: ["mx-1 h-5 w-px shrink-0 self-center bg-line-strong/40"],
    dropLine: ["pointer-events-none absolute inset-y-1.5 w-0.5 rounded-full bg-foreground"],
    overflow: ["relative shrink-0 gap-1 px-2"],
    overflowCount: ["font-mono text-mono-meta"],
    overflowMenu: ["max-w-80 min-w-60"],
    itemIcon: ["flex shrink-0 [&_svg]:size-4"],
    itemLabel: ["min-w-0 flex-1 truncate"],
  },
});
