import { tv } from "../../lib/tv";

export const tasksPanel = tv({
  slots: {
    // The panel is the container its toolbar switches on: a task column can
    // be 360px on a wide window (design/patterns/responsive.md#switch-on-the-regions-width).
    root: [
      "@container/tasks flex min-h-0 min-w-0 flex-1 flex-col",
      "bg-layer-canvas text-foreground",
    ],
    toolbar: [
      "grid shrink-0 grid-cols-[minmax(0,1fr)_auto] items-center gap-2",
      "@min-md/tasks:flex @min-md/tasks:flex-wrap @min-md/tasks:items-center @min-md/tasks:justify-between",
      // 16px sides in a narrow panel, the surface inset in a wide one (20px;
      // 16px with a mouse): by the panel's width like its layout, not the window's.
      // The toolbar over a list: 8px above and below its small controls and
      // between its lines, 49px with its seam on a phone and a touch screen.
      "min-h-list-toolbar border-b border-line-seam bg-layer-canvas px-(--surface-inset) py-list-toolbar-air",
      // The 8px is measured on the controls, a segment of Board / List
      // included: its track is a tint behind the segments, so its 3px inset
      // takes 3px of the air above and below and the line stays 49px.
      "**:data-[slot=segmented-control]:my-[-3px]",
      // On a desktop, once the panel is wide enough for every part on one
      // row (40rem: New Task, the filters and Board / List), the row is a
      // header: 44 with its seam, its controls (34px buttons and segments)
      // centred in it. Narrower, it stacks or can
      // wrap onto two rows, so it keeps its air.
      // web-only: the desktop's one-row toolbar is a header, its controls centred in 44px
      "md:pointer-fine:@min-[40rem]/tasks:py-0",
      "@max-md/tasks:px-4",
    ],
    toolbarGroup: ["flex flex-wrap items-center gap-2"],
    toolbarNewTask: [
      "col-start-1 row-start-1 justify-self-start",
      "flex flex-wrap items-center gap-2",
    ],
    toolbarFilters: [
      "col-span-2 row-start-2 min-w-0",
      "only:col-auto only:row-auto",
      "@min-md/tasks:mr-auto",
      "flex flex-wrap items-center gap-2",
    ],
    toolbarView: ["col-start-2 row-start-1 justify-self-end", "flex flex-wrap items-center gap-2"],
    toolbarLabel: [
      "inline-flex items-center",
      "[&_svg]:size-3.5 [&_svg]:shrink-0 [&>svg:last-child]:size-3",
      "h-control-small gap-1.5 rounded-control px-2.5",
      "bg-transparent inset-ring inset-ring-line-seam",
      "font-sans text-footnote font-semibold text-foreground-muted whitespace-nowrap",
    ],
    viewport: [
      "min-h-0 flex-1 p-4",
      "pb-[calc(1rem+env(safe-area-inset-bottom,0px))]",
      "bg-layer-canvas px-(--surface-inset)",
      "@max-md/tasks:px-4",
    ],
    empty: ["flex h-full flex-col items-center justify-center"],
  },
});
