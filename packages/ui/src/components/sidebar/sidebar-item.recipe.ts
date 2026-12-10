import { listCell, listCellStates } from "../../lib/list-cell";
import { tv } from "../../lib/tv";

export const sidebarItemRecipe = tv({
  slots: {
    // The tone sets the name's ink, which the title inherits: muted is ink-2,
    // away (offline, not joined) ink-3. The yellow sticker keeps its own ink.
    // The row is a list cell (lib/list-cell.ts): it runs the sidebar's full
    // width, `row-height` tall (38px), and its states are drawn on the inset shape, as tall
    // as the row. SidebarList spaces the rows 2px apart and pads its ends by 8px.
    // The content sits 12px inside the shape on both sides (--cell-pad-x,
    // 20px from the row's edges): the icon or avatar and the count, @ sticker
    // or time never touch the shape. The count's and the @ sticker's 1px
    // outer edge (a labeled sticker under 24px: shape.md#stroke-widths)
    // leaves 11px of the shape around its ink.
    // Below md the row is a phone list of places (Home, Members, Settings):
    // at least 44px for a finger, in the ListRow title type (16/24 600).
    // 10px top and bottom centres one 24px line in 44, so a wrapping row
    // starts its first line where a one-line row's sits.
    sidebarItem: [
      "group/sidebar-item flex w-full items-center text-left select-none",
      listCell,
      "h-(--row-height) gap-2 rounded-none border-0 py-0",
      // A long sidebar (hundreds of channels) laid out every row on each
      // relayout: 115ms per relayout at 300 rows. Off-screen rows skip layout
      // and paint. Until a row is first laid out, its content box is one line
      // tall (1lh), so a one-line row is exactly as tall as a laid-out one
      // inside whatever padding it has (the phone's 10px, a wrapping row's
      // centring padding); `auto` then keeps the measured height, for a row
      // whose text wraps.
      // Paint containment clips at the row's box, so the margin keeps the
      // selected sticker's 1.5px outer edge, which reaches past the row's top
      // and bottom into the list's 2px gap; where the margin isn't supported,
      // rows lay out as before rather than lose that edge.
      "supports-[overflow-clip-margin:2px]:[content-visibility:auto] [overflow-clip-margin:2px]",
      "[contain-intrinsic-block-size:auto_1lh]",
      // With a mouse the glyph is a 16px column on the glyph axis and the text
      // starts on the text axis; a 19px avatar hangs 3px into the gap.
      "md:pointer-fine:*:data-[slot=avatar]:mr-[-3px]",
      "md:py-0 md:[@media(max-height:600px)]:py-0",
      "max-md:h-auto max-md:min-h-11 max-md:py-2.5",
      "font-sans text-subhead font-medium text-foreground",
      "max-md:text-body max-md:font-semibold",
      "data-active:font-bold data-active:text-sticker-ink",
      "data-active:before:bg-selected data-active:before:inset-ring-[1.5px] data-active:before:inset-ring-sticker-ink data-active:before:ring-[1.5px] data-active:before:ring-sticker-edge",
      "not-data-active:data-[tone=muted]:text-foreground-muted not-data-active:data-[tone=away]:text-foreground-hint",
    ],
    sidebarItemIcon: [
      "flex shrink-0 items-center justify-center",
      "[&>svg]:shrink-0",
      "size-[19px] md:pointer-fine:size-4 text-foreground-hint [&>svg]:size-4 [&>svg]:stroke-2",
      "group-data-active/sidebar-item:text-sticker-ink",
    ],
    sidebarItemChannelIcon: [
      "flex shrink-0 items-center justify-center",
      "[&_svg]:shrink-0",
      "size-[19px] md:pointer-fine:size-4 text-foreground-hint [&_svg]:size-4 [&_svg]:stroke-2",
      "group-data-active/sidebar-item:text-sticker-ink",
    ],
    sidebarItemContent: ["has-[>[data-slot=sidebar-item-meta-icon]]:items-center"],
    // The name comes first: a description after it gives up its room before
    // the name does (it shrinks a thousand times faster), so the name only
    // ellipsizes once the description has gone.
    sidebarItemTitle: [
      "block min-w-0 shrink truncate",
      "group-data-[tone=unread]/sidebar-item:font-bold",
    ],
    sidebarItemSubtitle: [
      "block min-w-0 flex-1 truncate",
      "shrink-1000 text-footnote font-normal text-foreground-muted",
      "group-data-active/sidebar-item:text-sticker-ink",
    ],
    // The meta and the name are one line of two sizes and faces, so the
    // meta's letters stand on the name's baseline
    // (alignment.md#text-of-different-sizes-on-one-line). Both are centered
    // in the row, and a centered text's baseline sits (ascent - descent) / 2
    // below the middle: Space Grotesk's is 0.692em, Space Mono's 0.759em, so
    // the 12px meta stood 1px above a phone's 16px name (0.3px beside a
    // desktop's 14px). It moves down by the difference; a wrapping row sets
    // its texts at the top instead and is left as it was.
    sidebarItemMeta: [
      "ml-auto shrink-0",
      "translate-y-[calc((0.692*var(--text-subhead)-0.759*1em)/2)] max-md:translate-y-[calc((0.692*var(--text-body)-0.759*1em)/2)]",
      "group-data-[wrap=true]/sidebar-item:translate-y-0",
      "font-mono text-mono-meta font-normal tabular-nums text-foreground-hint",
      "group-data-active/sidebar-item:text-sticker-ink",
    ],
    sidebarItemStatus: ["shrink-0", "inline-flex items-center"],
    sidebarItemIndicator: [
      "shrink-0 items-center justify-center gap-0",
      "has-[svg]:px-0",
      "[&_svg]:shrink-0 [&_svg]:translate-y-0",
      "size-5 min-w-5 rounded-sticker border-0 p-0",
      "select-none bg-you text-sticker-ink inset-ring inset-ring-sticker-ink ring ring-sticker-edge",
      "[&_svg]:size-[13px] [&_svg]:stroke-2",
    ],
    sidebarItemMetaIcon: [
      "inline-flex size-4 shrink-0 items-center justify-center",
      "[&_svg]:shrink-0",
      "text-foreground-hint [&_svg]:size-3.5",
      "group-data-active/sidebar-item:text-sticker-ink",
    ],
    sidebarItemAside: ["flex shrink-0 items-center gap-1"],
    sidebarItemCount: [
      "shrink-0",
      "h-5 min-w-5 items-center justify-center gap-0 rounded-sticker border-0 px-1.5 py-0",
      "data-[slot=sidebar-item-count]:px-1.5",
      "bg-attention text-sticker-ink inset-ring inset-ring-sticker-ink ring ring-sticker-edge",
      "font-mono text-mono-meta font-bold tabular-nums tracking-normal",
    ],
    sidebarItemCountSeparator: ["mx-0.5 opacity-60"],
    // Words on the baseline and the icon centered: an inline-flex box whose
    // items are centered takes its baseline from its first item, here the
    // icon's bottom edge, and in a meta ("12 · 2") that made the line 2px
    // taller and set the meta's letters 1px lower than its own line.
    sidebarItemThreadCount: [
      "inline-flex items-baseline gap-0.5",
      "[&>svg]:size-3 [&>svg]:shrink-0 [&>svg]:translate-y-0 [&>svg]:self-center",
    ],
  },
  variants: {
    // A display-only row (this computer, whose action is a button inside it)
    // is no target: no hover, press or focus ring. Keyboard focus is the 2px
    // inset ring on the shape; on the selected sticker it sits inside the
    // sticker's ink edge.
    interactive: {
      true: {
        sidebarItem: [
          listCellStates,
          "data-active:active:before:overlay-sticker-medium",
          "not-data-active:focus-visible:keyboard:before:inset-ring-2 not-data-active:focus-visible:keyboard:before:inset-ring-foreground",
          "data-active:focus-visible:keyboard:before:shadow-[inset_0_0_0_3.5px_var(--foreground)]",
        ],
      },
      false: { sidebarItem: "cursor-default" },
    },
    // A row whose name may run onto more lines (a pinned row keeps the whole
    // name): it grows instead of truncating, its content hangs from the top so
    // the identity glyph stays beside the first line, and a one-line wrapping
    // row is pixel-identical to a fixed one.
    wrap: {
      false: {},
      true: {
        sidebarItem: [
          "h-auto items-start whitespace-normal",
          "min-h-(--row-height) py-[calc((var(--row-height)-20px)/2)] md:py-[calc((var(--row-height)-20px)/2)] md:[@media(max-height:600px)]:py-[calc((var(--row-height)-20px)/2)]",
          "**:data-[slot=sidebar-item-channel-icon]:h-lh **:data-[slot=sidebar-item-icon]:h-lh",
          "**:data-[slot=sidebar-item-meta-icon]:h-lh",
          // The 19px avatar (DS xs) centres on the first line the same way.
          "*:data-[slot=avatar]:mt-[calc((1lh-19px)/2)]",
        ],
      },
    },
    stacked: {
      false: {
        sidebarItemContent: "min-w-0 flex flex-1 items-baseline gap-1 text-left",
      },
      true: { sidebarItemContent: ["min-w-0 flex-1 text-left"] },
    },
  },
  defaultVariants: {
    interactive: true,
    wrap: false,
    stacked: false,
  },
});
