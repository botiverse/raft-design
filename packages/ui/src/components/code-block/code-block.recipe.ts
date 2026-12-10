import { tv } from "../../lib/tv";

export const codeBlock = tv({
  slots: {
    root: [
      "group/code-block relative my-2 min-w-0",
      "[--code-block-header-height:--spacing(10)]",
      "overflow-clip px-0 pb-0",
      "rounded-container border border-line-hairline bg-layer-code text-foreground",
    ],
    header: [
      "flex h-(--code-block-header-height) items-center",
      "gap-2 border-b border-line-hairline pr-[calc(var(--control-embedded-inset)-1px)] pl-3",
      "font-mono text-mono-meta text-foreground-hint",
    ],
    title: ["min-w-0 flex-1 truncate font-mono", "text-mono-meta"],
    actions: [
      "ml-auto flex items-center gap-1",
      // In the body: in the code's own cell, over it at the top right, 6px
      // from the frame's corner (the margins reach into the body's padding),
      // on the code's own surface so no text shows through, with 8px of it
      // before the buttons. The code keeps the whole width under them, and
      // the cell is tall enough for them, with 6px under them.
      "[[data-slot=code-block-body]>&]:z-raised [[data-slot=code-block-body]>&]:self-start [[data-slot=code-block-body]>&]:justify-self-end",
      "[[data-slot=code-block-body]>&]:my-[calc(var(--control-embedded-inset)-0.5rem-1px)] [[data-slot=code-block-body]>&]:mr-[calc(var(--control-embedded-inset)-0.75rem-1px)]",
      "[[data-slot=code-block-body]>&]:rounded-control [[data-slot=code-block-body]>&]:bg-layer-code [[data-slot=code-block-body]>&]:pl-2",
      // With a mouse they appear while the pointer is on the block or focus is
      // in it, at once (no fade); a touch screen has no hover, so they stay.
      "pointer-fine:[[data-slot=code-block-body]>&]:opacity-0",
      "pointer-fine:group-hover/code-block:[[data-slot=code-block-body]>&]:opacity-100",
      "pointer-fine:group-focus-within/code-block:[[data-slot=code-block-body]>&]:opacity-100",
    ],
    corner: [
      "pointer-events-none absolute z-raised size-1",
      "data-[y=top]:top-0 data-[y=bottom]:bottom-0",
      "data-[x=left]:left-0 data-[x=right]:right-0",
      "hidden",
    ],
    body: [
      // One column. The actions and the code right after them share the
      // first row, the actions over the code; anything else in the body (a
      // "Show all" under the code) takes a row of its own below.
      "relative grid min-w-0 grid-cols-[minmax(0,1fr)] items-start *:col-start-1",
      "*:data-[slot=code-block-actions]:row-start-1 [&>[data-slot=code-block-actions]+*]:row-start-1",
      // Native scroll, an allowed exception (scroll-area.md#native-scrolling): the
      // `<pre>` holds phrasing content only, and is often the highlighter's own.
      "p-4 font-mono [&_pre]:overflow-x-auto",
      "[&_pre]:outline-none [&_pre]:focus-visible:keyboard:inset-ring-2 [&_pre]:focus-visible:keyboard:inset-ring-foreground",
      "px-3 py-2 text-mono-code text-foreground",
      "[&_pre_span]:text-(--shiki-light,currentColor)",
      "dark:[&_pre_span]:text-(--shiki-dark,currentColor)",
    ],
    action: [
      "inline-flex shrink-0 items-center justify-center",
      "focus-visible:outline-none",
      "size-8 rounded-chip md:pointer-fine:size-control md:pointer-fine:rounded-control text-foreground",
      "hover:bg-fill-medium active:bg-fill-medium",
      "focus-visible:ring-0 focus-visible:shadow-focus",
      "[&_svg:not([class*='size-'])]:size-4.5",
    ],
    wrapToggle: [
      "inline-flex shrink-0 items-center justify-center",
      "focus-visible:outline-none",
      "size-control-small rounded-chip md:pointer-fine:rounded-control border-[1.5px] border-transparent text-foreground",
      "hover:bg-fill-medium active:bg-fill-medium",
      "data-pressed:border-sticker-ink data-pressed:bg-selected data-pressed:text-sticker-ink data-pressed:ring-[1.5px] data-pressed:ring-sticker-edge",
      "data-pressed:hover:bg-selected data-pressed:active:bg-selected data-pressed:active:overlay-sticker-medium",
      "focus-visible:shadow-focus",
      "[&_svg:not([class*='size-'])]:size-4.5",
    ],
    preWrap: ["whitespace-pre-wrap wrap-anywhere"],
  },
});
