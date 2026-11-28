import { useCallback, useMemo, useState } from "react";
import { PaneGrid } from "@botiverse/raft-ui/wip";
import type { PaneGridCell } from "@botiverse/raft-ui/wip";

const SPLIT: PaneGridCell[] = [
  {
    id: "top",
    size: 180,
    min: 60,
    content: (
      <div className="flex size-full items-center justify-center bg-layer-canvas text-callout">
        Launch notes
      </div>
    ),
  },
  {
    id: "folded",
    size: 36,
    fixed: true,
    content: <div className="flex h-9 items-center px-3 text-footnote font-bold">vite.dev</div>,
  },
];

/**
 * The conversation and two columns of panes; the first column is split top
 * and bottom, its lower pane folded to its tab bar. Drag a seam, or focus it
 * and use the arrow keys; the sizes are the caller's, in px.
 */
export function PaneGridPreviewContent() {
  const [sizes, setSizes] = useState<Record<string, number>>({ chat: 280, left: 260, right: 240 });
  const resize = useCallback(
    (next: Record<string, number>) => setSizes((current) => ({ ...current, ...next })),
    [],
  );
  const cells = useMemo<PaneGridCell[]>(
    () => [
      {
        id: "chat",
        size: sizes.chat!,
        min: 160,
        content: (
          <div className="flex size-full items-center justify-center bg-layer-canvas text-callout">
            #launch-week
          </div>
        ),
      },
      {
        id: "left",
        size: sizes.left!,
        min: 160,
        content: <PaneGrid orientation="vertical" layoutKey="left-split" cells={SPLIT} />,
      },
      {
        id: "right",
        size: sizes.right!,
        min: 160,
        content: (
          <div className="flex size-full items-center justify-center bg-layer-canvas text-callout">
            #25 Ship the tab bar
          </div>
        ),
      },
    ],
    [sizes],
  );
  return (
    <div className="h-64 w-full max-w-3xl overflow-hidden rounded-container border border-line-hairline">
      <PaneGrid layoutKey="chat-left-right" onResize={resize} cells={cells} />
    </div>
  );
}
