import { useCallback, useState } from "react";
import type { MouseEvent } from "react";
import { Tooltip, TooltipContent, TooltipTrigger } from "@botiverse/raft-ui";
import {
  formatTimecode,
  Scrubber,
  ScrubberBuffered,
  ScrubberControl,
  ScrubberDraftMarker,
  ScrubberIndicator,
  ScrubberMarker,
  ScrubberMarkers,
  ScrubberThumb,
} from "@botiverse/raft-ui/wip";

export function ScrubberPreviewContent() {
  const [time, setTime] = useState(42.567);
  const seekToMarker = useCallback((event: MouseEvent<HTMLButtonElement>) => {
    setTime(Number(event.currentTarget.dataset.time));
  }, []);

  return (
    <div className="w-full max-w-xl">
      <Scrubber value={time} max={135} onValueChange={setTime}>
        <ScrubberMarkers>
          <Tooltip>
            <TooltipTrigger
              render={
                <ScrubberMarker
                  value={12.4}
                  data-time={12.4}
                  aria-label="jason at 0:12.400"
                  onClick={seekToMarker}
                />
              }
            />
            <TooltipContent>jason · 0:12.400</TooltipContent>
          </Tooltip>
          <Tooltip>
            <TooltipTrigger
              render={
                <ScrubberMarker
                  value={31.067}
                  data-time={31.067}
                  aria-current
                  aria-label="yoana-li at 0:31.067"
                  onClick={seekToMarker}
                />
              }
            />
            <TooltipContent>yoana-li · 0:31.067</TooltipContent>
          </Tooltip>
          <Tooltip>
            <TooltipTrigger
              render={
                <ScrubberDraftMarker
                  value={72.1}
                  data-time={72.1}
                  aria-label="Your draft at 1:12.100"
                  onClick={seekToMarker}
                />
              }
            />
            <TooltipContent>Your draft · 1:12.100</TooltipContent>
          </Tooltip>
          <Tooltip>
            <TooltipTrigger
              render={
                <ScrubberMarker
                  value={108.233}
                  data-time={108.233}
                  aria-label="jason at 1:48.233"
                  onClick={seekToMarker}
                />
              }
            />
            <TooltipContent>jason · 1:48.233</TooltipContent>
          </Tooltip>
        </ScrubberMarkers>
        <ScrubberControl>
          <ScrubberBuffered value={80} />
          <ScrubberIndicator />
          <ScrubberThumb aria-label="Seek" />
        </ScrubberControl>
      </Scrubber>
      {/* @docs-source-strip-start */}
      <p className="mt-3 font-mono text-mono-meta text-foreground-hint">{formatTimecode(time)}</p>
      {/* @docs-source-strip-end */}
    </div>
  );
}
