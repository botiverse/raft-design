import { headEdgePull, listColumnMargin } from "../../lib/head-edges";
import { tv } from "../../lib/tv";

export const sidebarRecipe = tv({
  slots: {
    sidebarRoot: [
      "relative flex size-full min-h-0  select-none flex-col",
      listColumnMargin,
      "bg-layer-sidebar text-foreground max-md:bg-layer-canvas",
      "border-line-seam md:border-r",
    ],
    sidebarHeader: [
      "flex items-center",
      "h-(--shell-header-height,var(--header-height)) shrink-0 gap-2 border-b border-line-seam px-(--column-margin)",
      "bg-layer-sidebar text-foreground",
      "max-md:bg-layer-frame max-md:text-foreground-on-frame max-md:select-none",
      headEdgePull,
      "[@media(max-height:600px)]:h-(--header-height-short)",
    ],
    sidebarHeaderMask: ["pointer-events-none absolute inset-x-0 top-0 z-below hidden"],
    sidebarHeaderMaskLayer: ["absolute inset-x-0 top-0"],
    sidebarHeaderTitle: [
      "truncate font-bold",
      "font-sans text-headline text-foreground max-md:text-foreground-on-frame",
    ],
    sidebarGroupLabel: [
      "px-5 pt-4 pb-0 md:pointer-fine:px-(--sidebar-glyph-axis) md:pointer-fine:pt-2",
      "font-sans text-footnote font-bold normal-case tracking-normal text-foreground-hint",
    ],
    sidebarBody: [
      "relative flex min-h-0 flex-1 overflow-hidden",
      "bg-layer-sidebar max-md:bg-layer-canvas",
    ],
    sidebarContent: ["relative flex min-h-0 min-w-0 flex-1"],
    // Native on the phone path only, an allowed exception (scroll-area.md#native-scrolling);
    // on a desktop the same classes go on a ScrollArea.
    sidebarViewport: ["size-full min-h-0  flex-1 overflow-x-hidden overflow-y-auto"],
    sidebarContentInner: ["min-h-full min-w-0 w-full", "pt-2 pb-(--sidebar-content-bottom,8px)"],
  },
});
