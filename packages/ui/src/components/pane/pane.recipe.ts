import { tv } from "../../lib/tv";

export const pane = tv({
  slots: {
    root: ["relative flex min-h-0 min-w-0 flex-1 flex-col bg-layer-canvas"],
    toolRow: [
      "flex h-11 min-w-0 shrink-0 items-center gap-1 px-2",
      "border-b border-line-hairline bg-layer-canvas",
    ],
    toolbar: ["min-w-0 flex-1 gap-1"],
    menu: ["max-w-80 min-w-60"],
    body: ["relative min-h-0 flex-1 overflow-hidden"],
  },
});
