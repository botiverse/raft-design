import { Expand, Pause, Play } from "lucide-react";
import { useCallback, useState } from "react";
import {
  Scrubber,
  ScrubberBuffered,
  ScrubberControl,
  ScrubberIndicator,
  ScrubberThumb,
  Timecode,
  TimecodeCurrent,
  TimecodeDuration,
  VideoControls,
  VideoControlsButton,
  VideoControlsRow,
  VideoControlsSpacer,
} from "@botiverse/raft-ui/wip";
import { VIDEO_DURATION, VIDEO_FRAME_SRC } from "../video-controls.fixtures.ts";
import { SpeedMenu } from "./speed-menu.composition.tsx";

export function VideoControlsOverlayContent() {
  const [time, setTime] = useState(42.567);
  const [playing, setPlaying] = useState(false);
  const [rate, setRate] = useState(1);
  const [expanded, setExpanded] = useState(false);
  const togglePlaying = useCallback(() => setPlaying((value) => !value), []);
  const toggleExpanded = useCallback(() => setExpanded((value) => !value), []);

  return (
    <div className="relative w-full max-w-md overflow-hidden rounded-container border border-line-seam">
      <img src={VIDEO_FRAME_SRC} alt="" className="block aspect-video w-full object-cover" />
      <VideoControls placement="overlay" aria-label="Video controls">
        <Scrubber value={time} max={VIDEO_DURATION} onValueChange={setTime}>
          <ScrubberControl>
            <ScrubberBuffered value={80} />
            <ScrubberIndicator />
            <ScrubberThumb aria-label="Seek" />
          </ScrubberControl>
        </Scrubber>
        <VideoControlsRow>
          <VideoControlsButton aria-label={playing ? "Pause" : "Play"} onClick={togglePlaying}>
            {playing ? <Pause /> : <Play />}
          </VideoControlsButton>
          <Timecode precision="seconds" className="px-1">
            <TimecodeCurrent value={time} />
            <TimecodeDuration value={VIDEO_DURATION} />
          </Timecode>
          <VideoControlsSpacer />
          <SpeedMenu rate={rate} onRateChange={setRate} />
          <VideoControlsButton
            aria-label="Open to review"
            aria-pressed={expanded}
            onClick={toggleExpanded}
          >
            <Expand />
          </VideoControlsButton>
        </VideoControlsRow>
      </VideoControls>
    </div>
  );
}
