import {
  Maximize,
  Pause,
  PictureInPicture2,
  Play,
  StepBack,
  StepForward,
  Volume2,
  VolumeX,
} from "lucide-react";
import { useCallback, useRef, useState } from "react";
import type { MouseEvent } from "react";
import { Kbd, Tooltip, TooltipContent, TooltipTrigger } from "@botiverse/raft-ui";
import {
  formatTimecode,
  Scrubber,
  ScrubberBuffered,
  ScrubberControl,
  ScrubberIndicator,
  ScrubberMarker,
  ScrubberMarkers,
  ScrubberThumb,
  VideoControls,
  VideoControlsButton,
  VideoControlsRow,
  VideoControlsSpacer,
} from "@botiverse/raft-ui/wip";
import { TimeMenu } from "#/modules/timecode/compositions/time-menu.composition.tsx";
import { VIDEO_COMMENTS, VIDEO_DURATION, VIDEO_FRAME_SRC } from "../video-controls.fixtures.ts";
import { SpeedMenu } from "./speed-menu.composition.tsx";

const FRAME = 1 / 30;

export function VideoControlsDockedContent() {
  const figure = useRef<HTMLDivElement>(null);
  const [time, setTime] = useState(42.567);
  const [playing, setPlaying] = useState(true);
  const [rate, setRate] = useState(1);
  const [muted, setMuted] = useState(false);
  const [pictureInPicture, setPictureInPicture] = useState(false);

  const step = useCallback((direction: -1 | 1) => {
    setPlaying(false);
    setTime((current) => Math.min(Math.max(current + direction * FRAME, 0), VIDEO_DURATION));
  }, []);
  const previousFrame = useCallback(() => step(-1), [step]);
  const nextFrame = useCallback(() => step(1), [step]);
  const togglePlaying = useCallback(() => setPlaying((value) => !value), []);
  const play = useCallback(() => setPlaying(true), []);
  const toggleMuted = useCallback(() => setMuted((value) => !value), []);
  const togglePictureInPicture = useCallback(() => setPictureInPicture((value) => !value), []);
  const fullScreen = useCallback(
    () => void figure.current?.requestFullscreen?.().catch(() => {}),
    [],
  );
  const seekToMarker = useCallback((event: MouseEvent<HTMLButtonElement>) => {
    setTime(Number(event.currentTarget.dataset.time));
  }, []);

  return (
    <div
      ref={figure}
      className="flex w-full max-w-3xl flex-col overflow-hidden rounded-container border border-line-seam bg-black"
    >
      <img src={VIDEO_FRAME_SRC} alt="" className="aspect-video w-full object-contain" />
      <VideoControls aria-label="Video controls">
        <Scrubber value={time} max={VIDEO_DURATION} onValueChange={setTime}>
          <ScrubberMarkers>
            {VIDEO_COMMENTS.map((comment) => (
              <Tooltip key={comment.id}>
                <TooltipTrigger
                  render={
                    <ScrubberMarker
                      value={comment.time}
                      data-time={comment.time}
                      aria-current={comment.id === "c2" ? true : undefined}
                      aria-label={`${comment.author} at ${formatTimecode(comment.time)}`}
                      onClick={seekToMarker}
                    />
                  }
                />
                <TooltipContent>
                  {comment.author} · {formatTimecode(comment.time)}
                </TooltipContent>
              </Tooltip>
            ))}
          </ScrubberMarkers>
          <ScrubberControl>
            <ScrubberBuffered value={80} />
            <ScrubberIndicator />
            <ScrubberThumb aria-label="Seek" />
          </ScrubberControl>
        </Scrubber>
        <VideoControlsRow>
          <Tooltip>
            <TooltipTrigger
              render={
                <VideoControlsButton
                  aria-label={playing ? "Pause" : "Play"}
                  onClick={togglePlaying}
                />
              }
            >
              {playing ? <Pause /> : <Play />}
            </TooltipTrigger>
            <TooltipContent>
              {playing ? "Pause" : "Play"} <Kbd>Space</Kbd>
            </TooltipContent>
          </Tooltip>
          <Tooltip>
            <TooltipTrigger
              render={<VideoControlsButton aria-label="Previous frame" onClick={previousFrame} />}
            >
              <StepBack />
            </TooltipTrigger>
            <TooltipContent>
              Previous frame <Kbd>,</Kbd>
            </TooltipContent>
          </Tooltip>
          <Tooltip>
            <TooltipTrigger
              render={<VideoControlsButton aria-label="Next frame" onClick={nextFrame} />}
            >
              <StepForward />
            </TooltipTrigger>
            <TooltipContent>
              Next frame <Kbd>.</Kbd>
            </TooltipContent>
          </Tooltip>
          <TimeMenu time={time} duration={VIDEO_DURATION} onAnchorTime={play} />
          <VideoControlsSpacer />
          <SpeedMenu rate={rate} onRateChange={setRate} />
          <VideoControlsButton
            aria-label={muted ? "Unmute" : "Mute"}
            aria-pressed={muted}
            onClick={toggleMuted}
          >
            {muted ? <VolumeX /> : <Volume2 />}
          </VideoControlsButton>
          <VideoControlsButton
            aria-label="Picture in picture"
            aria-pressed={pictureInPicture}
            onClick={togglePictureInPicture}
          >
            <PictureInPicture2 />
          </VideoControlsButton>
          <VideoControlsButton aria-label="Full screen" onClick={fullScreen}>
            <Maximize />
          </VideoControlsButton>
        </VideoControlsRow>
      </VideoControls>
    </div>
  );
}
