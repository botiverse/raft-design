import { PaneDropOverlay } from "@botiverse/raft-ui/wip";

const RECT = { left: 0, top: 0, width: 200, height: 120 };

/**
 * Where a dragged tab will land: an edge of a pane shades the half the new
 * pane will take, the middle shades the whole pane. Over the conversation it
 * says so in its own words.
 */
export function PaneDropOverlayZonesContent() {
  return (
    <div className="grid w-full max-w-3xl grid-cols-[repeat(auto-fill,200px)] gap-3">
      <div className="relative h-30 w-50 overflow-hidden rounded-control border border-line-hairline bg-layer-canvas">
        <PaneDropOverlay rect={RECT} zone="top" portal={false} />
      </div>
      <div className="relative h-30 w-50 overflow-hidden rounded-control border border-line-hairline bg-layer-canvas">
        <PaneDropOverlay rect={RECT} zone="bottom" portal={false} />
      </div>
      <div className="relative h-30 w-50 overflow-hidden rounded-control border border-line-hairline bg-layer-canvas">
        <PaneDropOverlay rect={RECT} zone="left" portal={false} />
      </div>
      <div className="relative h-30 w-50 overflow-hidden rounded-control border border-line-hairline bg-layer-canvas">
        <PaneDropOverlay rect={RECT} zone="right" portal={false} />
      </div>
      <div className="relative h-30 w-50 overflow-hidden rounded-control border border-line-hairline bg-layer-canvas">
        <PaneDropOverlay rect={RECT} zone="center" portal={false} />
      </div>
      <div className="relative h-30 w-50 overflow-hidden rounded-control border border-line-hairline bg-layer-canvas">
        <PaneDropOverlay
          rect={RECT}
          zone="right"
          label="Split right of the conversation"
          portal={false}
        />
      </div>
    </div>
  );
}
