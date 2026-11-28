import { tv } from "../../lib/tv";

// The quote mark: a 2px `line-seam` bar on the left and the text 10px after it
// ("The 2px bar before a quote is a mark", shape.md). Markdown's blockquote,
// MessageQuotedPreview and an action card's hint draw their bar from here, so
// every quote in Raft has the same mark.
export const quoteBar = "border-l-2 border-line-seam pl-2.5";

export const quote = tv({
  base: [
    "m-0 w-full min-w-0",
    quoteBar,
    "whitespace-pre-wrap wrap-break-word",
    "text-foreground not-italic",
  ],
});
