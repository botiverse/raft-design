import { tv } from "../../lib/tv";
import { onSheetSurface } from "../panel/panel.recipe";

/**
 * How long a page takes to slide in or out, with `ease-slide`: within the
 * 220ms to 380ms of a slide (motion.md, Usage).
 */
export const PANEL_STACK_SLIDE_MS = 300;

/**
 * The pages share one grid cell, the later one over the earlier, so a pushed
 * page covers its parent and its parent keeps its layout and its scroll
 * position under it. Each page is its own stacking context (`isolate`), so
 * nothing of its parent's, such as a sticky PanelHeader's z-index, shows
 * through it while it slides. A page below the current one turns `invisible` only once
 * the slide over it has ended (its visibility transitions while it hides), and
 * at once with reduced motion. It shows again at once when its child pops: a
 * transition would keep it hidden for its first frame, and focus can't go
 * back to its row while it is hidden.
 */
export const panelStack = tv({
  slots: {
    root: ["relative grid min-h-0 flex-1 grid-cols-1 grid-rows-[minmax(0,1fr)]", "overflow-hidden"],
    page: [
      "col-start-1 row-start-1 isolate flex min-h-0 min-w-0 flex-col",
      "bg-layer-canvas",
      ...onSheetSurface,
      "transition-[translate] duration-300 ease-slide motion-reduce:transition-none",
      "data-enter:starting:translate-x-full rtl:data-enter:starting:-translate-x-full",
      "data-below:invisible data-below:transition-[translate,visibility] motion-reduce:data-below:transition-none",
      "data-exiting:pointer-events-none data-exiting:translate-x-full rtl:data-exiting:-translate-x-full",
      "[&_[data-panel-stack-heading]:focus]:outline-none",
    ],
  },
});
