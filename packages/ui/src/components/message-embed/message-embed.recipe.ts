import { tv } from "../../lib/tv";

// The one place for how a card in a message looks (design/patterns/cards-in-messages.md):
// its frame and widths here, and the parts every card and item popover shares
// in `messageCard`. A card takes its frame, inset, title size and widths from
// these recipes, never its own classes: card-styles.test.ts fails on a card
// that writes them itself.
export const messageEmbed = tv({
  slots: {
    root: [
      "group block min-w-0 text-left",
      "rounded-container border border-line-hairline bg-layer-card",
      "outline-none focus-visible:shadow-focus",
      "data-[interactive=true]:hover:overlay-subtle data-[interactive=true]:active:overlay-medium",
      // The tier is the card's background, under its content, so text and
      // icons keep their ink; a cover is opaque and would hide it, so the
      // card lays the same tier over each cover too (MessageEmbedCover), in
      // the same state. A cover in a card nested in this one would take this
      // card's tier too; no card nests another this way.
      "data-[interactive=true]:hover:**:data-[slot=message-embed-cover]:before:overlay-subtle data-[interactive=true]:active:**:data-[slot=message-embed-cover]:before:overlay-medium",
      // The content runs to the frame's edges (a cover, an excerpt), so where
      // it is the frame's first or last part it takes the frame's inner
      // corner, the radius less the 1px border, and is clipped to it: square,
      // it would cover the border's arc (shape.md#inside-a-frame). The frame
      // itself never clips: the title link's ring around the whole card
      // (its ::after, cards-in-messages.md#title) draws outside it. A frame
      // restyled as a square bar (MessageQuotedPreview, data-frame="bar") has
      // no corner to follow, so its content stays square and unclipped.
      "not-data-[frame=bar]:*:data-[slot=message-embed-content]:first:rounded-t-[calc(var(--radius-container)-1px)] not-data-[frame=bar]:*:data-[slot=message-embed-content]:first:overflow-clip",
      "not-data-[frame=bar]:*:data-[slot=message-embed-content]:last:rounded-b-[calc(var(--radius-container)-1px)] not-data-[frame=bar]:*:data-[slot=message-embed-content]:last:overflow-clip",
    ],
    header: ["min-w-0", "px-3 py-2"],
    content: ["min-w-0"],
    // A picture in the card (a screenshot, a cover image, a page's first
    // lines drawn as one): an interactive card lays its hover and press tier
    // over it. The tier is the cover's ::before, so it paints over the media
    // in flow and under anything positioned laid on the cover (a badge, a
    // button), which keeps its ink. The cover takes no pointer: positioned,
    // it would paint over the title link that covers the card (its ::after)
    // and take the click, so a control laid on it sets pointer-events-auto.
    cover: [
      "relative pointer-events-none",
      "before:pointer-events-none before:absolute before:inset-0",
    ],
    footer: ["min-w-0", "px-3 py-2"],
  },
  variants: {
    // The two widths a card in a message has. An item card (it opens one
    // thing: an app link, an Artifact, an action card) is as wide as the item
    // popover, 400px (`messageCard`'s `popover`), and takes the message's
    // width on a phone, so its buttons get the room a finger needs. A content
    // card (it shows other messages: a forwarded bundle, replies) runs with
    // the message's text, up to 560px.
    size: {
      item: { root: ["w-full max-w-[400px] max-md:max-w-none"] },
      content: { root: ["w-full max-w-[560px]"] },
    },
  },
});

// The parts of a card, the same in a card in a message and in an item
// popover (PreviewCard size="item"), which draws them in its own frame.
export const messageCard = tv({
  slots: {
    // Where the card comes from: the app's icon and name, then the host.
    // Raft draws it from what it stores for the app, never from the card's
    // content, so an app's card can't pass for a person's words.
    source: [
      "flex min-w-0 items-center gap-1.5",
      "border-b border-line-hairline px-3 py-2",
      "font-sans text-caption text-foreground-muted",
    ],
    sourceIcon: [
      "inline-flex size-4 shrink-0 items-center justify-center",
      "*:size-full *:shrink-0 [&>img]:rounded-[2px] [&>img]:object-cover",
    ],
    sourceName: ["min-w-0 truncate", "font-semibold text-foreground"],
    // The host loses its start, never its end: the end is the part that says
    // where the link goes.
    sourceHost: [
      "flex min-w-0 items-baseline",
      "before:shrink-0 before:pe-1.5 before:content-['·']",
    ],
    sourceHostText: ["min-w-0 truncate"],
    // The source as a caption under a hairline at the bottom, where a
    // popover still puts it (PreviewCardFooter).
    sourceFooter: [
      "m-0 truncate",
      "border-t border-line-hairline px-3 py-2",
      "font-sans text-caption text-foreground-muted",
    ],
    // The item: an id line, the title, a row of state and details, 12px from
    // the card's edges.
    body: ["flex min-w-0 flex-col gap-1.5", "p-3"],
    eyebrow: ["m-0 truncate", "font-mono text-mono-meta text-foreground-muted"],
    // The title opens the item: up to 2 lines, and its link keeps the
    // title's ink and is underlined on hover, like a sender's name.
    title: [
      "m-0 line-clamp-2",
      "font-sans text-subhead font-bold text-foreground",
      "[&_a]:rounded-[2px] [&_a]:decoration-[1.5px] [&_a]:underline-offset-[3px] [&_a]:hover:underline",
      "[&_a]:outline-none [&_a]:focus-visible:shadow-focus",
    ],
    // The title's type alone, for a title that is one cell of a row
    // (MessageActionCardHeader).
    heading: ["font-sans text-subhead font-bold text-foreground"],
    meta: [
      "flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1",
      "m-0 font-sans text-callout text-foreground-muted",
    ],
    // A card with a preview's one line of details at its foot (an Artifact
    // card: author · time · comments, its news as accent badges, and
    // `v2 · latest v4` when it points at an older version): small and muted,
    // never wrapping. The caller writes the dots between the parts, and the
    // part that should give way first carries `truncate`. A card in a
    // conversation is there to help decide whether to open it, so its details
    // take one line (cards-in-messages.md#a-card-with-a-preview).
    metaLine: [
      "flex min-w-0 items-center gap-1.5 whitespace-nowrap",
      "m-0 font-sans text-caption text-foreground-muted",
    ],
    // The buttons at the card's bottom end: at most two, the frameless one
    // first and the bordered one last; a third and every further action go
    // in a More menu (⋯) to their left, which the card's author supplies.
    // The row wraps, so a note or a status line beside the buttons gives
    // way first, onto a line of its own. The buttons stay on one line
    // whenever the card has room for them; in a column narrower than two
    // long labels, the last goes under the first, whole: a control's label
    // is never cut and never runs past the card (responsive.md).
    actions: ["flex flex-wrap items-center justify-end gap-2", "px-3 pb-3"],
    // The same row inside a part that already sets the card's inset.
    actionRow: ["flex flex-wrap items-center justify-end gap-2"],
    // The buttons as one item of a row that also holds a status line or a
    // note, so that line wraps before the buttons do; they wrap only when
    // the card is narrower than they are.
    actionGroup: ["flex min-w-0 max-w-full flex-wrap items-center justify-end gap-2", "ms-auto"],
    // The card's inset, for a part that lays out its own content.
    inset: ["p-3"],
    // An item popover's width: the item card's 400px, and never wider than
    // the room the positioner leaves it: on a phone, the screen less its
    // collision padding on each side (elevation.md#popups).
    popover: ["w-[400px] max-w-(--available-width)"],
  },
});
