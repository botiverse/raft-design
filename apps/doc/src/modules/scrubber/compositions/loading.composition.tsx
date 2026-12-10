import {
  Scrubber,
  ScrubberControl,
  ScrubberIndicator,
  ScrubberThumb,
} from "@botiverse/raft-ui/wip";

export function ScrubberLoadingContent() {
  return (
    <div className="w-full max-w-xl">
      <Scrubber value={0} max={Number.NaN}>
        <ScrubberControl>
          <ScrubberIndicator />
          <ScrubberThumb aria-label="Seek" />
        </ScrubberControl>
      </Scrubber>
    </div>
  );
}
